import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import moveImageToValidatedZone from "@cdp/lib/image/moveImageToValidatedZone";
import { createObjectKey, toObjectKeyPrefix } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";
import { Event } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import countEventsByImageKey from "@/lib/event/countEventsByImageKey";
import selectOrganizationEvent from "@/lib/event/selectOrganizationEvent";
import updateEvent from "@/lib/event/updateEvent";
import updateEventCapacity from "@/lib/event/updateEventCapacity";
import { featureFlags } from "@/lib/featureFlags";
import upsertLocation from "@/lib/location/upsertLocation";
import revalidateWww from "@/lib/revalidateWww";
import updateUploadRequestValidated from "@/lib/upload/updateUploadRequestValidated";
import { EventUpdateInputSchema } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string; eventId: string }> },
) {
  const { organizationId, eventId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const selectedEvent = await selectOrganizationEvent({
      eventId,
      organizationId,
      userId: user.id,
    });
    if (!selectedEvent) {
      trace.push({ organizationId, eventId });
      throw new CustomError("not_found", {}, 404);
    }

    const { imageKey, ...event } = selectedEvent;

    trace.log();
    return NextResponse.json<Event>(
      {
        ...event,
        imageUrl: imageKey ? imagesStorage.toPublicUrl(imageKey) : null,
      },
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string; eventId: string }> },
) {
  const { organizationId, eventId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const payload = await req.json();
    const parsedInputs = EventUpdateInputSchema.safeParse(payload);
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const currentEvent = await selectOrganizationEvent({
      eventId,
      organizationId,
      userId: user.id,
    });
    if (!currentEvent) {
      trace.push({ organizationId, eventId });
      throw new CustomError("not_found", {}, 404);
    }

    const { cover, ...inputs } = parsedInputs.data;

    let validatedCover: {
      objectKey: string;
      width: number;
      height: number;
    } | null = null;
    if (cover.action === "REPLACE") {
      const { objectKey: quarantineObjectKey } = cover;
      const validatedObjectKey = `${createObjectKey({
        owner: { organizationId },
        isQuarantine: false,
      })}.webp`;
      trace.push({ quarantineObjectKey, validatedObjectKey });
      const moved = await moveImageToValidatedZone({
        quarantineObjectKey,
        quarantineObjectKeyPrefix: toObjectKeyPrefix({
          owner: { organizationId },
          isQuarantine: true,
        }),
        validatedObjectKey,
      });
      if (!moved.success) throw new CustomError(moved.error, {}, 400);
      validatedCover = { objectKey: validatedObjectKey, ...moved.data };
    }

    const image =
      cover.action === "KEEP"
        ? {
            imageKey: currentEvent.imageKey,
            imageWidth: currentEvent.imageWidth,
            imageHeight: currentEvent.imageHeight,
          }
        : validatedCover
          ? {
              imageKey: validatedCover.objectKey,
              imageWidth: validatedCover.width,
              imageHeight: validatedCover.height,
            }
          : {
              imageKey: null,
              imageWidth: null,
              imageHeight: null,
            };

    const insertedLocation =
      inputs.location && inputs.location.source !== "db"
        ? await upsertLocation(inputs.location)
        : null;

    const resolvedLocationId =
      insertedLocation?.id ??
      (inputs.location?.source === "db" ? inputs.location.id : null);

    const updatedEvent = await updateEvent({
      locationId: resolvedLocationId,
      eventId,
      organizationId,
      userId: user.id,
      title: inputs.title,
      shortDescription: inputs.shortDescription,
      description: inputs.description,
      startDate: inputs.startDate,
      startTime: inputs.startTime,
      endDate: inputs.endDate,
      endTime: inputs.endTime,
      timezone: inputs.timezone,
      price: inputs.price,
      venue: inputs.venue,
      url: inputs.url,
      ...image,
    });
    if (!updatedEvent) {
      if (validatedCover) {
        await imagesStorage.deleteObject({ key: validatedCover.objectKey });
      }
      throw new CustomError("unknown_error");
    }

    if (cover.action === "REPLACE" && validatedCover) {
      await updateUploadRequestValidated({
        storageProvider: "BUNNY",
        objectKey: cover.objectKey,
        validatedObjectKey: validatedCover.objectKey,
      });
    }

    if (currentEvent.imageKey && currentEvent.imageKey !== image.imageKey) {
      const remainingReferences = await countEventsByImageKey({
        imageKey: currentEvent.imageKey,
      });
      if (remainingReferences === 0) {
        await imagesStorage.deleteObject({ key: currentEvent.imageKey });
      }
    }

    if (
      featureFlags.ticketing &&
      (inputs.capacity !== null || currentEvent.availableTickets !== null)
    ) {
      await updateEventCapacity({
        eventId,
        organizationId,
        userId: user.id,
        capacity: inputs.capacity,
      });
    }

    revalidateTag("eventsByPeriod", { expire: 0 });
    revalidateTag("venues", { expire: 0 });
    const revalidation = await revalidateWww();
    if (!revalidation.success) trace.pushError("www revalidation failed");

    const event = await selectOrganizationEvent({
      eventId,
      organizationId,
      userId: user.id,
    });
    if (!event) throw new CustomError("unknown_error");

    const { imageKey, ...eventWithoutImageKey } = event;

    trace.push({ updatedEventId: updatedEvent.id });
    trace.log();
    return NextResponse.json<Event>(
      {
        ...eventWithoutImageKey,
        imageUrl: imageKey ? imagesStorage.toPublicUrl(imageKey) : null,
      },
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

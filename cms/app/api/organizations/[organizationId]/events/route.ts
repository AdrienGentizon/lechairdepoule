import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import moveImageToValidatedZone from "@cdp/lib/image/moveImageToValidatedZone";
import { createObjectKey, toObjectKeyPrefix } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";
import { Event } from "@cdp/lib/types";
import { monthAsUrlParamPattern } from "@cdp/lib/validation";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import insertEvent from "@/lib/event/insertEvent";
import selectOrganizationEvent from "@/lib/event/selectOrganizationEvent";
import selectOrganizationEvents from "@/lib/event/selectOrganizationEvents";
import upsertLocation from "@/lib/location/upsertLocation";
import selectUserOrganization from "@/lib/organization/selectUserOrganization";
import revalidateWww from "@/lib/revalidateWww";
import updateUploadRequestValidated from "@/lib/upload/updateUploadRequestValidated";
import { EventInputSchema } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const parsedParams = z
      .object({ month: z.string().regex(monthAsUrlParamPattern) })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams));
    if (!parsedParams.success) {
      trace.push(parsedParams.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const events = await selectOrganizationEvents({
      organizationId,
      userId: user.id,
      month: parsedParams.data.month,
    });

    trace.log();
    return NextResponse.json<Event[]>(
      events.map(({ imageKey, ...event }) => ({
        ...event,
        imageUrl: imageKey ? imagesStorage.toPublicUrl(imageKey) : null,
      })),
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const payload = await req.json();
    const parsedInputs = EventInputSchema.safeParse(payload);
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const organization = await selectUserOrganization({
      organizationId,
      userId: user.id,
    });
    if (!organization) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }

    const { cover, ...inputs } = parsedInputs.data;

    if (inputs.capacity !== null) {
      trace.push({
        organizationId,
        capacities: {
          event: inputs.capacity,
          organization: organization.capacity,
        },
      });

      if (inputs.type !== "EVENT" || organization.type !== "VENUE")
        throw new CustomError("bad_request", {}, 400);

      if (
        organization.capacity === null ||
        inputs.capacity > organization.capacity
      )
        throw new CustomError("bad_request", {}, 400);
    }

    let validatedCover: NonNullable<typeof cover> | null = null;
    if (cover) {
      const { objectKey: quarantineObjectKey } = cover;
      const validatedObjectKey = `${createObjectKey({
        owner: { organizationId: organization.id },
        isQuarantine: false,
      })}.webp`;
      trace.push({ quarantineObjectKey, validatedObjectKey });
      const moved = await moveImageToValidatedZone({
        quarantineObjectKey,
        quarantineObjectKeyPrefix: toObjectKeyPrefix({
          owner: { organizationId: organization.id },
          isQuarantine: true,
        }),
        validatedObjectKey,
      });
      if (!moved.success) throw new CustomError(moved.error, {}, 400);
      validatedCover = { objectKey: validatedObjectKey, ...moved.data };
    }

    const insertedLocation =
      inputs.location && inputs.location.source !== "db"
        ? await upsertLocation(inputs.location)
        : null;

    const resolvedLocationId =
      insertedLocation?.id ??
      (inputs.location?.source === "db" ? inputs.location.id : null);

    const insertedEvent = await insertEvent({
      organizationId: organization.id,
      locationId: resolvedLocationId,
      createdBy: user.id,
      type: inputs.type,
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
      capacity: inputs.capacity,
      imageKey: validatedCover?.objectKey ?? null,
      imageWidth: validatedCover?.width ?? null,
      imageHeight: validatedCover?.height ?? null,
    });
    if (!insertedEvent) {
      if (validatedCover) {
        await imagesStorage.deleteObject({ key: validatedCover.objectKey });
      }
      throw new CustomError("unknown_error");
    }

    if (cover && validatedCover) {
      await updateUploadRequestValidated({
        storageProvider: "BUNNY",
        objectKey: cover.objectKey,
        validatedObjectKey: validatedCover.objectKey,
      });
    }

    revalidateTag("eventsByPeriod", { expire: 0 });
    revalidateTag("venues", { expire: 0 });
    const revalidation = await revalidateWww();
    if (!revalidation.success) trace.pushError("www revalidation failed");

    const event = await selectOrganizationEvent({
      eventId: insertedEvent.id,
      organizationId: organization.id,
      userId: user.id,
    });
    if (!event) throw new CustomError("unknown_error");

    const { imageKey, ...eventWithoutImageKey } = event;

    trace.push({ insertedEventId: insertedEvent.id });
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

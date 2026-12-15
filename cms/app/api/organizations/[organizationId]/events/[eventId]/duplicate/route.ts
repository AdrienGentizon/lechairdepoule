import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import Trace from "@cdp/lib/trace";
import { Event } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import insertEvent from "@/lib/event/insertEvent";
import selectOrganizationEvent from "@/lib/event/selectOrganizationEvent";
import revalidateWww from "@/lib/revalidateWww";
import { EventDuplicateInputSchema } from "@/lib/validation";

export async function POST(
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
    const parsedInputs = EventDuplicateInputSchema.safeParse(payload);
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const sourceEvent = await selectOrganizationEvent({
      eventId,
      organizationId,
      userId: user.id,
    });
    if (!sourceEvent) {
      trace.push({ organizationId, eventId });
      throw new CustomError("not_found", {}, 404);
    }

    const insertedEvent = await insertEvent({
      organizationId,
      createdBy: user.id,
      type: sourceEvent.type,
      title: parsedInputs.data.title,
      shortDescription: sourceEvent.shortDescription,
      description: sourceEvent.description ?? "",
      startDate: parsedInputs.data.startDate,
      startTime: parsedInputs.data.startTime,
      endDate: parsedInputs.data.endDate,
      endTime: parsedInputs.data.endTime,
      timezone: sourceEvent.timezone,
      price: sourceEvent.price,
      venue: sourceEvent.venue,
      url: sourceEvent.url,
      imageKey: sourceEvent.imageKey,
      imageWidth: sourceEvent.imageWidth,
      imageHeight: sourceEvent.imageHeight,
    });
    if (!insertedEvent) throw new CustomError("unknown_error");

    revalidateTag("eventsByPeriod", { expire: 0 });
    const revalidation = await revalidateWww();
    if (!revalidation.success) trace.pushError("www revalidation failed");

    const { imageKey, ...event } = insertedEvent;

    trace.push({ sourceEventId: eventId, insertedEventId: insertedEvent.id });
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

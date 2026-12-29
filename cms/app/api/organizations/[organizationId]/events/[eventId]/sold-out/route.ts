import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import updateEventSoldOut from "@/lib/event/updateEventSoldOut";
import revalidateWww from "@/lib/revalidateWww";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string; eventId: string }> },
) {
  const { organizationId, eventId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const updatedEvent = await updateEventSoldOut({
      eventId,
      organizationId,
      userId: user.id,
    });
    if (!updatedEvent.success) {
      trace.push({ organizationId, eventId });
      throw new CustomError(updatedEvent.error, {}, 404);
    }

    revalidateTag("eventsByPeriod", { expire: 0 });
    revalidateTag("venues", { expire: 0 });
    const revalidation = await revalidateWww();
    if (!revalidation.success) trace.pushError("www revalidation failed");

    trace.push({ soldOutEventId: eventId });
    trace.log();
    return NextResponse.json(updatedEvent.data, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

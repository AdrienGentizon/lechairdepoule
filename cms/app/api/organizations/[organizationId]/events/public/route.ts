import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import Trace from "@cdp/lib/trace";
import { Event } from "@cdp/lib/types";
import { monthAsUrlParamPattern } from "@cdp/lib/validation";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectPublicOrganizationEvents from "@/lib/event/selectPublicOrganizationEvents";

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

    const events = await selectPublicOrganizationEvents({
      organizationId,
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

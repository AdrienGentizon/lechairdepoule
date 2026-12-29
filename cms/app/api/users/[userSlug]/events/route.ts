import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import Trace from "@cdp/lib/trace";
import { Event } from "@cdp/lib/types";
import { monthAsUrlParamPattern } from "@cdp/lib/validation";

import selectUserFromSlug from "@/lib/auth/selectUserFromSlug";
import selectSubscribedEvents from "@/lib/event/selectSubscribedEvents";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userSlug: string }> },
) {
  const { userSlug } = await params;
  const trace = new Trace(req);
  try {
    const parsedParams = z
      .object({ month: z.string().regex(monthAsUrlParamPattern) })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams));
    if (!parsedParams.success) {
      trace.push(parsedParams.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const user = await selectUserFromSlug({ slug: userSlug });
    if (!user) throw new CustomError("not_found", {}, 404);

    const events = await selectSubscribedEvents({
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

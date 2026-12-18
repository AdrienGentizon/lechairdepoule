import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";
import { Location } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import geocoding from "@/lib/geocoding";

export async function GET(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const parsedParams = z
      .object({
        gid: z.string().trim().min(1),
      })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams));
    if (!parsedParams.success) {
      trace.push(parsedParams.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const result = await geocoding.details({ gid: parsedParams.data.gid });
    if (!result.success) throw new CustomError(result.error, {}, 502);

    trace.log();
    return NextResponse.json<Location>(result.data, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

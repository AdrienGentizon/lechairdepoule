import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";
import { Location } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import getLocationSearcher from "@/lib/location/getLocationSearcher";
import { LocationSearchParamsSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const parsedParams = LocationSearchParamsSchema.safeParse(
      Object.fromEntries(req.nextUrl.searchParams),
    );
    if (!parsedParams.success) {
      trace.push(parsedParams.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const { q, country, zipcode, precision } = parsedParams.data;

    const searchLocations = getLocationSearcher(country);
    const result = await searchLocations({ query: q, precision });
    if (!result.success) throw new CustomError(result.error, {}, 502);

    const departmentPrefix = zipcode?.slice(0, 2);
    const locations = departmentPrefix
      ? result.data.filter((location) =>
          location.zipcode?.startsWith(departmentPrefix),
        )
      : result.data;

    trace.log();
    return NextResponse.json<Location[]>(locations, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

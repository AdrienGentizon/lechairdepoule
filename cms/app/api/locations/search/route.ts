import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";
import { LocationSearchResult } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import geocoding from "@/lib/geocoding";
import selectSimilarLocations from "@/lib/location/selectSimilarLocations";

function toLooseKey(name: string | null, city: string) {
  const loose = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  return `${loose(name ?? "")}|${loose(city)}`;
}

export async function GET(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const parsedParams = z
      .object({
        q: z.string().trim().min(4),
        country: z
          .string()
          .regex(/^[a-zA-Z]{2}$/)
          .transform((country) => country.toLowerCase()),
      })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams));
    if (!parsedParams.success) {
      trace.push(parsedParams.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const { q, country } = parsedParams.data;

    const [locations, geocoded] = await Promise.all([
      selectSimilarLocations({ search: q }),
      geocoding.search({ query: q, country }),
    ]);
    if (!geocoded.success) throw new CustomError(geocoded.error, {}, 502);

    const knownKeys = new Set(
      locations.map((location) => toLooseKey(location.name, location.city)),
    );

    const results: LocationSearchResult[] = [
      ...locations.map((location) => ({ source: "db" as const, ...location })),
      ...geocoded.data
        .filter(
          ({ name, description }) =>
            !knownKeys.has(toLooseKey(name, description.split(",")[0])),
        )
        .map((place) => ({ source: "provider" as const, ...place })),
    ];

    trace.log();
    return NextResponse.json<LocationSearchResult[]>(results, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

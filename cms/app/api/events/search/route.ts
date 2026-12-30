import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import Trace from "@cdp/lib/trace";
import { HomeCalendarSearchResult } from "@cdp/lib/types";

import selectSimilarEvents from "@/lib/event/selectSimilarEvents";
import selectSimilarLaterEvents from "@/lib/event/selectSimilarLaterEvents";
import selectSimilarOrganizationsWithMonthEvents from "@/lib/organization/selectSimilarOrganizationsWithMonthEvents";

export async function GET(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const parsedInputs = z
      .object({
        q: z.string().trim().min(3).max(128),
        from: z.iso.date(),
        to: z.iso.date(),
      })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams.entries()));
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const { q, from, to } = parsedInputs.data;
    const [organizations, monthEvents, laterEvents] = await Promise.all([
      selectSimilarOrganizationsWithMonthEvents({ query: q, from, to }),
      selectSimilarEvents({ query: q, from, to }),
      selectSimilarLaterEvents({ query: q, after: to }),
    ]);

    trace.log();
    return NextResponse.json<HomeCalendarSearchResult>({
      organizations,
      monthEvents,
      laterEvents,
    });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

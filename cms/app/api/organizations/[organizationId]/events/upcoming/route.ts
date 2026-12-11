import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import Trace from "@cdp/lib/trace";
import { SimpleEvent } from "@cdp/lib/types";

import { getCachedEventsByPeriod } from "@/lib/event/selectEventsByPeriod";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const parsedInputs = z
      .object({ from: z.iso.date(), to: z.iso.date() })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams.entries()));
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const events = await getCachedEventsByPeriod(parsedInputs.data);

    trace.log();
    return NextResponse.json<SimpleEvent[]>(
      events.filter(({ organization }) => organization.id === organizationId),
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

import { NextRequest, NextResponse } from "next/server";
import z from "zod";

import CustomError from "@cdp/lib/CustomError";
import Trace from "@cdp/lib/trace";

import selectSimilarOrganizationsByName from "@/lib/organization/selectSimilarOrganizationsByName";

export async function POST(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const parsedInputs = z
      .object({ q: z.string().max(128) })
      .safeParse(Object.fromEntries(req.nextUrl.searchParams.entries()));

    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const organizations = await selectSimilarOrganizationsByName({
      name: parsedInputs.data.q,
    });

    return NextResponse.json<{ organizations: { id: string; name: string }[] }>(
      { organizations },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

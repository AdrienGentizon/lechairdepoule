import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import upsertUserBiography from "@/lib/profile/upsertUserBiography";
import { OrganizationBiographyInputSchema } from "@/lib/validation";

export async function PUT(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const parsedInputs = OrganizationBiographyInputSchema.safeParse(
      await req.json(),
    );
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const biography = await upsertUserBiography({
      userId: user.id,
      body: parsedInputs.data.body,
    });
    if (!biography) throw new CustomError("unknown_error");

    trace.log();
    return NextResponse.json(biography, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

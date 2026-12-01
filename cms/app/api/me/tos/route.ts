import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import updateUserCmsTosAcceptedAt from "@/lib/auth/updateUserCmsTosAcceptedAt";

export async function POST(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const updatedUser = await updateUserCmsTosAcceptedAt({ userId: user.id });
    if (!updatedUser) throw new CustomError("unknown_error");

    trace.log();
    return NextResponse.json(
      { cmsTosAcceptedAt: updatedUser.cmsTosAcceptedAt },
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

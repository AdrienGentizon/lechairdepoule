import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import deleteUserSubscription from "@/lib/subscription/deleteUserSubscription";
import insertUserSubscription from "@/lib/subscription/insertUserSubscription";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    await insertUserSubscription({ userId: user.id, organizationId });

    trace.push({ subscribedOrganizationId: organizationId });
    trace.log();
    return NextResponse.json({ id: organizationId }, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    await deleteUserSubscription({ userId: user.id, organizationId });

    trace.push({ unsubscribedOrganizationId: organizationId });
    trace.log();
    return NextResponse.json({ id: organizationId }, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

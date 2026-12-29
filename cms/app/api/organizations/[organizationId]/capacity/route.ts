import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import updateOrganizationCapacity from "@/lib/organization/updateOrganizationCapacity";
import { OrganizationCapacityInputSchema } from "@/lib/validation";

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

    const parsedInputs = OrganizationCapacityInputSchema.safeParse(
      await req.json(),
    );
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const updatedOrganization = await updateOrganizationCapacity({
      organizationId,
      userId: user.id,
      capacity: parsedInputs.data.capacity,
    });
    if (!updatedOrganization.success) {
      trace.push({ organizationId });
      throw new CustomError(updatedOrganization.error, {}, 404);
    }

    trace.push({ updatedCapacityOrganizationId: organizationId });
    trace.log();
    return NextResponse.json(updatedOrganization.data, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

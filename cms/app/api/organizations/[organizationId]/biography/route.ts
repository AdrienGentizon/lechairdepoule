import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import upsertOrganizationBiography from "@/lib/organization/upsertOrganizationBiography";
import { OrganizationBiographyInputSchema } from "@/lib/validation";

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

    const parsedInputs = OrganizationBiographyInputSchema.safeParse(
      await req.json(),
    );
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const upsertedOrganization = await upsertOrganizationBiography({
      organizationId,
      userId: user.id,
      body: parsedInputs.data.body,
    });
    if (!upsertedOrganization.success) {
      trace.push({ organizationId });
      throw new CustomError(upsertedOrganization.error, {}, 404);
    }

    trace.push({ updatedBiographyOrganizationId: organizationId });
    trace.log();
    return NextResponse.json(upsertedOrganization.data, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

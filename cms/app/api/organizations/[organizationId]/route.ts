import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";
import { Organization } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import deleteOrganization from "@/lib/organization/deleteOrganization";
import selectUserOrganizationWithProfile from "@/lib/organization/selectUserOrganizationWithProfile";
import updateOrganization from "@/lib/organization/updateOrganization";
import { OrganizationWithProfile } from "@/lib/types";
import { OrganizationUpdateInputSchema } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const selected = await selectUserOrganizationWithProfile({
      organizationId,
      userId: user.id,
    });
    if (!selected) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }

    return NextResponse.json<OrganizationWithProfile>(selected.organization, {
      status: 200,
    });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const payload = await req.json();
    const parsedInputs = OrganizationUpdateInputSchema.safeParse(payload);
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const result = await updateOrganization({
      organizationId,
      userId: user.id,
      ...parsedInputs.data,
    });
    if (!result.success) {
      trace.push({ organizationId });
      throw new CustomError(
        result.error,
        {},
        result.error === "slug_taken" ? 409 : 404,
      );
    }

    const selected = await selectUserOrganizationWithProfile({
      organizationId,
      userId: user.id,
    });
    if (!selected) throw new CustomError("unknown_error");

    revalidateTag("simpleOrganizations", { expire: 0 });
    revalidateTag("venues", { expire: 0 });

    trace.push({ updatedOrganizationId: result.data.id });
    trace.log();
    return NextResponse.json<Organization>(selected.organization, {
      status: 200,
    });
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

    const deletedOrganization = await deleteOrganization({
      organizationId,
      userId: user.id,
    });
    if (!deletedOrganization) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }

    revalidateTag("simpleOrganizations", { expire: 0 });
    revalidateTag("venues", { expire: 0 });

    trace.push({ deletedOrganization });
    trace.log();
    return NextResponse.json(deletedOrganization, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import assertUploadedImage from "@cdp/lib/image/assertUploadedImage";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import { toOrganizationObjectKeyPrefix } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectUserOrganizationWithProfile from "@/lib/organization/selectUserOrganizationWithProfile";
import upsertOrganizationVisual from "@/lib/organization/upsertOrganizationVisual";
import { OrganizationWithProfile } from "@/lib/types";
import { OrganizationVisualInputSchema } from "@/lib/validation";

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

    const parsedInputs = OrganizationVisualInputSchema.safeParse(
      await req.json(),
    );
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
    }

    const selectedOrganization = await selectUserOrganizationWithProfile({
      organizationId,
      userId: user.id,
    });
    if (!selectedOrganization?.organization.isOwner) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }
    const { organization, visualStorageKey } = selectedOrganization;

    const { objectKey, width, height } = parsedInputs.data;

    trace.push({ objectKey });
    await assertUploadedImage({
      objectKey,
      keyPrefix: toOrganizationObjectKeyPrefix(organization.id),
    });

    const result = await upsertOrganizationVisual({
      organizationId,
      userId: user.id,
      visual: parsedInputs.data,
    });
    if (!result.success) {
      trace.push({ organizationId });
      throw new CustomError(result.error, {}, 404);
    }

    if (visualStorageKey && visualStorageKey !== objectKey) {
      await imagesStorage.deleteObject({ key: visualStorageKey });
    }

    trace.push({ updatedVisualOrganizationId: organization.id });
    trace.log();
    return NextResponse.json<OrganizationWithProfile["profile"]["image"]>(
      { url: imagesStorage.toPublicUrl(objectKey), width, height },
      { status: 200 },
    );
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

    const selected = await selectUserOrganizationWithProfile({
      organizationId,
      userId: user.id,
    });
    if (!selected?.organization.isOwner) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }
    const { organization, visualStorageKey } = selected;

    const result = await upsertOrganizationVisual({
      organizationId,
      userId: user.id,
      visual: null,
    });
    if (!result.success) {
      trace.push({ organizationId });
      throw new CustomError(result.error, {}, 404);
    }

    if (visualStorageKey) {
      await imagesStorage.deleteObject({ key: visualStorageKey });
    }

    trace.push({ deletedVisualOrganizationId: organization.id });
    trace.log();
    return NextResponse.json<OrganizationWithProfile["profile"]["image"]>(
      null,
      {
        status: 200,
      },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

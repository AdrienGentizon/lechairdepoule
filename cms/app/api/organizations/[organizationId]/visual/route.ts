import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import moveImageToValidatedZone from "@cdp/lib/image/moveImageToValidatedZone";
import { createObjectKey, toObjectKeyPrefix } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectUserOrganizationWithProfile from "@/lib/organization/selectUserOrganizationWithProfile";
import upsertOrganizationVisual from "@/lib/organization/upsertOrganizationVisual";
import { OrganizationWithProfile } from "@/lib/types";
import updateUploadRequestValidated from "@/lib/upload/updateUploadRequestValidated";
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

    const { objectKey: quarantineObjectKey } = parsedInputs.data;
    const validatedObjectKey = `${createObjectKey({
      owner: { organizationId: organization.id },
      isQuarantine: false,
    })}.webp`;
    trace.push({ quarantineObjectKey, validatedObjectKey });
    const moved = await moveImageToValidatedZone({
      quarantineObjectKey,
      quarantineObjectKeyPrefix: toObjectKeyPrefix({
        owner: { organizationId: organization.id },
        isQuarantine: true,
      }),
      validatedObjectKey,
    });
    if (!moved.success) throw new CustomError(moved.error, {}, 400);
    const { width, height } = moved.data;

    const result = await upsertOrganizationVisual({
      organizationId,
      userId: user.id,
      visual: { objectKey: validatedObjectKey, width, height },
    });
    if (!result.success) {
      await imagesStorage.deleteObject({ key: validatedObjectKey });
      trace.push({ organizationId });
      throw new CustomError(result.error, {}, 404);
    }

    await updateUploadRequestValidated({
      storageProvider: "BUNNY",
      objectKey: quarantineObjectKey,
      validatedObjectKey,
    });

    if (visualStorageKey) {
      await imagesStorage.deleteObject({ key: visualStorageKey });
    }

    trace.push({ updatedVisualOrganizationId: organization.id });
    trace.log();
    return NextResponse.json<OrganizationWithProfile["profile"]["image"]>(
      { url: imagesStorage.toPublicUrl(validatedObjectKey), width, height },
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

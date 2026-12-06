import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import {
  ImageUploadInputSchema,
  MAX_IMAGE_UPLOADS_PER_DAY,
} from "@cdp/lib/file";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import { createObjectKey } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";
import { ImageUploadUrl } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectUserOrganization from "@/lib/organization/selectUserOrganization";
import insertUploadRequest from "@/lib/upload/insertUploadRequest";

export async function POST(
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
    const parsedInputs = ImageUploadInputSchema.safeParse(payload);
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      const isFileTooLarge = parsedInputs.error.issues.some(
        (issue) => issue.path[0] === "size",
      );
      throw new CustomError(
        isFileTooLarge ? "file_too_large" : "bad_request",
        {},
        400,
      );
    }

    const organization = await selectUserOrganization({
      organizationId,
      userId: user.id,
    });
    if (!organization) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }

    const quarantineObjectKey = createObjectKey({
      owner: { organizationId: organization.id },
      isQuarantine: true,
    });
    const uploadRequest = await insertUploadRequest({
      userId: user.id,
      organizationId: organization.id,
      mediaType: "IMAGE",
      storageProvider: "BUNNY",
      objectKey: quarantineObjectKey,
      maxUploadsPerDay: MAX_IMAGE_UPLOADS_PER_DAY,
    });
    if (!uploadRequest.success) {
      trace.push({ organizationId });
      throw new CustomError(uploadRequest.error, {}, 429);
    }

    const quarantineUploadUrl = await imagesStorage.signUploadUrl({
      key: quarantineObjectKey,
      contentType: parsedInputs.data.contentType,
      size: parsedInputs.data.size,
    });

    trace.push({ quarantineObjectKey });
    trace.log();
    return NextResponse.json<ImageUploadUrl>(
      { objectKey: quarantineObjectKey, url: quarantineUploadUrl },
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

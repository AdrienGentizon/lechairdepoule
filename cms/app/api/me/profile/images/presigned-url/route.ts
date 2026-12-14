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
import insertUploadRequest from "@/lib/upload/insertUploadRequest";

export async function POST(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const parsedInputs = ImageUploadInputSchema.safeParse(await req.json());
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

    const quarantineObjectKey = createObjectKey({
      owner: { userId: user.id },
      isQuarantine: true,
    });
    const uploadRequest = await insertUploadRequest({
      userId: user.id,
      organizationId: null,
      mediaType: "IMAGE",
      storageProvider: "BUNNY",
      objectKey: quarantineObjectKey,
      maxUploadsPerDay: MAX_IMAGE_UPLOADS_PER_DAY,
    });
    if (!uploadRequest.success) {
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

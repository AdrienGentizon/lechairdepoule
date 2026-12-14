import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import imagesStorage from "@cdp/lib/image/imagesStorage";
import moveImageToValidatedZone from "@cdp/lib/image/moveImageToValidatedZone";
import { createObjectKey, toObjectKeyPrefix } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import selectUserProfile from "@/lib/profile/selectUserProfile";
import upsertUserVisual from "@/lib/profile/upsertUserVisual";
import { Profile } from "@/lib/types";
import updateUploadRequestValidated from "@/lib/upload/updateUploadRequestValidated";
import { OrganizationVisualInputSchema } from "@/lib/validation";

export async function PUT(req: NextRequest) {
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

    const { visualStorageKey } = await selectUserProfile({ userId: user.id });

    const { objectKey: quarantineObjectKey } = parsedInputs.data;
    const validatedObjectKey = `${createObjectKey({
      owner: { userId: user.id },
      isQuarantine: false,
    })}.webp`;
    trace.push({ quarantineObjectKey, validatedObjectKey });
    const moved = await moveImageToValidatedZone({
      quarantineObjectKey,
      quarantineObjectKeyPrefix: toObjectKeyPrefix({
        owner: { userId: user.id },
        isQuarantine: true,
      }),
      validatedObjectKey,
    });
    if (!moved.success) throw new CustomError(moved.error, {}, 400);
    const { width, height } = moved.data;

    const upserted = await upsertUserVisual({
      userId: user.id,
      visual: { objectKey: validatedObjectKey, width, height },
    });
    if (!upserted) {
      await imagesStorage.deleteObject({ key: validatedObjectKey });
      throw new CustomError("unknown_error");
    }

    await updateUploadRequestValidated({
      storageProvider: "BUNNY",
      objectKey: quarantineObjectKey,
      validatedObjectKey,
    });

    if (visualStorageKey) {
      await imagesStorage.deleteObject({ key: visualStorageKey });
    }

    trace.log();
    return NextResponse.json<Profile["image"]>(
      { url: imagesStorage.toPublicUrl(validatedObjectKey), width, height },
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

export async function DELETE(req: NextRequest) {
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const { visualStorageKey } = await selectUserProfile({ userId: user.id });

    const upserted = await upsertUserVisual({ userId: user.id, visual: null });
    if (!upserted) throw new CustomError("unknown_error");

    if (visualStorageKey) {
      await imagesStorage.deleteObject({ key: visualStorageKey });
    }

    trace.log();
    return NextResponse.json<Profile["image"]>(null, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

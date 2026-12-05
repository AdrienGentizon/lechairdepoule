import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import audiosStorage from "@cdp/lib/audio/audiosStorage";
import {
  AudioUploadInputSchema,
  MAX_TRACKS_PER_ORGANIZATION,
} from "@cdp/lib/file";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import { createObjectKey } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";
import { AudioUploadUrl } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import countOrganizationAudios from "@/lib/organization/countOrganizationAudios";
import selectUserOrganizationWithProfile from "@/lib/organization/selectUserOrganizationWithProfile";
import insertUploadRequest from "@/lib/upload/insertUploadRequest";

const MAX_AUDIO_UPLOADS_PER_DAY = 10;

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
    const parsedInputs = AudioUploadInputSchema.safeParse(payload);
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

    const selected = await selectUserOrganizationWithProfile({
      organizationId,
      userId: user.id,
    });
    if (!selected?.organization.isOwner) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }
    const { organization } = selected;

    const trackCount = await countOrganizationAudios({
      organizationId: organization.id,
    });
    if (trackCount >= MAX_TRACKS_PER_ORGANIZATION) {
      trace.push({ organizationId });
      throw new CustomError("track_limit_reached", {}, 409);
    }

    const quarantineObjectKey = createObjectKey({
      owner: { organizationId: organization.id },
      isQuarantine: true,
    });
    const uploadRequest = await insertUploadRequest({
      userId: user.id,
      organizationId: organization.id,
      mediaType: "AUDIO",
      storageProvider: "BUNNY",
      objectKey: quarantineObjectKey,
      maxUploadsPerDay: MAX_AUDIO_UPLOADS_PER_DAY,
    });
    if (!uploadRequest.success) {
      trace.push({ organizationId });
      throw new CustomError(uploadRequest.error, {}, 429);
    }

    const quarantineUploadUrl = await audiosStorage.signUploadUrl({
      key: quarantineObjectKey,
      contentType: parsedInputs.data.contentType,
      size: parsedInputs.data.size,
    });

    trace.push({ quarantineObjectKey });
    trace.log();
    return NextResponse.json<AudioUploadUrl>(
      { objectKey: quarantineObjectKey, url: quarantineUploadUrl },
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

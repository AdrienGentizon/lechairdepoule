import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import audiosStorage from "@cdp/lib/audio/audiosStorage";
import extractMp3Frames from "@cdp/lib/audio/extractMp3Frames";
import readFromQuarantine from "@cdp/lib/audio/readFromQuarantine";
import {
  ALLOWED_AUDIO_MIMES,
  MAX_TRACKS_PER_ORGANIZATION,
} from "@cdp/lib/file";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import { createObjectKey, toObjectKeyPrefix } from "@cdp/lib/s3";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import insertOrganizationAudio from "@/lib/organization/insertOrganizationAudio";
import selectOrganizationAudios from "@/lib/organization/selectOrganizationAudios";
import selectUserOrganization from "@/lib/organization/selectUserOrganization";
import selectUserOrganizationWithProfile from "@/lib/organization/selectUserOrganizationWithProfile";
import { OrganizationTrack } from "@/lib/types";
import updateUploadRequestValidated from "@/lib/upload/updateUploadRequestValidated";
import { OrganizationAudioInputSchema } from "@/lib/validation";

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

    const organization = await selectUserOrganization({
      organizationId,
      userId: user.id,
    });
    if (!organization) {
      trace.push({ organizationId });
      throw new CustomError("not_found", {}, 404);
    }

    const audios = await selectOrganizationAudios({
      organizationId: organization.id,
    });

    trace.log();
    return NextResponse.json<OrganizationTrack[]>(
      audios.map(({ objectStorageKey, ...audio }) => ({
        ...audio,
        url: audiosStorage.toPublicUrl(objectStorageKey),
      })),
      { status: 200 },
    );
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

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

    const parsedInputs = OrganizationAudioInputSchema.safeParse(
      await req.json(),
    );
    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      throw new CustomError("bad_request", {}, 400);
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

    const {
      objectKey: quarantineObjectKey,
      title,
      credits,
    } = parsedInputs.data;
    trace.push({ quarantineObjectKey });
    const quarantineObjectKeyPrefix = toObjectKeyPrefix({
      owner: { organizationId: organization.id },
      isQuarantine: true,
    });
    if (!quarantineObjectKey.startsWith(quarantineObjectKeyPrefix)) {
      throw new CustomError("unauthorized", {}, 403);
    }

    const quarantined = await readFromQuarantine({ quarantineObjectKey });
    if (!quarantined.success) {
      await audiosStorage.deleteObject({ key: quarantineObjectKey });
      throw new CustomError(
        quarantined.error,
        {},
        quarantined.error === "not_found" ? 404 : 400,
      );
    }

    const checked = extractMp3Frames(quarantined.data.bytes);
    if (!checked.success) {
      await audiosStorage.deleteObject({ key: quarantineObjectKey });
      throw new CustomError(checked.error, {}, 400);
    }

    const validatedObjectKey = `${createObjectKey({
      owner: { organizationId: organization.id },
      isQuarantine: false,
    })}.mp3`;
    trace.push({ validatedObjectKey });
    await audiosStorage.putObject({
      key: validatedObjectKey,
      body: checked.data.audio,
      contentType: ALLOWED_AUDIO_MIMES[0],
    });
    await audiosStorage.deleteObject({ key: quarantineObjectKey });

    const result = await insertOrganizationAudio({
      organizationId: organization.id,
      userId: user.id,
      objectKey: validatedObjectKey,
      title,
      credits,
      maxTracks: MAX_TRACKS_PER_ORGANIZATION,
    });
    if (!result.success) {
      await audiosStorage.deleteObject({ key: validatedObjectKey });
      trace.push({ organizationId });
      throw new CustomError(
        result.error,
        {},
        result.error === "not_found" ? 404 : 409,
      );
    }

    await updateUploadRequestValidated({
      storageProvider: "BUNNY",
      objectKey: quarantineObjectKey,
      validatedObjectKey,
    });

    trace.push({ insertedAudioId: result.data.id });
    trace.log();
    return NextResponse.json(result.data, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

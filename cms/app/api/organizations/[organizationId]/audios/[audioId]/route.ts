import { NextRequest, NextResponse } from "next/server";

import CustomError from "@cdp/lib/CustomError";
import audiosStorage from "@cdp/lib/audio/audiosStorage";
import getLoggableUser from "@cdp/lib/getLoggableUser";
import Trace from "@cdp/lib/trace";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import deleteOrganizationAudio from "@/lib/organization/deleteOrganizationAudio";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ organizationId: string; audioId: string }> },
) {
  const { organizationId, audioId } = await params;
  const trace = new Trace(req);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) throw new CustomError("unauthorized", {}, 401);
    trace.push(getLoggableUser(user));

    const result = await deleteOrganizationAudio({
      audioId,
      organizationId,
      userId: user.id,
    });
    if (!result.success) {
      trace.push({ organizationId, audioId });
      throw new CustomError(result.error, {}, 404);
    }

    const { id, objectStorageKey } = result.data;

    trace.push({ deletedAudioId: id, objectStorageKey });
    await audiosStorage.deleteObject({ key: objectStorageKey });

    trace.log();
    return NextResponse.json({ id }, { status: 200 });
  } catch (error) {
    return CustomError.toResponse(error, trace);
  }
}

import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function insertUploadRequest({
  userId,
  organizationId,
  mediaType,
  storageProvider,
  objectKey,
  maxUploadsPerDay,
}: {
  userId: string;
  organizationId: string | null;
  mediaType: "AUDIO" | "IMAGE";
  storageProvider: "R2" | "BUNNY";
  objectKey: string;
  maxUploadsPerDay: number;
}): Promise<Result<{ id: string }>> {
  const uploadRequest = (
    await sql<{ id: string }[]>`
    INSERT INTO upload_requests
      (user_id, organization_id, media_type, storage_provider, object_key)
    SELECT
      ${userId}::integer,
      ${organizationId}::integer,
      ${mediaType},
      ${storageProvider},
      ${objectKey}
    WHERE (
      SELECT COUNT(*)
      FROM upload_requests
      WHERE
        user_id = ${userId}::integer
        AND media_type = ${mediaType}
        AND created_at > NOW() - INTERVAL '24 hours'
    ) < ${maxUploadsPerDay}
    RETURNING id::text;`
  ).at(0);

  if (!uploadRequest) return { success: false, error: "upload_limit_reached" };

  return { success: true, data: uploadRequest };
}

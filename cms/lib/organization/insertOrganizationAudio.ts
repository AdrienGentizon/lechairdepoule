import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function insertOrganizationAudio({
  organizationId,
  userId,
  objectKey,
  title,
  credits,
  maxTracks,
}: {
  organizationId: string;
  userId: string;
  objectKey: string;
  title: string;
  credits: string | null;
  maxTracks: number;
}): Promise<Result<{ id: string }>> {
  return sql.begin(async (sql) => {
    const organization = (
      await sql<{ id: string }[]>`
      SELECT id::text
      FROM organizations
      WHERE
        id = ${organizationId}
        AND managed_by = ${userId}
        AND deleted_at IS NULL
      FOR UPDATE;`
    ).at(0);

    if (!organization) return { success: false, error: "not_found" };

    const audio = (
      await sql<{ id: string }[]>`
      INSERT INTO organization_audio
        (organization_id, object_storage_key, title, credits, position)
      SELECT
        ${organization.id}::integer,
        ${objectKey},
        ${title},
        ${credits},
        COALESCE(MAX(position), 0) + 1
      FROM organization_audio
      WHERE
        organization_id = ${organization.id}::integer
        AND deleted_at IS NULL
      HAVING COUNT(*) < ${maxTracks}
      RETURNING id::text;`
    ).at(0);

    if (!audio) return { success: false, error: "track_limit_reached" };

    return { success: true, data: audio };
  });
}

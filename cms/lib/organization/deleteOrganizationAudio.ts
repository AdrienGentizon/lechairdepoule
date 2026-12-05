import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function deleteOrganizationAudio({
  audioId,
  organizationId,
  userId,
}: {
  audioId: string;
  organizationId: string;
  userId: string;
}): Promise<Result<{ id: string; objectStorageKey: string }>> {
  const audio = (
    await sql<{ id: string; objectStorageKey: string }[]>`
    DELETE FROM organization_audio a
    USING organizations o
    WHERE
      a.id = ${audioId}
      AND a.organization_id = ${organizationId}
      AND o.id = a.organization_id
      AND o.managed_by = ${userId}
      AND o.deleted_at IS NULL
    RETURNING a.id::text, a.object_storage_key;`
  ).at(0);

  if (!audio) return { success: false, error: "not_found" };

  return { success: true, data: audio };
}

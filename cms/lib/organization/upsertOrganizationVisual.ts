import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function upsertOrganizationVisual({
  organizationId,
  userId,
  visual,
}: {
  organizationId: string;
  userId: string;
  visual: { objectKey: string; width: number; height: number } | null;
}): Promise<Result<{ organizationId: number }>> {
  const profile = (
    await sql<{ organizationId: number }[]>`
    INSERT INTO organization_profiles
      (organization_id, image_storage_key, image_width, image_height)
    SELECT
      id,
      ${visual?.objectKey ?? null},
      ${visual?.width ?? null}::integer,
      ${visual?.height ?? null}::integer
    FROM organizations
    WHERE
      id = ${organizationId}
      AND managed_by = ${userId}
      AND deleted_at IS NULL
    ON CONFLICT (organization_id)
    DO UPDATE SET
      image_storage_key = EXCLUDED.image_storage_key,
      image_width = EXCLUDED.image_width,
      image_height = EXCLUDED.image_height,
      updated_at = NOW()
    RETURNING organization_id;`
  ).at(0);

  if (!profile) return { success: false, error: "not_found" };

  return { success: true, data: profile };
}

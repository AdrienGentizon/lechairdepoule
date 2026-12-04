import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";
import { OrganizationBiography } from "@/lib/validation";

export default async function upsertOrganizationBiography({
  organizationId,
  userId,
  body,
}: {
  organizationId: string;
  userId: string;
  body: string | null;
}): Promise<Result<OrganizationBiography>> {
  const profile = (
    await sql<{ biography: OrganizationBiography }[]>`
    INSERT INTO organization_profiles (organization_id, biography)
    SELECT
      id,
      ${sql.json({ version: "1", body })}
    FROM organizations
    WHERE
      id = ${organizationId}
      AND managed_by = ${userId}
      AND deleted_at IS NULL
    ON CONFLICT (organization_id)
    DO UPDATE SET
      biography = EXCLUDED.biography,
      updated_at = NOW()
    RETURNING biography;`
  ).at(0);

  if (!profile) return { success: false, error: "not_found" };

  return { success: true, data: profile.biography };
}

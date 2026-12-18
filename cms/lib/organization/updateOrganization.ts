import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";
import { isPGUniqueViolationError } from "@/lib/pg";
import { OrganizationUpdateInput } from "@/lib/validation";

export default async function updateOrganization(
  inputs: OrganizationUpdateInput & {
    organizationId: string;
    userId: string;
  },
): Promise<Result<{ id: string }>> {
  try {
    const [organization] = await sql<{ id: string }[]>`
      UPDATE organizations
      SET
        slug = COALESCE(${inputs.slug ?? null}, slug),
        name = ${inputs.name},
        description = ${inputs.description},
        updated_at = NOW()
      WHERE
        id = ${inputs.organizationId}
        AND managed_by = ${inputs.userId}
        AND deleted_at IS NULL
      RETURNING id::text;`;

    if (!organization) return { success: false, error: "not_found" };

    return { success: true, data: organization };
  } catch (error) {
    if (isPGUniqueViolationError(error, "organizations_slug_key")) {
      return { success: false, error: "slug_taken" };
    }
    throw error;
  }
}

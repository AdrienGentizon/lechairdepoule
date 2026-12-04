import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";
import { isPGUniqueViolationError } from "@/lib/pg";
import { Organization } from "@/lib/types";
import { OrganizationInput } from "@/lib/validation";

export default async function updateOrganization(
  inputs: OrganizationInput & {
    organizationId: string;
    userId: string;
  },
): Promise<Result<Organization>> {
  try {
    const [organization] = await sql<Organization[]>`
      UPDATE organizations
      SET
        slug = COALESCE(${inputs.slug ?? null}, slug),
        type = ${inputs.type},
        name = ${inputs.name},
        description = ${inputs.description},
        country = ${inputs.country},
        zipcode = ${inputs.zipcode},
        city = ${inputs.city},
        street = ${inputs.street},
        updated_at = NOW()
      WHERE
        id = ${inputs.organizationId}
        AND managed_by = ${inputs.userId}
        AND deleted_at IS NULL
      RETURNING
        id::text,
        slug,
        type,
        name,
        description,
        image_url,
        image_width,
        image_height,
        country,
        zipcode,
        city,
        street,
        created_at::text,
        updated_at::text,
        TRUE AS is_owner;`;

    if (!organization) return { success: false, error: "not_found" };

    return { success: true, data: organization };
  } catch (error) {
    if (isPGUniqueViolationError(error, "organizations_slug_key")) {
      return { success: false, error: "slug_taken" };
    }
    throw error;
  }
}

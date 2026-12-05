import imagesStorage from "@cdp/lib/image/imagesStorage";

import sql from "@/lib/db";
import { Organization, OrganizationWithProfile } from "@/lib/types";
import { OrganizationBiographySchema } from "@/lib/validation";

export default async function selectUserOrganizationWithProfile({
  organizationId,
  userId,
}: {
  organizationId: string;
  userId: string;
}) {
  const organization = (
    await sql<
      (Organization & {
        biography: unknown;
        visualStorageKey: string | null;
        visualWidth: number | null;
        visualHeight: number | null;
      })[]
    >`
    SELECT
      o.id::text,
      o.slug,
      o.type,
      o.name,
      o.description,
      o.image_url,
      o.image_width,
      o.image_height,
      o.country,
      o.zipcode,
      o.city,
      o.street,
      o.created_at::text,
      o.updated_at::text,
      o.managed_by = ${userId} AS is_owner,
      p.biography,
      p.image_storage_key AS visual_storage_key,
      p.image_width AS visual_width,
      p.image_height AS visual_height
    FROM organizations o
    LEFT JOIN organization_profiles p ON p.organization_id = o.id
    WHERE
      o.id = ${organizationId}
      AND (
        o.managed_by = ${userId}
        OR EXISTS (
          SELECT 1 FROM organization_members m
          WHERE
            m.organization_id = o.id
            AND m.user_id = ${userId}
            AND m.deleted_at IS NULL
        )
      )
      AND o.deleted_at IS NULL;`
  ).at(0);

  if (!organization) return;

  const {
    biography,
    visualStorageKey,
    visualWidth,
    visualHeight,
    ...selectedOrganization
  } = organization;
  const parsedBiography = OrganizationBiographySchema.safeParse(biography);

  return {
    organization: {
      ...selectedOrganization,
      profile: {
        biography: parsedBiography.success ? parsedBiography.data : null,
        image:
          visualStorageKey && visualWidth && visualHeight
            ? {
                url: imagesStorage.toPublicUrl(visualStorageKey),
                width: visualWidth,
                height: visualHeight,
              }
            : null,
      },
    } satisfies OrganizationWithProfile,
    visualStorageKey,
  };
}

import sql from "@/lib/db";
import toProfile from "@/lib/profile/toProfile";
import { Organization, OrganizationWithProfile } from "@/lib/types";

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
        socialLinks: { version: string; links: unknown[] } | null;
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
      ST_AsGeoJSON(o.coordinates)::json -> 'coordinates' AS coordinates,
      o.created_at::text,
      o.updated_at::text,
      o.managed_by = ${userId} AS is_owner,
      p.biography,
      p.social_links,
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
    socialLinks,
    visualStorageKey,
    visualWidth,
    visualHeight,
    ...selectedOrganization
  } = organization;

  return {
    organization: {
      ...selectedOrganization,
      profile: toProfile({
        biography,
        socialLinks,
        visualStorageKey,
        visualWidth,
        visualHeight,
      }),
    } satisfies OrganizationWithProfile,
    visualStorageKey,
  };
}

import buildLocationFromEntity from "@cdp/lib/buildLocationFromEntity";
import { OrganizationType } from "@cdp/lib/types";

import sql from "@/lib/db";
import toProfile from "@/lib/profile/toProfile";
import { OrganizationWithProfile } from "@/lib/types";

type Row = {
  id: string;
  slug: string;
  type: OrganizationType | null;
  name: string;
  description: string | null;
  imageUrl: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  capacity: number | null;
  locationId: string | null;
  locationName: string | null;
  locationStreet: string | null;
  locationZipcode: string | null;
  locationCity: string | null;
  locationCountry: string | null;
  locationCoordinates: [number, number] | null;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  biography: unknown;
  socialLinks: { version: string; links: unknown[] } | null;
  visualStorageKey: string | null;
  visualWidth: number | null;
  visualHeight: number | null;
};

export default async function selectUserOrganizationWithProfile({
  organizationId,
  userId,
}: {
  organizationId: string;
  userId: string;
}) {
  const organization = (
    await sql<Row[]>`
    SELECT
      o.id::text,
      o.slug,
      o.type,
      o.name,
      o.description,
      o.image_url,
      o.image_width,
      o.image_height,
      o.capacity,
      l.id::text AS location_id,
      l.name AS location_name,
      l.street AS location_street,
      l.zipcode AS location_zipcode,
      l.city AS location_city,
      l.country AS location_country,
      ST_AsGeoJSON(l.coordinates)::json -> 'coordinates' AS location_coordinates,
      o.created_at::text,
      o.updated_at::text,
      o.managed_by = ${userId} AS is_owner,
      p.biography,
      p.social_links,
      p.image_storage_key AS visual_storage_key,
      p.image_width AS visual_width,
      p.image_height AS visual_height
    FROM organizations o
    LEFT JOIN locations l ON l.id = o.location_id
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
  )
    .map(buildLocationFromEntity)
    .at(0);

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

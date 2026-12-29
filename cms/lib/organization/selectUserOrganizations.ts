import buildLocationFromEntity from "@cdp/lib/buildLocationFromEntity";
import { OrganizationType } from "@cdp/lib/types";

import sql from "@/lib/db";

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
};

export default async function selectUserOrganizations({
  userId,
}: {
  userId: string;
}) {
  return (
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
      o.managed_by = u.id AS is_owner
    FROM organizations o
    JOIN users u ON u.id = ${userId}
    LEFT JOIN locations l ON l.id = o.location_id
    WHERE
      u.deleted_at IS NULL
      AND o.deleted_at IS NULL
      AND (
        o.managed_by = u.id
        OR EXISTS (
          SELECT 1 FROM organization_members m
          WHERE
            m.organization_id = o.id
            AND m.user_id = u.id
            AND m.deleted_at IS NULL
        )
      )
    ORDER BY o.created_at DESC;`
  ).map(buildLocationFromEntity);
}

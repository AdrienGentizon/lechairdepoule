import sql from "@/lib/db";

export default async function selectUserOrganizations({
  userId,
}: {
  userId: string;
}) {
  return sql<
    {
      id: string;
      slug: string;
      type: "VENUE" | "BAND" | "ARTIST" | "BOOKER" | "OTHER" | null;
      name: string;
      description: string | null;
      imageUrl: string | null;
      imageWidth: number | null;
      imageHeight: number | null;
      country: string;
      zipcode: string;
      city: string;
      street: string | null;
      coordinates: [number, number] | null;
      createdAt: string;
      updatedAt: string;
      isOwner: boolean;
    }[]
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
      o.managed_by = u.id AS is_owner
    FROM organizations o, users u
    WHERE
      u.id = ${userId}
      AND u.deleted_at IS NULL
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
    ORDER BY o.created_at DESC;`;
}

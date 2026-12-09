import sql from "@/lib/db";
import { OrganizationInput } from "@/lib/validation";

export default async function insertOrganization(
  inputs: OrganizationInput & {
    managedBy: string;
    slug: string;
  },
) {
  return (
    await sql<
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
    INSERT INTO
      organizations (managed_by, slug, type, name, description, country, zipcode, city, street, coordinates, created_at, updated_at)
    VALUES
      (
        ${inputs.managedBy},
        ${inputs.slug},
        ${inputs.type},
        ${inputs.name},
        ${inputs.description},
        ${inputs.country},
        ${inputs.zipcode},
        ${inputs.city},
        ${inputs.street},
        ST_SetSRID(ST_MakePoint(${inputs.coordinates?.[0] ?? null}::float8, ${inputs.coordinates?.[1] ?? null}::float8), 4326)::geography,
        NOW(),
        NOW()
      )
    ON CONFLICT (slug) DO NOTHING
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
      ST_AsGeoJSON(coordinates)::json -> 'coordinates' AS coordinates,
      created_at::text,
      updated_at::text,
      TRUE AS is_owner;`
  ).at(0);
}

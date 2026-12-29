import { OrganizationType } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function insertOrganization(inputs: {
  managedBy: string;
  slug: string;
  type: OrganizationType | null;
  name: string;
  description: string | null;
  locationId: string;
}) {
  return (
    await sql<{ id: string }[]>`
    INSERT INTO
      organizations (managed_by, slug, type, name, description, location_id, country, zipcode, city, street, coordinates, created_at, updated_at)
    SELECT
      ${inputs.managedBy},
      ${inputs.slug},
      ${inputs.type},
      ${inputs.name},
      ${inputs.description},
      l.id,
      l.country,
      COALESCE(l.zipcode, ''),
      l.city,
      l.street,
      l.coordinates,
      NOW(),
      NOW()
    FROM locations l
    WHERE l.id = ${inputs.locationId}::int
    ON CONFLICT (slug) DO NOTHING
    RETURNING id::text;`
  ).at(0);
}

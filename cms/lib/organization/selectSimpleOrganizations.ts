import { unstable_cache } from "next/cache";

import { TWELVE_HOURS_IN_SECONDS } from "@cdp/lib/date";

import sql from "@/lib/db";

export default async function selectSimpleOrganizations() {
  return await sql<
    { id: string; slug: string; name: string; zipcode: string | null }[]
  >`
    SELECT
      o.id::text,
      o.slug,
      o.name,
      l.zipcode
    FROM organizations o
    LEFT JOIN locations l ON l.id = o.location_id
    WHERE
      o.deleted_at IS NULL
      AND o.name <> 'Mon orga';`;
}

export const getCachedSimpleOrganizations = unstable_cache(
  selectSimpleOrganizations,
  ["simpleOrganizations"],
  { tags: ["simpleOrganizations"], revalidate: TWELVE_HOURS_IN_SECONDS },
);

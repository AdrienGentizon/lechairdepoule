import { unstable_cache } from "next/cache";

import { TWELVE_HOURS_IN_SECONDS } from "@cdp/lib/date";
import { SimpleOrganization } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function selectSimpleOrganizations() {
  return await sql<SimpleOrganization[]>`
    SELECT
      id::text,
      slug,
      name,
      zipcode,
      street IS NOT NULL AS "hasStreet",
      ST_AsGeoJSON(coordinates)::json -> 'coordinates' AS coordinates
    FROM organizations
    WHERE
      deleted_at IS NULL
      AND name <> 'Mon orga';`;
}

export const getCachedSimpleOrganizations = unstable_cache(
  selectSimpleOrganizations,
  ["simpleOrganizations"],
  { tags: ["simpleOrganizations"], revalidate: TWELVE_HOURS_IN_SECONDS },
);

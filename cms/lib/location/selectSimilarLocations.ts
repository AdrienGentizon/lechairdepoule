import { Location } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function selectSimilarLocations({
  search,
}: {
  search: string;
}) {
  return sql<(Location & { id: string })[]>`
    SELECT
      l.id::text,
      l.name,
      l.street,
      l.zipcode,
      l.city,
      l.country,
      ST_AsGeoJSON(l.coordinates)::json -> 'coordinates' AS coordinates
    FROM locations l
    WHERE
      word_similarity(immutable_unaccent(${search}), immutable_unaccent(l.name)) >= 0.5
      OR immutable_unaccent(l.street) ILIKE '%' || immutable_unaccent(${search}) || '%'
    ORDER BY
      word_similarity(immutable_unaccent(${search}), immutable_unaccent(l.name)) DESC NULLS LAST,
      l.name
    LIMIT 5;`;
}

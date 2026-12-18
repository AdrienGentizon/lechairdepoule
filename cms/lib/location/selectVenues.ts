import { unstable_cache } from "next/cache";

import { TWELVE_HOURS_IN_SECONDS } from "@cdp/lib/date";

import sql from "@/lib/db";

export default async function selectVenues({ today }: { today: string }) {
  const [locations, organizations] = await Promise.all([
    sql<
      {
        id: string;
        name: string | null;
        coordinates: [number, number];
        eventsCount: number;
      }[]
    >`
      SELECT
        l.id::text,
        l.name,
        ST_AsGeoJSON(l.coordinates)::json -> 'coordinates' AS coordinates,
        (
          SELECT COUNT(*)::int
          FROM events e
          WHERE
            e.location_id = l.id
            AND e.deleted_at IS NULL
            AND COALESCE(e.end_date, e.start_date) >= ${today}::date
        ) AS events_count
      FROM locations l
      WHERE l.coordinates IS NOT NULL;`,
    sql<{ id: string; name: string; locationId: string }[]>`
      SELECT o.id::text, o.name, o.location_id::text
      FROM organizations o
      WHERE
        o.location_id IS NOT NULL
        AND o.deleted_at IS NULL
        AND o.name <> 'Mon orga'
      ORDER BY o.name;`,
  ]);

  return locations.map((location) => ({
    ...location,
    organizations: organizations
      .filter(({ locationId }) => locationId === location.id)
      .map(({ id, name }) => ({ id, name })),
  }));
}

export const getCachedVenues = unstable_cache(selectVenues, ["venues"], {
  tags: ["venues"],
  revalidate: TWELVE_HOURS_IN_SECONDS,
});

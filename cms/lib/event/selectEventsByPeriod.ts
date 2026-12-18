import { unstable_cache } from "next/cache";

import { TWELVE_HOURS_IN_SECONDS } from "@cdp/lib/date";
import { SimpleEvent } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function selectEventsByPeriod({
  from,
  to,
}: {
  from: string;
  to: string;
}) {
  return (
    await sql<
      {
        id: string;
        type: "EVENT" | "RELEASE";
        title: string;
        shortDescription: string | null;
        startDate: string;
        startTime: string | null;
        endDate: string | null;
        endTime: string | null;
        timezone: string;
        venue: string | null;
        organizationId: string;
        organizationName: string;
        coordinates: [number, number] | null;
      }[]
    >`
    SELECT
      e.id::text,
      e.type,
      e.title,
      e.short_description,
      e.start_date::text,
      to_char(e.start_time, 'HH24:MI') AS start_time,
      e.end_date::text,
      to_char(e.end_time, 'HH24:MI') AS end_time,
      e.timezone,
      e.venue,
      e.organization_id::text,
      o.name AS organization_name,
      ST_AsGeoJSON(COALESCE(el.coordinates, ol.coordinates))::json -> 'coordinates' AS coordinates
    FROM events e
    JOIN organizations o ON e.organization_id = o.id
    LEFT JOIN locations el ON el.id = e.location_id
    LEFT JOIN locations ol ON ol.id = o.location_id
    WHERE
      e.deleted_at IS NULL
      AND o.deleted_at IS NULL
      AND e.start_date <= ${to}::date
      AND COALESCE(e.end_date, e.start_date) >= ${from}::date
    ORDER BY e.start_date ASC, e.start_time ASC NULLS FIRST, e.title ASC;`
  ).map((row) => {
    const { organizationId, organizationName, coordinates, ...rest } = row;
    return {
      ...rest,
      organization: {
        id: organizationId,
        name: organizationName,
        coordinates,
      },
    };
  });
}

export const getCachedEventsByPeriod = unstable_cache(
  selectEventsByPeriod,
  ["eventsByPeriod"],
  { tags: ["eventsByPeriod"], revalidate: TWELVE_HOURS_IN_SECONDS },
) satisfies (args: { from: string; to: string }) => Promise<SimpleEvent[]>;

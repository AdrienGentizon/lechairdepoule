import sql from "@/lib/db";
import { EventInput } from "@/lib/validation";

export default async function insertEvent(
  inputs: Omit<EventInput, "cover" | "location"> & {
    organizationId: string;
    locationId: string | null;
    createdBy: string;
    imageKey: string | null;
    imageWidth: number | null;
    imageHeight: number | null;
  },
) {
  return (
    await sql<{ id: string }[]>`
    INSERT INTO
      events (type, title, short_description, description, image_key, image_width, image_height, start_date, start_time, end_date, end_time, timezone, price, venue, location_id, url, organization_id, venue_id, created_by, visibility, created_at, updated_at)
    SELECT
      ${inputs.type},
      ${inputs.title},
      ${inputs.shortDescription},
      ${inputs.description},
      ${inputs.imageKey},
      ${inputs.imageWidth}::int,
      ${inputs.imageHeight}::int,
      ${inputs.startDate}::date,
      ${inputs.startTime}::time,
      ${inputs.endDate}::date,
      ${inputs.endTime}::time,
      ${inputs.timezone},
      ${inputs.price},
      ${inputs.venue},
      ${inputs.locationId}::int,
      ${inputs.url},
      o.id,
      CASE WHEN o.type = 'VENUE' THEN o.id END,
      ${inputs.createdBy}::int,
      'PUBLIC',
      NOW(),
      NOW()
    FROM organizations o
    WHERE
      o.id = ${inputs.organizationId}
      AND (
        o.managed_by = ${inputs.createdBy}
        OR EXISTS (
          SELECT 1 FROM organization_members m
          WHERE
            m.organization_id = o.id
            AND m.user_id = ${inputs.createdBy}
            AND m.deleted_at IS NULL
        )
      )
      AND o.deleted_at IS NULL
    RETURNING id::text;`
  ).at(0);
}

import sql from "@/lib/db";
import { EventInput } from "@/lib/validation";

export default async function updateEvent(
  inputs: Omit<EventInput, "type" | "cover" | "location"> & {
    locationId: string | null;
    eventId: string;
    organizationId: string;
    userId: string;
    imageKey: string | null;
    imageWidth: number | null;
    imageHeight: number | null;
  },
) {
  return (
    await sql<{ id: string }[]>`
    UPDATE events e
    SET
      title = ${inputs.title},
      short_description = ${inputs.shortDescription},
      description = ${inputs.description},
      start_date = ${inputs.startDate}::date,
      start_time = ${inputs.startTime}::time,
      end_date = ${inputs.endDate}::date,
      end_time = ${inputs.endTime}::time,
      timezone = ${inputs.timezone},
      price = ${inputs.price},
      venue = ${inputs.venue},
      location_id = ${inputs.locationId}::int,
      url = ${inputs.url},
      image_key = ${inputs.imageKey},
      image_width = ${inputs.imageWidth}::int,
      image_height = ${inputs.imageHeight}::int,
      updated_at = NOW()
    FROM organizations o
    WHERE
      e.id = ${inputs.eventId}
      AND e.organization_id = o.id
      AND o.id = ${inputs.organizationId}
      AND (
        o.managed_by = ${inputs.userId}
        OR EXISTS (
          SELECT 1 FROM organization_members m
          WHERE
            m.organization_id = o.id
            AND m.user_id = ${inputs.userId}
            AND m.deleted_at IS NULL
        )
      )
      AND o.deleted_at IS NULL
    RETURNING e.id::text;`
  ).at(0);
}

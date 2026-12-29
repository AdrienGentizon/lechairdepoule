import buildLocationFromEntity from "@cdp/lib/buildLocationFromEntity";

import sql from "@/lib/db";
import isOrganizationMember from "@/lib/organization/isOrganizationMember";

export default async function selectOrganizationEvent({
  eventId,
  organizationId,
  userId,
}: {
  eventId: string;
  organizationId: string;
  userId: string;
}) {
  return (
    await sql<
      {
        id: string;
        type: "EVENT" | "RELEASE";
        title: string;
        shortDescription: string | null;
        description: string | null;
        imageKey: string | null;
        imageWidth: number | null;
        imageHeight: number | null;
        startDate: string;
        startTime: string | null;
        endDate: string | null;
        endTime: string | null;
        timezone: string;
        price: string | null;
        venue: string | null;
        url: string | null;
        visibility: string;
        soldOutAt: string | null;
        availableTickets: number | null;
        soldTickets: number;
        createdAt: string;
        updatedAt: string;
        deletedAt: string | null;
        locationId: string | null;
        locationName: string | null;
        locationStreet: string | null;
        locationZipcode: string | null;
        locationCity: string | null;
        locationCountry: string | null;
        locationCoordinates: [number, number] | null;
      }[]
    >`
    SELECT
      e.id::text,
      e.type,
      e.title,
      e.short_description,
      e.description,
      e.image_key,
      e.image_width,
      e.image_height,
      e.start_date::text,
      to_char(e.start_time, 'HH24:MI') AS start_time,
      e.end_date::text,
      to_char(e.end_time, 'HH24:MI') AS end_time,      e.timezone,
      e.price,
      e.venue,
      e.url,
      e.visibility,
      COALESCE(e.sold_out_at, CASE WHEN e.available_tickets = 0 THEN e.updated_at END)::text AS sold_out_at,
      e.available_tickets,
      (
        SELECT COUNT(*)::int FROM event_tickets t
        WHERE t.event_id = e.id
      ) AS sold_tickets,
      e.created_at::text,
      e.updated_at::text,
      e.deleted_at::text,
      l.id::text AS location_id,
      l.name AS location_name,
      l.street AS location_street,
      l.zipcode AS location_zipcode,
      l.city AS location_city,
      l.country AS location_country,
      ST_AsGeoJSON(l.coordinates)::json -> 'coordinates' AS location_coordinates
    FROM events e
    JOIN organizations o ON e.organization_id = o.id
    LEFT JOIN locations l ON l.id = e.location_id
    WHERE
      e.id = ${eventId}
      AND o.id = ${organizationId}
      AND ${isOrganizationMember(userId)}
      AND o.deleted_at IS NULL;`
  )
    .map(buildLocationFromEntity)
    .at(0);
}

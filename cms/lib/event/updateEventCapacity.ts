import CustomError from "@cdp/lib/CustomError";

import sql from "@/lib/db";
import isOrganizationMember from "@/lib/organization/isOrganizationMember";

type EventRow = {
  id: string;
  eventType: "EVENT" | "RELEASE";
  organizationType: string | null;
  organizationCapacity: number | null;
};

type TicketableEvent = {
  id: string;
  eventType: "EVENT";
  organizationType: "VENUE";
  organizationCapacity: number;
};

function isTicketableEvent(event: EventRow): event is TicketableEvent {
  return (
    event.eventType === "EVENT" &&
    event.organizationType === "VENUE" &&
    event.organizationCapacity !== null
  );
}

function getAvailableTickets({
  event,
  capacity,
  soldTickets,
}: {
  event: TicketableEvent;
  capacity: number | null;
  soldTickets: number;
}) {
  if (capacity === null) {
    if (soldTickets > 0) throw new CustomError("bad_request", {}, 400);
    return null;
  }

  if (capacity < soldTickets) throw new CustomError("bad_request", {}, 400);

  if (capacity > Math.max(event.organizationCapacity, soldTickets))
    throw new CustomError("bad_request", {}, 400);

  return capacity - soldTickets;
}

export default async function updateEventCapacity({
  eventId,
  organizationId,
  userId,
  capacity,
}: {
  eventId: string;
  organizationId: string;
  userId: string;
  capacity: number | null;
}) {
  return sql.begin(async (tx) => {
    const event = (
      await tx<EventRow[]>`
      SELECT
        e.id::text,
        e.type AS event_type,
        o.type AS organization_type,
        o.capacity AS organization_capacity
      FROM events e
      JOIN organizations o ON e.organization_id = o.id
      WHERE
        e.id = ${eventId}
        AND o.id = ${organizationId}
        AND ${isOrganizationMember(userId)}
        AND o.deleted_at IS NULL
      FOR UPDATE OF e;`
    ).at(0);

    if (!event) throw new CustomError("not_found", {}, 404);

    if (!isTicketableEvent(event))
      throw new CustomError("bad_request", {}, 400);

    const count = (
      await tx<{ soldTickets: number }[]>`
      SELECT COUNT(*)::int AS sold_tickets
      FROM event_tickets
      WHERE event_id = ${event.id};`
    ).at(0);

    if (!count) throw new CustomError("unknown_error");

    const availableTickets = getAvailableTickets({
      event,
      capacity,
      soldTickets: count.soldTickets,
    });

    await tx`
      UPDATE events
      SET
        available_tickets = ${availableTickets}::int,
        updated_at = NOW()
      WHERE id = ${event.id};`;

    return { id: event.id };
  });
}

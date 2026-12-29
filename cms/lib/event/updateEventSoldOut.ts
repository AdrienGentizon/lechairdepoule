import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";
import isOrganizationMember from "@/lib/organization/isOrganizationMember";

export default async function updateEventSoldOut({
  eventId,
  organizationId,
  userId,
}: {
  eventId: string;
  organizationId: string;
  userId: string;
}): Promise<Result<{ id: string }>> {
  const event = (
    await sql<{ id: string }[]>`
    UPDATE events e
    SET
      available_tickets = 0,
      updated_at = NOW()
    FROM organizations o
    WHERE
      e.id = ${eventId}
      AND e.organization_id = o.id
      AND e.available_tickets IS NOT NULL
      AND o.id = ${organizationId}
      AND ${isOrganizationMember(userId)}
      AND o.deleted_at IS NULL
    RETURNING e.id::text;`
  ).at(0);

  if (!event) return { success: false, error: "not_found" };

  return { success: true, data: event };
}

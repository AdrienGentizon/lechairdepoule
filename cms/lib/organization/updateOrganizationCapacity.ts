import { Result } from "@cdp/lib/types";

import sql from "@/lib/db";

export default async function updateOrganizationCapacity({
  organizationId,
  userId,
  capacity,
}: {
  organizationId: string;
  userId: string;
  capacity: number;
}): Promise<Result<{ capacity: number }>> {
  const organization = (
    await sql<{ capacity: number }[]>`
    UPDATE organizations
    SET
      capacity = ${capacity}::int,
      updated_at = NOW()
    WHERE
      id = ${organizationId}
      AND managed_by = ${userId}
      AND type = 'VENUE'
      AND deleted_at IS NULL
    RETURNING capacity;`
  ).at(0);

  if (!organization) return { success: false, error: "not_found" };

  return { success: true, data: organization };
}

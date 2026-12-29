import sql from "@/lib/db";

export default function isOrganizationMember(userId: string) {
  return sql`(
    o.managed_by = ${userId}
    OR EXISTS (
      SELECT 1 FROM organization_members m
      WHERE
        m.organization_id = o.id
        AND m.user_id = ${userId}
        AND m.deleted_at IS NULL
    )
  )`;
}

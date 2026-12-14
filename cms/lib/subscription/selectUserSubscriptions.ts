import sql from "@/lib/db";

export default async function selectUserSubscriptions({
  userId,
}: {
  userId: string;
}) {
  return sql<{ id: string }[]>`
    SELECT o.id::text
    FROM user_subscriptions s
    JOIN organizations o ON o.id = s.organization_id
    WHERE
      s.user_id = ${userId}
      AND o.deleted_at IS NULL;`;
}

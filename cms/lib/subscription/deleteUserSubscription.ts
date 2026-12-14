import sql from "@/lib/db";

export default async function deleteUserSubscription({
  userId,
  organizationId,
}: {
  userId: string;
  organizationId: string;
}) {
  await sql`
    DELETE FROM user_subscriptions
    WHERE
      user_id = ${userId}
      AND organization_id = ${organizationId};`;
}

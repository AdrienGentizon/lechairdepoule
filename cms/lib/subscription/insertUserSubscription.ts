import sql from "@/lib/db";

export default async function insertUserSubscription({
  userId,
  organizationId,
}: {
  userId: string;
  organizationId: string;
}) {
  await sql`
    INSERT INTO user_subscriptions (user_id, organization_id)
    VALUES (${userId}, ${organizationId})
    ON CONFLICT (user_id, organization_id) DO NOTHING;`;
}

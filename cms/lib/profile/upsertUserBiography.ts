import sql from "@/lib/db";
import { OrganizationBiography } from "@/lib/validation";

export default async function upsertUserBiography({
  userId,
  body,
}: {
  userId: string;
  body: string | null;
}) {
  const profile = (
    await sql<{ biography: OrganizationBiography }[]>`
    INSERT INTO user_profiles (user_id, biography)
    VALUES (${userId}, ${sql.json({ version: "1", body })})
    ON CONFLICT (user_id)
    DO UPDATE SET
      biography = EXCLUDED.biography,
      updated_at = NOW()
    RETURNING biography;`
  ).at(0);

  return profile?.biography;
}

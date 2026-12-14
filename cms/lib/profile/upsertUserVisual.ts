import sql from "@/lib/db";

export default async function upsertUserVisual({
  userId,
  visual,
}: {
  userId: string;
  visual: { objectKey: string; width: number; height: number } | null;
}) {
  return (
    await sql<{ userId: string }[]>`
    INSERT INTO user_profiles
      (user_id, image_storage_key, image_width, image_height)
    VALUES (
      ${userId},
      ${visual?.objectKey ?? null},
      ${visual?.width ?? null}::integer,
      ${visual?.height ?? null}::integer
    )
    ON CONFLICT (user_id)
    DO UPDATE SET
      image_storage_key = EXCLUDED.image_storage_key,
      image_width = EXCLUDED.image_width,
      image_height = EXCLUDED.image_height,
      updated_at = NOW()
    RETURNING user_id::text;`
  ).at(0);
}

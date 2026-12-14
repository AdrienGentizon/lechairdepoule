import sql from "@/lib/db";
import toProfile from "@/lib/profile/toProfile";

export default async function selectUserProfile({
  userId,
}: {
  userId: string;
}) {
  const row = (
    await sql<
      {
        biography: unknown;
        socialLinks: { version: string; links: unknown[] } | null;
        visualStorageKey: string | null;
        visualWidth: number | null;
        visualHeight: number | null;
      }[]
    >`
    SELECT
      biography,
      social_links,
      image_storage_key AS visual_storage_key,
      image_width AS visual_width,
      image_height AS visual_height
    FROM user_profiles
    WHERE user_id = ${userId};`
  ).at(0);

  return {
    profile: toProfile(
      row ?? {
        biography: null,
        socialLinks: null,
        visualStorageKey: null,
        visualWidth: null,
        visualHeight: null,
      },
    ),
    visualStorageKey: row?.visualStorageKey ?? null,
  };
}

import sql from "@/lib/db";

export default async function countEventsByImageKey({
  imageKey,
}: {
  imageKey: string;
}) {
  return (
    await sql<{ count: number }[]>`
    SELECT COUNT(*)::int AS count
    FROM events
    WHERE image_key = ${imageKey};`
  )[0].count;
}

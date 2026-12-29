import sql from "../db";

export default async function selectUserFromSlug({ slug }: { slug: string }) {
  return (
    await sql<{ id: string; slug: string; pseudo: string | null }[]>`SELECT
        id::text,
        slug,
        pseudo
      FROM public.users
      WHERE
        slug = ${slug}
        AND banned_at IS NULL
        AND deleted_at IS NULL`
  ).at(0);
}

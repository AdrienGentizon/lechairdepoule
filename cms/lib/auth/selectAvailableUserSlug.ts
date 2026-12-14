import sql from "../db";

export default async function selectAvailableUserSlug({
  baseSlug,
}: {
  baseSlug: string;
}) {
  const similar = await sql<{ slug: string }[]>`
    SELECT
      slug
    FROM public.users
    WHERE
      slug = ${baseSlug}
      OR slug ~ ${`^${baseSlug}-[0-9]+$`};`;

  if (!similar.some(({ slug }) => slug === baseSlug)) return baseSlug;

  const counters = similar
    .filter(({ slug }) => slug !== baseSlug)
    .map(({ slug }) => Number(slug.slice(baseSlug.length + 1)));

  return `${baseSlug}-${Math.max(1, ...counters) + 1}`;
}

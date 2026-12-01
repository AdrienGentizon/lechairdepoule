import sql from "../db";

export default async function selectSimilarUsersByPseudo(search: string) {
  return await sql<
    {
      id: string;
      pseudo: string | null;
      role: string | null;
      createdAt: string;
      bannedAt: string | null;
      deletedAt: string | null;
      wwwTosAcceptedAt: string | null;
      similarity: number;
    }[]
  >`SELECT
      id::text,
      pseudo,
      role,
      created_at::text as "createdAt",
      banned_at::text as "bannedAt",
      deleted_at::text as "deletedAt",
      www_tos_accepted_at::text as "wwwTosAcceptedAt",
      SIMILARITY(pseudo, ${search}) as "similarity"
    FROM public.users
    WHERE pseudo % ${search};`;
}

import sql from "../db";

export default async function updateUser({
  userId,
  pseudo,
  cgu,
}: {
  userId: string;
  pseudo: string;
  cgu: boolean;
}) {
  return (
    await sql<
      {
        id: string;
        pseudo: string;
        role: string | null;
        createdAt: string;
        bannedAt: string | null;
        deletedAt: string | null;
        wwwTosAcceptedAt: string | null;
      }[]
    >`
    UPDATE public.users
    SET
      pseudo = ${pseudo},
      www_tos_accepted_at = CASE
        WHEN ${cgu} THEN COALESCE(www_tos_accepted_at, NOW())
        ELSE NULL
      END
    WHERE id = ${userId}
    RETURNING
      id::text,
      pseudo,
      role,
      created_at::text as "createdAt",
      banned_at::text as "bannedAt",
      deleted_at::text as "deletedAt",
      www_tos_accepted_at::text as "wwwTosAcceptedAt";`
  ).at(0);
}

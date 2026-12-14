import sql from "../db";

export default async function selectUserFromAuthId({
  authId,
  authProvider,
}: {
  authId: string;
  authProvider: "clerk" | "better-auth";
}) {
  return (
    await sql<
      {
        id: string;
        email: string;
        pseudo: string | null;
        slug: string | null;
        role: string | null;
        createdAt: string;
        bannedAt: string | null;
        deletedAt: string | null;
        wwwTosAcceptedAt: string | null;
        cmsTosAcceptedAt: string | null;
      }[]
    >`SELECT
        id::text,
        email,
        pseudo,
        slug,
        role,
        created_at::text,
        banned_at::text,
        deleted_at::text,
        www_tos_accepted_at::text,
        cms_tos_accepted_at::text
      FROM public.users
      WHERE
        auth_provider=${authProvider}
        AND auth_id=${authId}`
  ).at(0);
}

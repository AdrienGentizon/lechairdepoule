import sql from "../db";

export default async function updateUserCmsTosAcceptedAt({
  userId,
}: {
  userId: string;
}) {
  return (
    await sql<{ id: string; cmsTosAcceptedAt: string }[]>`UPDATE public.users
      SET cms_tos_accepted_at = NOW()
      WHERE id = ${userId}
      RETURNING id::text, cms_tos_accepted_at::text`
  ).at(0);
}

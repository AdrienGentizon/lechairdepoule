import { revalidateTag } from "next/cache";

import sql from "../db";
import { CacheKey } from "../types";

export default async function updateUserAsBanned({
  userId,
  bannedBy,
}: {
  userId: string;
  bannedBy: { id: string };
}) {
  revalidateTag("users" satisfies CacheKey, {});
  revalidateTag("cachedAgenda" satisfies CacheKey, "max");

  return (
    await sql<
      {
        id: string;
        pseudo: string | null;
        role: string | null;
        createdAt: string;
        bannedAt: string | null;
        deletedAt: string | null;
        wwwTosAcceptedAt: string | null;
      }[]
    >`
    UPDATE public.users
    SET
      banned_by = ${bannedBy.id},
      banned_at = ${new Date().toISOString()}
    WHERE id = ${userId}
      AND banned_at IS NULL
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

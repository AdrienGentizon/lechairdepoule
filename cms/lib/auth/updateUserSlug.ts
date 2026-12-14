import { Result } from "@cdp/lib/types";

import { isPGUniqueViolationError } from "@/lib/pg";

import sql from "../db";

export default async function updateUserSlug({
  userId,
  slug,
}: {
  userId: string;
  slug: string;
}): Promise<Result<null>> {
  try {
    const [user] = await sql<{ id: string }[]>`UPDATE public.users
      SET slug = ${slug}
      WHERE id = ${userId}
      RETURNING id::text`;

    if (!user) return { success: false, error: "not_found" };

    return { success: true, data: null };
  } catch (error) {
    if (isPGUniqueViolationError(error, "users_slug_key")) {
      return { success: false, error: "slug_taken" };
    }
    throw error;
  }
}

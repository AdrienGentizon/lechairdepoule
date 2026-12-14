"use server";

import { revalidatePath } from "next/cache";
import z from "zod";

import getLoggableUser from "@cdp/lib/getLoggableUser";
import { slugify } from "@cdp/lib/slugify";
import Trace from "@cdp/lib/trace";
import { Result } from "@cdp/lib/types";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import updateUserSlugInDb from "@/lib/auth/updateUserSlug";

export default async function updateUserSlug(inputs: {
  slug: string;
}): Promise<Result<null>> {
  const trace = new Trace(`updateUserSlug`);
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.bannedAt) {
      trace.log(401);
      return { success: false, error: "unauthorized" };
    }
    trace.push(getLoggableUser(user));

    const parsedInputs = z
      .object({
        slug: z.string().max(255).transform(slugify).pipe(z.string().min(1)),
      })
      .safeParse(inputs);

    if (!parsedInputs.success) {
      trace.push(parsedInputs.error.message);
      trace.log(400);
      return { success: false, error: "bad_request" };
    }

    const result = await updateUserSlugInDb({
      userId: user.id,
      slug: parsedInputs.data.slug,
    });

    if (!result.success) {
      trace.push(result.error);
      trace.log(result.error === "slug_taken" ? 409 : 404);
      return result;
    }

    revalidatePath("/profile/settings");
    trace.log();
    return result;
  } catch (error) {
    trace.pushError(error);
    trace.log(500);

    return { success: false, error: "server_error" };
  }
}

import { redirect } from "next/navigation";

import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";

export default async function Page() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/log-in");

  redirect(user.slug ? `/users/${user.slug}` : "/profile/settings");
}

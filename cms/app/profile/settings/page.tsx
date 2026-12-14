import { redirect } from "next/navigation";

import SettingsPage from "@/components/pages/SettingsPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";

export default async function Page() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/log-in");

  return <SettingsPage user={user} />;
}

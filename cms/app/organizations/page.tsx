import { redirect } from "next/navigation";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";

import OrganizationsPage from "@/components/pages/OrganizationsPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import { t } from "@/lib/i18n";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ dialog?: string }>;
}) {
  if (!(await getAuthenticatedUser())) {
    const { dialog } = await searchParams;
    redirect(
      dialog === "create"
        ? `/log-in?returnTo=${encodeURIComponent("/organizations?dialog=create")}`
        : "/log-in",
    );
  }

  const dictionary = await t(dictionaries);

  return (
    <>
      <h1 className="sr-only">{dictionary.home_h1}</h1>
      <OrganizationsPage />
    </>
  );
}

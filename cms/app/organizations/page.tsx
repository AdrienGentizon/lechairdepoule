import { redirect } from "next/navigation";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";

import OrganizationsPage from "@/components/pages/OrganizationsPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import { t } from "@/lib/i18n";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ action?: string }>;
}) {
  if (!(await getAuthenticatedUser())) {
    const { action } = await searchParams;
    redirect(
      action
        ? `/log-in?returnTo=${encodeURIComponent(`/organizations?action=${action}`)}`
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

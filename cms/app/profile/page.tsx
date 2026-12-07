import Link from "next/link";
import { redirect } from "next/navigation";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import SignOutButton from "@cdp/ui/auth/SignOutButton";
import UpdatePseudoForm from "@cdp/ui/auth/UpdatePseudoForm";

import signOut from "@/actions/auth/signOut";
import updateUserPseudo from "@/actions/auth/updateUserPseudo";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import { getLocale, t } from "@/lib/i18n";

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/log-in");

  const locale = await getLocale();
  const dictionary = await t(dictionaries);

  return (
    <Main className="max-w-2xl gap-6">
      <PageHeader heading={dictionary.profile_h1} className="justify-between" />

      <UpdatePseudoForm
        locale={locale}
        defaultPseudo={user.pseudo}
        updatePseudo={updateUserPseudo}
      />

      <section aria-labelledby="cgu" className="flex flex-col gap-1">
        <h2 id="cgu" className="text-lg font-semibold">
          {dictionary.profile_cgu_heading}
        </h2>
        <Link href="/cgu" className="text-sm underline hover:no-underline">
          {dictionary.profile_cgu_link}
        </Link>
      </section>

      <div className="border-t border-neutral-600 pt-6">
        <SignOutButton
          locale={locale}
          signOut={signOut}
          className="w-full uppercase"
        />
      </div>
    </Main>
  );
}

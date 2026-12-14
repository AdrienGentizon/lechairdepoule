import { Link } from "react-email";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { User } from "@cdp/lib/types";
import SignOutButton from "@cdp/ui/auth/SignOutButton";
import UpdatePseudoForm from "@cdp/ui/auth/UpdatePseudoForm";

import signOut from "@/actions/auth/signOut";
import updateUserPseudo from "@/actions/auth/updateUserPseudo";
import updateUserSlug from "@/actions/auth/updateUserSlug";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import UpdateSlugForm from "@/components/user/UpdateSlugForm";
import { getLocale, t } from "@/lib/i18n";

export default async function SettingsPage({
  user,
}: {
  user: User & { slug: string | null };
}) {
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

      <UpdateSlugForm
        locale={locale}
        defaultSlug={user.slug}
        updateSlug={updateUserSlug}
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

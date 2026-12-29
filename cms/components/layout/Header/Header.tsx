import {
  BuildingsIcon,
  PlusCircleIcon,
  UserCircleIcon,
} from "@phosphor-icons/react/ssr";

import { Suspense } from "react";

import Link from "next/link";

import headerDictionaries from "@cdp/lib/i18n/dictionaries/header";
import { removeSpecialChars } from "@cdp/lib/i18n/utils";
import UnsupportedBrowser from "@cdp/ui/UnsupportedBrowser";

import NavLink from "@/components/layout/Header/NavLink";
import UserButton from "@/components/layout/Header/UserButton";
import AppSearch, { SearchTrigger } from "@/components/search/AppSearch";
import { getLocale, t } from "@/lib/i18n";
import { Me } from "@/lib/types";

const navLinkClassName =
  "border-snug aria-[current=page]:bg-foreground aria-[current=page]:text-background inline-flex items-center gap-1 rounded-sm border px-3 py-1.5 leading-none no-underline";

export default async function Header({ user }: { user: Me | undefined }) {
  const locale = await getLocale();
  const dictionary = await t(headerDictionaries);

  return (
    <header className="font-snug relative flex w-full items-center p-2 landscape:py-4">
      <Link href={`/`} className="px-3 pb-0.5 pt-1.5 no-underline">
        <span className="sr-only">{dictionary.home}</span>
        <span className="block text-2xl leading-none" aria-hidden>
          monEspace.fr
        </span>
      </Link>
      {user && (
        <nav aria-label={dictionary.main_navigation} className="px-8">
          <ul className="flex items-center gap-6">
            {user.slug && (
              <li>
                <NavLink
                  href={`/users/${user.slug}`}
                  className={navLinkClassName}
                >
                  <UserCircleIcon size={18} aria-hidden />
                  {dictionary.my_page}
                </NavLink>
              </li>
            )}
            <li>
              {user.organizations.length === 0 && (
                <NavLink
                  href="/organizations?action=create-organization"
                  className={navLinkClassName}
                >
                  <PlusCircleIcon size={18} aria-hidden />
                  {removeSpecialChars(dictionary.create_organization)}
                </NavLink>
              )}
              {user.organizations.length === 1 && (
                <NavLink
                  href={`/organizations/${user.organizations[0].slug}`}
                  className={navLinkClassName}
                >
                  <BuildingsIcon size={18} aria-hidden />
                  {dictionary.my_organization}
                </NavLink>
              )}
              {user.organizations.length > 1 && (
                <NavLink href="/organizations" className={navLinkClassName}>
                  <BuildingsIcon size={18} aria-hidden />
                  {dictionary.my_organizations}
                </NavLink>
              )}
            </li>
          </ul>
        </nav>
      )}
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <Suspense fallback={<SearchTrigger />}>
          <AppSearch />
        </Suspense>
        <UserButton locale={locale} />
      </div>
      <UnsupportedBrowser locale={locale} />
    </header>
  );
}

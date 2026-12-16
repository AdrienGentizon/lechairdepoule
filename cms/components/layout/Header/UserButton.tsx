"use client";

import {
  BuildingsIcon,
  GearSixIcon,
  PlusCircleIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import authDictionaries from "@cdp/lib/i18n/dictionaries/auth";
import pageDictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Locale } from "@cdp/lib/types";
import { buttonClassName } from "@cdp/ui/Button";
import Popover from "@cdp/ui/Popover";
import SignOutButton from "@cdp/ui/auth/SignOutButton";
import SharedUserButton from "@cdp/ui/auth/UserButton";
import cn from "@cdp/ui/cn";

import signOut from "@/actions/auth/signOut";
import useMe from "@/components/auth/useMe";
import OrganizationIcon from "@/components/organization/OrganizationIcon";

export default function UserButton({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const { me, isFetching, error } = useMe();
  const authDictionary = authDictionaries[locale];
  const pageDictionary = pageDictionaries[locale];
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const currentPage = (href: string) =>
    pathname === href ? "page" : undefined;

  return (
    <SharedUserButton
      locale={locale}
      me={me}
      isFetching={isFetching}
      error={error}
      className={className}
      renderProfile={({ className, label, children }) => (
        <Popover open={open} onOpenChange={setOpen}>
          <Popover.Trigger
            render={
              <button type="button" className={className}>
                {children}
                <span className="sr-only">{label}</span>
              </button>
            }
          />
          <Popover.Content aria-label={label}>
            <nav
              aria-label={label}
              onClick={(event) => {
                if (
                  event.target instanceof Element &&
                  event.target.closest("a")
                )
                  setOpen(false);
              }}
            >
              <ul role="list" className="flex flex-col gap-2">
                {me?.slug && (
                  <li>
                    <Link
                      className={buttonClassName({
                        variant: "secondary",
                        className: "w-full no-underline",
                      })}
                      href={`/users/${me.slug}`}
                      aria-current={currentPage(`/users/${me.slug}`)}
                    >
                      <UserCircleIcon size={18} aria-hidden />
                      Ma page
                    </Link>
                  </li>
                )}
                {me?.organizations.length === 0 && (
                  <Link
                    href="/organizations?action=create-organization"
                    aria-current={currentPage(
                      "/organizations?action=create-organization",
                    )}
                    className={buttonClassName({
                      className: "no-underline",
                    })}
                  >
                    <PlusCircleIcon size={18} aria-hidden />
                    {pageDictionary.home_organization_create}
                  </Link>
                )}
                {(me?.organizations.length ?? 0) > 0 && (
                  <li className="flex flex-col gap-1">
                    <Link
                      href="/organizations"
                      aria-current={currentPage("/organizations")}
                      className={buttonClassName({
                        variant: "secondary",
                        className: "no-underline",
                      })}
                    >
                      <BuildingsIcon size={18} aria-hidden />
                      {authDictionary.my_organizations}
                    </Link>
                    <ul
                      role="list"
                      className="flex max-w-52 flex-col gap-1 pt-6 text-sm font-medium"
                    >
                      {me?.organizations.map((organization) => {
                        const href = `/organizations/${organization.slug}`;
                        return (
                          <li key={organization.id}>
                            <Link
                              href={href}
                              aria-current={currentPage(href)}
                              className={cn(
                                "relative inline-flex w-full items-center gap-1 rounded border border-transparent bg-transparent px-2 py-0.5 no-underline hover:border-neutral-700 hover:bg-neutral-900",
                              )}
                            >
                              <OrganizationIcon
                                type={organization.type}
                                size={14}
                                className="text-neutral-200"
                                aria-hidden
                              />
                              <span className="truncate">
                                {organization.name}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                )}
                <li className="pt-6">
                  <Link
                    href="/profile/settings"
                    aria-current={currentPage("/profile/settings")}
                    className={buttonClassName({
                      className: "w-full no-underline",
                    })}
                  >
                    <GearSixIcon size={18} aria-hidden />
                    {authDictionary.my_settings}
                  </Link>
                </li>
              </ul>
            </nav>
            <SignOutButton
              className="w-full"
              locale={locale}
              signOut={signOut}
            />
          </Popover.Content>
        </Popover>
      )}
    />
  );
}

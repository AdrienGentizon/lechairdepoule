"use client";

import { GearSixIcon, SignOutIcon } from "@phosphor-icons/react";

import Link from "next/link";

import authDictionaries from "@cdp/lib/i18n/dictionaries/auth";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { buttonClassName } from "@cdp/ui/Button";
import SignOutButton from "@cdp/ui/auth/SignOutButton";

import signOut from "@/actions/auth/signOut";
import EventsList, {
  useSearchParamsMonth,
} from "@/components/event/EventsList";
import useSubscribedEvents from "@/components/event/useSubscribedEvents";
import { useLocale } from "@/components/i18n/LocaleProvider";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import EditableBiography from "@/components/profile/EditableBiography";
import EditableSocialLinks from "@/components/profile/EditableSocialLinks";
import EditableVisual from "@/components/profile/EditableVisual";
import useUserProfile from "@/components/profile/hooks/useUserProfile";
import { Profile } from "@/lib/types";

function Agenda({
  userSlug,
  className,
}: {
  userSlug: string;
  className?: string;
}) {
  const [selectedMonth, setSelectedMonth] = useSearchParamsMonth();
  const { events, isLoading } = useSubscribedEvents(userSlug, selectedMonth);

  return (
    <EventsList
      events={events}
      className={className}
      isLoading={isLoading}
      selectedMonth={selectedMonth}
      updateSelectedMonth={setSelectedMonth}
    />
  );
}

export default function UserPage({
  owner,
  visitor,
  profile,
}: {
  owner: { id: string; slug: string; pseudo: string | null };
  visitor: { id: string } | undefined;
  profile: Profile;
}) {
  const isOwner = visitor?.id === owner.id;
  const name = owner.pseudo ?? owner.slug;
  const locale = useLocale();
  const dictionary = useT(dictionaries);
  const authDictionary = useT(authDictionaries);
  const { profile: ownProfile } = useUserProfile({ enabled: isOwner });
  const profileProps = {
    profile: isOwner ? (ownProfile ?? profile) : profile,
    canEdit: isOwner,
    owner: { type: "user" as const },
  };

  return (
    <Main className="grid min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]">
      <PageHeader
        heading={name}
        navBack={{
          navAriaLabel: dictionary.nav_back(dictionary.home_h1),
          linkAriaLabel: dictionary.page_header_nav_aria_label,
          href: `/`,
        }}
      >
        <EditableSocialLinks
          {...profileProps}
          className="mr-auto h-full items-start"
        />

        {isOwner && (
          <div className="flex items-center gap-2">
            <SignOutButton
              locale={locale}
              signOut={signOut}
              icon={<SignOutIcon size={18} aria-hidden />}
            />
            <Link
              href="/profile/settings"
              className={buttonClassName({
                variant: "secondary",
                className: "no-underline",
              })}
            >
              <GearSixIcon size={18} aria-hidden />
              {authDictionary.my_settings}
            </Link>
          </div>
        )}
      </PageHeader>
      <div className="relative grid grid-cols-1 gap-6 overflow-y-auto [grid-template-areas:'bio'_'agenda'_'aside'] landscape:grid-cols-[2fr_1fr] landscape:[grid-template-areas:'bio_bio'_'agenda_aside']">
        <EditableBiography
          {...profileProps}
          isLoading={false}
          className="relative min-h-24 rounded border border-neutral-700 bg-neutral-900 p-4 [grid-area:bio]"
        />
        <section
          aria-labelledby="agenda-heading"
          className="[grid-area:agenda]"
        >
          <h2 id="agenda-heading" className="sr-only">
            {dictionary.organization_agenda}
          </h2>
          <Agenda
            userSlug={owner.slug}
            className="h-125 relative overflow-y-auto rounded border border-neutral-700 bg-neutral-900"
          />
        </section>
        <div className="landscape:h-125 grid [grid-area:aside]">
          <section
            aria-labelledby="visual-heading"
            className="relative min-h-24 rounded border border-neutral-700 bg-neutral-900 p-4"
          >
            <h2 id="visual-heading" className="sr-only">
              {dictionary.organization_visual}
            </h2>
            <EditableVisual {...profileProps} isLoading={false} alt={name} />
          </section>
        </div>
      </div>
    </Main>
  );
}

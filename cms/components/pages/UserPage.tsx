"use client";

import { GearSixIcon } from "@phosphor-icons/react";

import Link from "next/link";
import { notFound } from "next/navigation";

import authDictionaries from "@cdp/lib/i18n/dictionaries/auth";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { buttonClassName } from "@cdp/ui/Button";
import Loader from "@cdp/ui/Loader";

import useMe from "@/components/auth/useMe";
import EventsList, {
  useSearchParamsMonth,
} from "@/components/event/EventsList";
import useSubscribedEvents from "@/components/event/useSubscribedEvents";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import EditableBiography from "@/components/profile/EditableBiography";
import EditableSocialLinks from "@/components/profile/EditableSocialLinks";
import EditableVisual from "@/components/profile/EditableVisual";
import useUserProfile from "@/components/profile/hooks/useUserProfile";

function Agenda({ className }: { className?: string }) {
  const [selectedMonth, setSelectedMonth] = useSearchParamsMonth();
  const { events, isLoading } = useSubscribedEvents(selectedMonth);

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

export default function UserPage({ userSlug }: { userSlug: string }) {
  const { me, isFetching } = useMe();
  const dictionary = useT(dictionaries);
  const authDictionary = useT(authDictionaries);
  const isOwnPage = me?.slug === userSlug;
  const { profile, isLoading } = useUserProfile({ enabled: isOwnPage });

  if (isFetching)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!me || !isOwnPage) return notFound();

  const name = me.pseudo ?? userSlug;
  const profileProps = {
    profile,
    canEdit: true,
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
        <Link
          href="/profile/settings"
          className={buttonClassName({ variant: "secondary" })}
        >
          <GearSixIcon size={18} aria-hidden />
          {authDictionary.my_settings}
        </Link>
      </PageHeader>
      <div className="relative grid grid-cols-1 gap-6 overflow-y-auto [grid-template-areas:'bio'_'agenda'_'aside'] landscape:grid-cols-[2fr_1fr] landscape:[grid-template-areas:'bio_bio'_'agenda_aside']">
        <EditableBiography
          {...profileProps}
          isLoading={isLoading}
          className="relative min-h-24 rounded border border-neutral-700 bg-neutral-900 p-4 [grid-area:bio]"
        />
        <section
          aria-labelledby="agenda-heading"
          className="[grid-area:agenda]"
        >
          <h2 id="agenda-heading" className="sr-only">
            {dictionary.organization_agenda}
          </h2>
          <Agenda className="h-125 relative overflow-y-auto rounded border border-neutral-700 bg-neutral-900" />
        </section>
        <div className="landscape:h-125 grid [grid-area:aside]">
          <section
            aria-labelledby="visual-heading"
            className="relative min-h-24 rounded border border-neutral-700 bg-neutral-900 p-4"
          >
            <h2 id="visual-heading" className="sr-only">
              {dictionary.organization_visual}
            </h2>
            <EditableVisual
              {...profileProps}
              isLoading={isLoading}
              alt={name}
            />
          </section>
        </div>
      </div>
    </Main>
  );
}

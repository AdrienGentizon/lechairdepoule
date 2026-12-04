"use client";

import { PlayCircleIcon } from "@phosphor-icons/react";

import { notFound } from "next/navigation";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Loader from "@cdp/ui/Loader";

import useMe from "@/components/auth/useMe";
import EventsList, {
  useSearchParamsMonth,
} from "@/components/event/EventsList";
import UpdateOrganizationTrigger from "@/components/event/UpdateEventTrigger";
import useOrganizationEvents from "@/components/event/useOrganizationEvents";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import EditableOrganizationBiography from "@/components/organization/EditableOrganizationBiography";
import EditableOrganizationVisual from "@/components/organization/EditableOrganizationVisual";
import { Organization } from "@/lib/types";

function Agenda({
  organization,
  className,
}: {
  organization: Organization;
  className?: string;
}) {
  const [selectedMonth, setSelectedMonth] = useSearchParamsMonth();
  const { events, isLoading } = useOrganizationEvents(
    organization.id,
    selectedMonth,
  );

  return (
    <EventsList
      events={events}
      organization={organization}
      className={className}
      isLoading={isLoading}
      selectedMonth={selectedMonth}
      updateSelectedMonth={setSelectedMonth}
    />
  );
}

export default function OrganizationProfilePage({
  organizationSlug,
}: {
  organizationSlug: string;
}) {
  const { me, isFetching } = useMe();
  const dictionary = useT(dictionaries);

  const organization = me?.organizations.find(
    ({ slug }) => slug === organizationSlug,
  );

  if (isFetching)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!organization) return notFound();

  return (
    <Main className="grid min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]">
      <PageHeader
        heading={organization.name}
        subHeading={
          <p className="text-sm text-neutral-400">
            {organization.city} - {organization.zipcode}
          </p>
        }
        navBack={{
          navAriaLabel: dictionary.nav_back(dictionary.home_h1),
          linkAriaLabel: dictionary.page_header_nav_aria_label,
          href: `/`,
        }}
      >
        {organization.isOwner && (
          <UpdateOrganizationTrigger organization={organization} />
        )}
      </PageHeader>
      <div className="relative grid grid-cols-1 gap-6 overflow-y-auto [grid-template-areas:'bio'_'agenda'_'aside'] landscape:grid-cols-[2fr_1fr] landscape:[grid-template-areas:'bio_bio'_'agenda_aside']">
        <EditableOrganizationBiography
          organizationId={organization.id}
          className="relative min-h-24 rounded border border-neutral-700 bg-neutral-900 p-4 [grid-area:bio]"
        />
        <section
          aria-labelledby="agenda-heading"
          className="[grid-area:agenda]"
        >
          <h2 id="agenda-heading" className="sr-only">
            Agenda
          </h2>
          <Agenda
            organization={organization}
            className="h-125 relative overflow-y-auto rounded border border-neutral-700 bg-neutral-900"
          />
        </section>
        <div className="landscape:h-125 grid grid-rows-[auto_minmax(0,1fr)] gap-6 [grid-area:aside]">
          <section
            aria-labelledby="playlist-heading"
            className="rounded border border-neutral-700 bg-neutral-900 p-4"
          >
            <h2 id="playlist-heading" className="pb-4 font-medium uppercase">
              Playlist
            </h2>
            <ul className="min-h-18">
              <li>
                <button className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
                  <PlayCircleIcon size={24} weight="fill" aria-hidden />
                  <span className="@container overflow-hidden whitespace-nowrap text-left">
                    <span className="font-courier flex w-max motion-reduce:animate-none">
                      <span className="min-w-[100cqw] pr-8">Track #1</span>
                      <span className="min-w-[100cqw] pr-8" aria-hidden>
                        Track #1
                      </span>
                    </span>
                  </span>
                </button>
              </li>
              <li>
                <button className="animate-rainbow grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
                  <PlayCircleIcon size={24} weight="fill" aria-hidden />
                  <span className="@container overflow-hidden whitespace-nowrap text-left">
                    <span className="animate-marquee font-courier flex w-max motion-reduce:animate-none">
                      <span className="min-w-[100cqw] pr-8">Track #2</span>
                      <span className="min-w-[100cqw] pr-8" aria-hidden>
                        Track #2
                      </span>
                    </span>
                  </span>
                </button>
              </li>
              <li>
                <button className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
                  <PlayCircleIcon size={24} weight="fill" aria-hidden />
                  <span className="@container overflow-hidden whitespace-nowrap text-left">
                    <span className="font-courier flex w-max motion-reduce:animate-none">
                      <span className="min-w-[100cqw] pr-8">Track #3</span>
                      <span className="min-w-[100cqw] pr-8" aria-hidden>
                        Track #3
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            </ul>
          </section>
          <EditableOrganizationVisual
            organizationId={organization.id}
            className="relative min-h-24 rounded border border-neutral-700 bg-neutral-900 p-4"
          />
        </div>
      </div>
    </Main>
  );
}

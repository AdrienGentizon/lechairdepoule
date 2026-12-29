"use client";

import { PencilSimpleIcon } from "@phosphor-icons/react";

import Link from "next/link";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Organization } from "@cdp/lib/types";
import { buttonClassName } from "@cdp/ui/Button";
import Loader from "@cdp/ui/Loader";

import useMe from "@/components/auth/useMe";
import EventsList, {
  useSearchParamsMonth,
} from "@/components/event/EventsList";
import OrganizationEventsList from "@/components/event/OrganizationEventsList";
import useOrganizationEvents from "@/components/event/useOrganizationEvents";
import usePublicOrganizationEvents from "@/components/event/usePublicOrganizationEvents";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import EditableOrganizationPlaylist from "@/components/organization/audio/EditableOrganizationPlaylist";
import useOrganization from "@/components/organization/hooks/useOrganization";
import EditableBiography from "@/components/profile/EditableBiography";
import EditableSocialLinks from "@/components/profile/EditableSocialLinks";
import EditableVisual from "@/components/profile/EditableVisual";
import useSubscriptions from "@/components/subscription/useSubscriptions";
import FavouriteButton from "@/components/ui/FavouriteButton";
import { OrganizationWithProfile } from "@/lib/types";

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
    <OrganizationEventsList
      events={events}
      organization={organization}
      className={className}
      isLoading={isLoading}
      selectedMonth={selectedMonth}
      updateSelectedMonth={setSelectedMonth}
    />
  );
}

function PublicAgenda({
  organizationId,
  className,
}: {
  organizationId: string;
  className?: string;
}) {
  const [selectedMonth, setSelectedMonth] = useSearchParamsMonth();
  const { events, isLoading } = usePublicOrganizationEvents(
    organizationId,
    selectedMonth,
  );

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

export default function OrganizationProfilePage({
  organization,
}: {
  organization: Omit<OrganizationWithProfile, "isOwner">;
}) {
  const { me, isFetching } = useMe();
  const dictionary = useT(dictionaries);
  const { isSubscribed, toggleOrganization, isPending } = useSubscriptions();

  const membership = me?.organizations.find(({ id }) => id === organization.id);
  const { organization: organizationWithProfile, isLoading } = useOrganization(
    membership?.id,
  );

  if (isFetching)
    return (
      <Main>
        <Loader />
      </Main>
    );

  const isOwner = membership?.isOwner ?? false;

  const profileProps = {
    profile: organizationWithProfile?.profile ?? organization.profile,
    canEdit: isOwner,
    owner: {
      type: "organization" as const,
      organizationId: organization.id,
    },
  };

  return (
    <Main className="grid min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]">
      <PageHeader
        heading={
          <span className="inline-flex items-center gap-3">
            <span>{organization.name}</span>
            {me && (
              <FavouriteButton
                checked={isSubscribed(organization.id)}
                disabled={isPending}
                onChange={() => toggleOrganization(organization.id)}
              />
            )}
          </span>
        }
        subHeading={
          <p className="text-sm text-neutral-400">
            {organization.location?.city} - {organization.location?.zipcode}
          </p>
        }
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
          <Link
            href={`/organizations/${organization.slug}/edit`}
            className={buttonClassName({ variant: "secondary" })}
          >
            <PencilSimpleIcon size={18} aria-hidden />
            {dictionary.organization_edit}
          </Link>
        )}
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
          {membership ? (
            <Agenda
              organization={membership}
              className="h-125 relative overflow-y-auto rounded border border-neutral-700 bg-neutral-900"
            />
          ) : (
            <PublicAgenda
              organizationId={organization.id}
              className="h-125 relative overflow-y-auto rounded border border-neutral-700 bg-neutral-900"
            />
          )}
        </section>
        <div className="landscape:h-125 grid grid-rows-[auto_minmax(0,1fr)] gap-6 [grid-area:aside]">
          <section
            aria-labelledby="playlist-heading"
            className="relative rounded border border-neutral-700 bg-neutral-900 p-4"
          >
            <h2 id="playlist-heading" className="pb-4 font-medium uppercase">
              {dictionary.organization_playlist}
            </h2>
            <EditableOrganizationPlaylist
              organizationId={organization.id}
              canEdit={isOwner}
            />
          </section>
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
              alt={organization.name}
            />
          </section>
        </div>
      </div>
    </Main>
  );
}

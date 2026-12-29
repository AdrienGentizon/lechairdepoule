"use client";

import { CircleNotchIcon, EyeClosedIcon, EyeIcon } from "@phosphor-icons/react";

import { notFound } from "next/navigation";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Organization } from "@cdp/lib/types";
import Loader from "@cdp/ui/Loader";
import Toggle from "@cdp/ui/Toggle";

import useMe from "@/components/auth/useMe";
import EventForm from "@/components/event/EventForm";
import EventTicketsSummary from "@/components/event/EventTicketsSummary";
import useOrganizationEvent from "@/components/event/useOrganizationEvent";
import useUpdateEvent from "@/components/event/useUpdateEvent";
import useUpdateEventSoldOut from "@/components/event/useUpdateEventSoldOut";
import useUpdateEventStatus from "@/components/event/useUpdateEventStatus";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import { featureFlags } from "@/lib/featureFlags";

const TOS_HREF = "https://www.lechairdepoule.fr/legal";

function EventPage({
  organization,
  eventId,
}: {
  organization: Organization;
  eventId: string;
}) {
  const dictionary = useT(dictionaries);
  const {
    event,
    isLoading,
    error: errorEvent,
  } = useOrganizationEvent(organization.id, eventId);
  const { updateEvent, isPending, error } = useUpdateEvent(
    organization.id,
    eventId,
    {
      onSuccess: () => window.alert(dictionary.event_updated),
      onError: (updateError) => window.alert(updateError.message),
    },
  );
  const { updateEventStatus, isPending: isStatusPending } =
    useUpdateEventStatus(organization.id);
  const { updateEventSoldOut, isPending: isSoldOutPending } =
    useUpdateEventSoldOut(organization.id, eventId, {
      onError: (soldOutError) => window.alert(soldOutError.message),
    });

  if (errorEvent) return notFound();

  if (isLoading)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!event) return notFound();

  return (
    <Main className="grid min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]">
      <PageHeader
        heading={event.title}
        className="justify-between"
        navBack={{
          href: `/organizations/${organization.slug}`,
          navAriaLabel: dictionary.nav_back(organization.name),
          linkAriaLabel: dictionary.page_header_nav_aria_label,
        }}
      >
        <Toggle
          checked={!event.deletedAt}
          labelPosition="right"
          disabled={isStatusPending}
          onClick={() =>
            updateEventStatus({
              eventId: event.id,
              status: event.deletedAt ? "PUBLISHED" : "UNPUBLISHED",
            })
          }
        >
          {isStatusPending ? (
            <CircleNotchIcon
              size={18}
              aria-hidden
              className="motion-safe:animate-spin"
            />
          ) : event.deletedAt ? (
            <EyeClosedIcon size={18} aria-hidden />
          ) : (
            <EyeIcon size={18} aria-hidden />
          )}
          {dictionary.event_published}
        </Toggle>
      </PageHeader>
      <div className="relative mx-auto w-full max-w-3xl overflow-y-auto">
        {featureFlags.ticketing && event.availableTickets != null && (
          <EventTicketsSummary
            sold={event.soldTickets ?? 0}
            total={event.availableTickets + (event.soldTickets ?? 0)}
            isPending={isSoldOutPending}
            onSoldOut={() => updateEventSoldOut()}
          />
        )}
        <EventForm
          key={event.updatedAt}
          eventType={event.type}
          defaultValue={event}
          ticketing={
            featureFlags.ticketing && organization.type === "VENUE"
              ? {
                  organizationId: organization.id,
                  capacity: organization.capacity,
                }
              : undefined
          }
          tosHref={TOS_HREF}
          isPending={isPending}
          error={error}
          onSubmit={({ type: _, ...inputs }, cover) => {
            updateEvent({ inputs, cover });
          }}
        />
      </div>
    </Main>
  );
}

export default function Fetcher({
  organizationSlug,
  eventId,
}: {
  organizationSlug: string;
  eventId: string;
}) {
  const { me, isLoading } = useMe();

  if (isLoading)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!me) return null;

  const organization = me.organizations.find(
    ({ slug }) => slug === organizationSlug,
  );

  if (!organization) return notFound();

  return <EventPage organization={organization} eventId={eventId} />;
}

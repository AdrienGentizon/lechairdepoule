"use client";

import { notFound } from "next/navigation";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Toggle from "@cdp/ui/Toggle";

import useMe from "@/components/auth/useMe";
import EventForm from "@/components/event/EventForm";
import useOrganizationEvent from "@/components/event/useOrganizationEvent";
import useUpdateEvent from "@/components/event/useUpdateEvent";
import useUpdateEventStatus from "@/components/event/useUpdateEventStatus";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import { Organization } from "@/lib/types";

const TOS_HREF = "https://www.lechairdepoule.fr/legal";

function EventPage({
  organization,
  eventId,
}: {
  organization: Organization;
  eventId: string;
}) {
  const dictionary = useT(dictionaries);
  const { event, error: errorEvent } = useOrganizationEvent(
    organization.id,
    eventId,
  );
  const { updateEvent, isPending, error } = useUpdateEvent(
    organization.id,
    eventId,
  );
  const { updateEventStatus, isPending: isStatusPending } =
    useUpdateEventStatus(organization.id);

  if (errorEvent) return notFound();

  if (!event) return null;

  return (
    <Main className="grid min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]">
      <PageHeader
        heading={event.title}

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
          {dictionary.event_published}
        </Toggle>
      </PageHeader>
      <div className="relative mx-auto w-full max-w-3xl overflow-y-auto">
        <EventForm
          key={event.updatedAt}
          eventType={event.type}
          defaultValue={event}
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
  const { me } = useMe();

  if (!me) return null;

  const organization = me.organizations.find(
    ({ slug }) => slug === organizationSlug,
  );

  if (!organization) return notFound();

  return <EventPage organization={organization} eventId={eventId} />;
}

"use client";

import { useState } from "react";

import { notFound, useRouter } from "next/navigation";
import { useQueryState } from "nuqs";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Event, Organization } from "@cdp/lib/types";
import { SelectField } from "@cdp/ui/Form";
import Loader from "@cdp/ui/Loader";

import useMe from "@/components/auth/useMe";
import EventForm from "@/components/event/EventForm";
import SelectEventType from "@/components/event/SelectEventType";
import useCreateEvent from "@/components/event/useCreateEvent";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import { featureFlags } from "@/lib/featureFlags";

const TOS_HREF = "https://www.lechairdepoule.fr/legal";

function CreateEventForm({
  organization,
  eventType,
}: {
  organization: Organization;
  eventType: Event["type"];
}) {
  const router = useRouter();
  const { createEvent, isPending, error } = useCreateEvent(organization.id);

  return (
    <EventForm
      eventType={eventType}
      defaultLocation={
        organization.type === "VENUE" ? organization.location : null
      }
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
      onSubmit={(inputs, cover) => {
        createEvent(
          { inputs, cover },
          {
            onSuccess: () => router.push(`/organizations/${organization.slug}`),
          },
        );
      }}
    />
  );
}

export default function CreateEventPage() {
  const dictionary = useT(dictionaries);
  const { me, isLoading } = useMe();
  const [orgId, setOrgId] = useQueryState("orgId");
  const [eventType, setEventType] = useState<Event["type"] | null>(null);

  if (isLoading)
    return (
      <Main>
        <Loader />
      </Main>
    );

  if (!me) return notFound();

  const ownedOrganizations = me.organizations.filter(({ isOwner }) => isOwner);
  const organization =
    ownedOrganizations.find(({ id }) => id === orgId) ??
    (ownedOrganizations.length === 1 ? ownedOrganizations[0] : undefined);

  return (
    <Main className="grid min-h-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)]">
      <PageHeader
        heading={
          eventType
            ? dictionary.event_create_type_titles[eventType]
            : dictionary.event_create
        }
        navBack={{
          href: organization
            ? `/organizations/${organization.slug}`
            : "/organizations",
          navAriaLabel: dictionary.nav_back(
            organization?.name ?? dictionary.organizations_h1,
          ),
          linkAriaLabel: dictionary.page_header_nav_aria_label,
        }}
      />
      <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-4 overflow-y-auto">
        <div className="flex flex-col gap-2 p-1">
          <SelectField
            id="organization"
            label={dictionary.organization}
            required
            value={organization?.id ?? ""}
            onChange={(e) => setOrgId(e.target.value)}
          >
            <option value="" disabled>
              {dictionary.organization_select}
            </option>
            {ownedOrganizations.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
        </div>
        {organization && (
          <>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {eventType
                ? dictionary.event_create_step_inputs
                : dictionary.event_create_step_type}
            </p>
            {eventType ? (
              <CreateEventForm
                key={organization.id}
                organization={organization}
                eventType={eventType}
              />
            ) : (
              <SelectEventType onSelect={setEventType} />
            )}
          </>
        )}
      </div>
    </Main>
  );
}

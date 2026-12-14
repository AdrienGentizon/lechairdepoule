import { ArrowRightIcon } from "@phosphor-icons/react";

import Link from "next/link";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import EventSummary from "@cdp/ui/EventSummary";
import Loader from "@cdp/ui/Loader";

import useUpcomingEvents from "@/components/event/useUpcomingEvents";
import useT from "@/components/i18n/useT";

export default function OrganizationUpcomingEvents({
  organizationId,
  organizationSlug,
  from,
  to,
}: {
  organizationId: string;
  organizationSlug: string;
  from: string;
  to: string;
}) {
  const dictionary = useT(dictionaries);
  const { events, isLoading, error } = useUpcomingEvents({
    organizationId,
    from,
    to,
  });

  return (
    <div className="relative flex flex-col gap-2 py-2">
      {isLoading && <Loader />}
      {error && <p role="alert">{error.message}</p>}
      {!isLoading && !error && events.length === 0 && (
        <p className="font-courier py-1 text-center text-sm text-neutral-300">
          {dictionary.home_organization_upcoming_empty}
        </p>
      )}
      <ul role="list" className="flex flex-col gap-2">
        {events.map((event) => (
          <EventSummary
            key={event.id}
            as="li"
            startDate={event.startDate}
            startTime={event.startTime}
            price={null}
            title={event.title}
            description={event.shortDescription ?? event.venue}
          />
        ))}
      </ul>
      <Link
        href={`/organizations/${organizationSlug}`}
        className="ml-auto inline-flex items-center gap-0.5 pr-1 text-xs"
      >
        {dictionary.home_organization_see_more}
        <ArrowRightIcon
          size={14}
          className="animate-bounce-right"
          aria-hidden
        />
      </Link>
    </div>
  );
}

import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import Link from "next/link";

import { getReferenceDates } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import EventSummary from "@cdp/ui/EventSummary";

import EventsMap from "@/components/event/EventsMap";
import Main from "@/components/layout/Main";
import getCachedEventsByPeriod from "@/lib/event/getCachedEventsByPeriod";
import { t } from "@/lib/i18n";

const PARIS: [number, number] = [2.3522, 48.8566];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ organization?: string }>;
}) {
  const dictionary = await t(dictionaries);
  const { organization: selectedOrganizationId } = await searchParams;
  const { weekMonday, weekSunday } = getReferenceDates();

  const events = await getCachedEventsByPeriod({
    from: weekMonday.toISOString().slice(0, 10),
    to: weekSunday.toISOString().slice(0, 10),
  });

  const organizations = events
    .flatMap(({ organizationId, organizationName, coordinates }) =>
      coordinates
        ? [{ id: organizationId, name: organizationName, coordinates }]
        : [],
    )
    .filter(
      (organization, index, all) =>
        all.findIndex(({ id }) => id === organization.id) === index,
    );

  return (
    <Main className="grid grid-cols-[2fr_1fr] grid-rows-1 overflow-y-auto">
      <h1 className="sr-only">{dictionary.home_h1}</h1>
      <EventsMap
        className="h-full min-h-96 w-full overflow-hidden rounded"
        center={PARIS}
        zoom={11}
        organizations={organizations}
      />
      <section
        aria-labelledby="home-events-heading"
        className="relative flex flex-col gap-6 overflow-y-auto"
      >
        <h2 id="home-events-heading" className="sr-only">
          {dictionary.home_events_heading}
        </h2>
        {selectedOrganizationId && (
          <Link href="/" className="text-sm underline">
            {dictionary.home_events_show_all}
          </Link>
        )}
        {organizations
          .filter(
            ({ id }) =>
              !selectedOrganizationId || id === selectedOrganizationId,
          )
          .map((organization) => {
            const isSelected = organization.id === selectedOrganizationId;
            return (
              <div key={organization.id}>
                <h3 className="font-light uppercase">
                  <Link
                    href={
                      isSelected ? "/" : `/?organization=${organization.id}`
                    }
                    className="inline-flex items-center gap-1 no-underline"
                    aria-current={isSelected ? "true" : undefined}
                  >
                    {organization.name}
                    <ArrowRightIcon
                      size={18}
                      aria-hidden
                      className="motion-safe:animate-bounce-right"
                    />
                  </Link>
                </h3>
                <ul
                  role="list"
                  className="relative flex flex-col overflow-y-auto"
                >
                  {events
                    .filter(
                      ({ organizationId }) =>
                        organizationId === organization.id,
                    )
                    .map((event) => (
                      <EventSummary
                        key={event.id}
                        as="li"
                        className="border-foreground relative isolate border-b py-2 pr-4 first:border-t"
                        startDate={event.startDate}
                        startTime={event.startTime}
                        price={null}
                        title={event.title}
                        description={event.venue}
                      />
                    ))}
                </ul>
              </div>
            );
          })}
      </section>
    </Main>
  );
}

import {
  CircleNotchIcon,
  EyeClosedIcon,
  EyeIcon,
  PencilSimpleIcon,
  PlusCircleIcon,
  PlusIcon,
} from "@phosphor-icons/react";

import Image from "next/image";
import Link from "next/link";
import { createParser, useQueryState } from "nuqs";

import {
  LOCALE,
  fromMonthParam,
  getCurrentMonth,
  getEventTime,
  toMonthParam,
} from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Event } from "@cdp/lib/types";
import Badge from "@cdp/ui/Badge";
import Button from "@cdp/ui/Button";
import Details from "@cdp/ui/Details";
import DetailsScrollIntoViewOnOpen from "@cdp/ui/DetailsScrollIntoViewOnOpen";
import EventSummary from "@cdp/ui/EventSummary";
import Loader from "@cdp/ui/Loader";
import cn from "@cdp/ui/cn";

import CreateEventTrigger from "@/components/event/CreateEventTrigger";
import EventsCalendarNav from "@/components/event/EventsCalendarNav";
import useUpdateEventStatus from "@/components/event/useUpdateEventStatus";
import useT from "@/components/i18n/useT";
import { Organization } from "@/lib/types";

export function useSearchParamsMonth() {
  return useQueryState(
    "month",
    createParser({
      parse: fromMonthParam,
      serialize: toMonthParam,
    }).withDefault(getCurrentMonth(new Date())),
  );
}

function EmptyEventsMessageAndCTA({
  organization,
  defaultMonth,
}: {
  organization: Organization;
  defaultMonth?: Date;
}) {
  const dictionary = useT(dictionaries);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
      <h2 className="font-courier text-sm">
        {dictionary.events_empty_heading}
      </h2>
      {organization.isOwner && (
        <CreateEventTrigger
          organization={organization}
          defaultMonth={defaultMonth}
          render={<Button />}
        >
          <PlusCircleIcon size={18} aria-hidden />
          {dictionary.event_create}
        </CreateEventTrigger>
      )}
    </div>
  );
}

export default function EventsList({
  organization,
  events,
  className,
  isLoading,
  selectedMonth,
  updateSelectedMonth,
}: {
  organization: Organization;
  events: Event[];
  className?: string;
  isLoading: boolean;
  selectedMonth: Date;
  updateSelectedMonth: (
    month: Date | null | ((previous: Date) => Date),
  ) => void;
}) {
  const dictionary = useT(dictionaries);

  const {
    updateEventStatus,
    isPending: isStatusPending,
    isMutating,
  } = useUpdateEventStatus(organization.id);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {isLoading && <Loader />}
      <div className="flex items-center justify-between gap-4 px-2 pt-3">
        <EventsCalendarNav
          selectedMonth={selectedMonth}
          updateSelectedMonth={updateSelectedMonth}
        />
        {organization.isOwner && (
          <CreateEventTrigger
            organization={organization}
            defaultMonth={selectedMonth}
            render={<Button variant="secondary" size="icon" />}
            title={dictionary.event_create}
          >
            <PlusIcon size={18} weight="bold" aria-hidden />
            <span className="sr-only">{dictionary.event_create}</span>
          </CreateEventTrigger>
        )}
      </div>

      {!isLoading && events.length === 0 && (
        <EmptyEventsMessageAndCTA
          organization={organization}
          defaultMonth={selectedMonth}
        />
      )}
      <ul role="list" className="flex flex-col overflow-y-auto pb-4">
        {events.map((event) => {
          return (
            <li
              key={event.id}
              className="border-foreground relative isolate border-b py-2 first:border-t"
            >
              <Details id={event.id} name="events">
                <Details.Summary className="grid grid-cols-[5rem_1fr_auto] items-center gap-2 pr-4">
                  <EventSummary
                    startDate={event.startDate}
                    startTime={event.startTime}
                    price={event.price}
                    title={event.title}
                    description={event.venue}
                    aria={{
                      title: [
                        event.title,
                        event.venue,
                        new Date(event.startDate).toLocaleDateString(LOCALE, {
                          timeZone: "UTC",
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                        }),
                        event.startTime && getEventTime(event.startTime),
                        event.price,
                      ]
                        .filter(Boolean)
                        .join(", "),
                    }}
                  />
                  <div className="flex flex-col items-end gap-6">
                    <Badge variant={event.deletedAt ? "warning" : "success"}>
                      {event.deletedAt
                        ? dictionary.event_archived
                        : dictionary.event_published}
                    </Badge>
                    <div className="inline-flex items-center gap-2">
                      <button
                        className="text-neutral-300 transition-colors hover:text-purple-400"
                        type="button"
                        title={
                          event.deletedAt
                            ? dictionary.event_publish(event.title)
                            : dictionary.event_archive(event.title)
                        }
                        aria-pressed={!event.deletedAt}
                        disabled={isStatusPending}
                        onClick={() =>
                          updateEventStatus({
                            eventId: event.id,
                            status: event.deletedAt
                              ? "PUBLISHED"
                              : "UNPUBLISHED",
                          })
                        }
                      >
                        {isMutating(event.id) ? (
                          <CircleNotchIcon
                            size={20}
                            aria-hidden
                            className="motion-safe:animate-spin"
                          />
                        ) : event.deletedAt ? (
                          <EyeClosedIcon size={20} aria-hidden />
                        ) : (
                          <EyeIcon size={20} aria-hidden />
                        )}
                        <span className="sr-only">
                          {dictionary.event_published_aria(event.title)}
                        </span>
                      </button>
                      <Link
                        href={`/organizations/${organization.slug}/events/${event.id}`}
                        className="text-neutral-300 hover:text-purple-400"
                        title={dictionary.event_edit(event.title)}
                      >
                        <PencilSimpleIcon size={22} aria-hidden />
                        <span className="sr-only">
                          {dictionary.event_edit(event.title)}
                        </span>
                      </Link>
                    </div>
                  </div>
                </Details.Summary>
                <Details.Content>
                  {event.imageUrl && event.imageWidth && event.imageHeight && (
                    <Image
                      src={event.imageUrl}
                      width={event.imageWidth}
                      height={event.imageHeight}
                      alt=""
                      aria-hidden
                      className="mx-auto h-auto w-full object-cover"
                    />
                  )}
                  {event.description && (
                    <div className="font-courier whitespace-pre-wrap font-light leading-tight">
                      {event.description}
                    </div>
                  )}
                </Details.Content>
              </Details>
            </li>
          );
        })}
        <DetailsScrollIntoViewOnOpen name="events" />
      </ul>
    </div>
  );
}

import { ReactNode } from "react";

import Image from "next/image";
import { createParser, useQueryState } from "nuqs";

import { fromMonthParam, getCurrentMonth, toMonthParam } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Event } from "@cdp/lib/types";
import Details from "@cdp/ui/Details";
import DetailsScrollIntoViewOnOpen from "@cdp/ui/DetailsScrollIntoViewOnOpen";
import EventSummary from "@cdp/ui/EventSummary";
import Loader from "@cdp/ui/Loader";
import cn from "@cdp/ui/cn";

import EventsCalendarNav from "@/components/event/EventsCalendarNav";
import useT from "@/components/i18n/useT";

export function useSearchParamsMonth() {
  return useQueryState(
    "month",
    createParser({
      parse: fromMonthParam,
      serialize: toMonthParam,
    }).withDefault(getCurrentMonth(new Date())),
  );
}

export default function EventsList({
  events,
  className,
  isLoading,
  selectedMonth,
  updateSelectedMonth,
  createAction,
  emptyAction,
  renderActions,
}: {
  events: Event[];
  className?: string;
  isLoading: boolean;
  selectedMonth: Date;
  updateSelectedMonth: (
    month: Date | null | ((previous: Date) => Date),
  ) => void;
  createAction?: ReactNode;
  emptyAction?: ReactNode;
  renderActions?: (event: Event) => ReactNode;
}) {
  const dictionary = useT(dictionaries);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {isLoading && <Loader />}
      <div className="flex items-center justify-between gap-4 px-2 pt-3">
        <EventsCalendarNav
          selectedMonth={selectedMonth}
          updateSelectedMonth={updateSelectedMonth}
        />
        {createAction}
      </div>

      {!isLoading && events.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
          <h2 className="font-courier text-sm">
            {dictionary.events_empty_heading}
          </h2>
          {emptyAction}
        </div>
      )}
      <ul role="list" className="flex flex-col overflow-y-auto pb-4">
        {events.map((event) => (
          <li
            key={event.id}
            className="border-foreground relative isolate border-b py-2 first:border-t"
          >
            <Details id={event.id} name="events">
              <EventSummary
                className="grid-cols-[5rem_1fr_auto] items-center pr-4"
                startDate={event.startDate}
                startTime={event.startTime}
                price={event.price}
                title={event.title}
                description={event.shortDescription ?? event.venue}
              >
                {renderActions?.(event)}
              </EventSummary>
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
        ))}
        <DetailsScrollIntoViewOnOpen name="events" />
      </ul>
    </div>
  );
}

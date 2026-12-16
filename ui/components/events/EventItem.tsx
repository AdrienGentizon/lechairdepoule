import type { ReactNode } from "react";

import Image from "next/image";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import type { Event, Locale } from "@cdp/lib/types";

import cn from "../../lib/cn";
import Details from "../Details";
import TextParser from "../TextParser";
import EventSummary from "./EventSummary";
import EventUrl from "./EventUrl";
import ImportToCalendarButton from "./ImportToCalendarButton";

export default function EventItem({
  event,
  baseUrl,
  locale,
  badge,
  actions,
}: {
  event: Omit<Event, "visibility" | "deletedAt">;
  baseUrl: string;
  locale: Locale;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  const dictionary = dictionaries[locale];

  return (
    <li className="border-foreground relative isolate border-b py-2 first:border-t">
      <Details id={event.id} name="events">
        <EventSummary
          className={cn(
            "pr-4",
            actions && "grid-cols-[5rem_1fr_auto] items-center",
          )}
          event={event}
          badge={badge}
          actions={actions}
        />
        <Details.Content>
          <ImportToCalendarButton
            baseUrl={baseUrl}
            label={dictionary.event_add_to_calendar}
            ics={{
              title: event.title,
              startDate: event.startDate,
              startTime: event.startTime,
              endDate: event.endDate,
              endTime: event.endTime,
              timezone: event.timezone,
            }}
          />
          {event.imageUrl && event.imageWidth && event.imageHeight && (
            <Image
              src={event.imageUrl}
              width={event.imageWidth}
              height={event.imageHeight}
              alt=""
              aria-hidden
              className="mx-auto h-auto w-full"
              sizes="(max-width: 640px) 100dvw, 600px"
            />
          )}
          {event.description && (
            <TextParser
              text={event.description}
              className="font-courier font-light leading-tight"
            />
          )}
          <EventUrl event={event} label={dictionary.event_read_more} />
        </Details.Content>
      </Details>
    </li>
  );
}

import type { ReactNode } from "react";

import Details from "@cdp/ui/Details";
import EventSummary from "@cdp/ui/EventSummary";

import PeinePerdue from "@/components/png/PeinePerdue";
import { PP_ORGANIZATION_ID } from "@/lib/const";
import { Event } from "@/lib/types";

import EventUrl from "../ConversationsList/EventUrl";
import ImportToCalendarButton from "./ImportToCalendarButton";

export default function EventItem({
  image,
  details,
  event,
}: {
  image: ReactNode;
  details: ReactNode;
  event: Event;
}) {
  return (
    <li className="border-foreground relative isolate border-b py-2 first:border-t">
      <Details id={event.id} name="events">
        <EventSummary
          className="pr-4"
          event={event}
          badge={
            event.organizationId === PP_ORGANIZATION_ID && (
              <PeinePerdue
                aria-hidden
                className="absolute right-4 top-1/2 z-10 size-16 origin-center -translate-y-1/2 rotate-12"
              />
            )
          }
        />
        <Details.Content>
          <ImportToCalendarButton
            ics={{
              title: event.title,
              startDate: event.startDate,
              startTime: event.startTime,
              endDate: event.endDate,
              endTime: event.endTime,
              timezone: event.timezone,
            }}
          />
          {image}
          {details && (
            <div className="font-courier whitespace-pre-wrap font-light leading-tight">
              {details}
            </div>
          )}
          <EventUrl event={event} />
        </Details.Content>
      </Details>
    </li>
  );
}

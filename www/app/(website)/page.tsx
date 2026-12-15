import { Suspense } from "react";
import Markdown from "react-markdown";

import type { Metadata } from "next";
import Image from "next/image";

import { LOCALE } from "@cdp/lib/date";

import EventItem from "@/components/EventsList/EventItem";
import EventsList from "@/components/EventsList/EventsList";
import { PP_ORGANIZATION_ID } from "@/lib/const";
import getCachedHomeEvents from "@/lib/events/getCachedHomeEvents";

export const revalidate = 86400; // 24 * 60 * 60;

export const metadata: Metadata = {
  description:
    "Concerts, soirées et animations à venir au Chair de poule et au Peine Perdue.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const events = await getCachedHomeEvents();
  return (
    <Suspense>
      <h1 className="sr-only">Agenda des animations</h1>
      <EventsList
        emptyMessage={{
          heading: "Rien de prévu en ce moment...",
          body: "Les prochaines animations seront annoncées bientôt.",
        }}
      >
        {events.map((event) => {
          return (
            <EventItem
              key={event.id}
              variant={
                event.organizationId === PP_ORGANIZATION_ID ? "PP" : "CDP"
              }
              summary={{
                title: event.title,
                description: event.shortDescription,
              }}
              event={event}
              image={
                event.coverUrl &&
                event.coverWidth &&
                event.coverHeight && (
                  <Image
                    className="mx-auto h-min rounded"
                    alt=""
                    src={event.coverUrl}
                    width={event.coverWidth}
                    height={event.coverHeight}
                    sizes="(max-width: 640px) 100dvw, 600px"
                  />
                )
              }
              details={
                event.description && <Markdown>{event.description}</Markdown>
              }
              aria={{
                title: [
                  event.title,
                  new Date(event.startDate).toLocaleDateString(LOCALE, {
                    timeZone: "UTC",
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  }),
                  event.soldOutAt && "complet",
                ]
                  .filter(Boolean)
                  .join(", "),
              }}
            />
          );
        })}
      </EventsList>
    </Suspense>
  );
}

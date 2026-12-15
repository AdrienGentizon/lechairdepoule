import type { Metadata } from "next";
import Image from "next/image";

import CreateEventButton from "@/components/CreateEventButton/CreateEventButton";
import EventItem from "@/components/EventsList/EventItem";
import EventsList from "@/components/EventsList/EventsList";
import TextParser from "@/components/TextParser";
import getCachedAgendaEvents from "@/lib/events/getCachedAgendaEvents";

export const metadata: Metadata = {
  title: "Agenda",
  description:
    "L'agenda des événements proposés par les habitués du Chair de poule.",
  alternates: { canonical: "/agenda" },
};

export default async function AgendaPage() {
  const events = await getCachedAgendaEvents();

  return (
    <>
      <h1 className="sr-only">Agenda hors les murs</h1>
      <EventsList
        emptyMessage={{
          heading: "Programme à venir",
          body: "Les prochaines animations seront annoncées bientôt.",
        }}
      >
        {events.map((event) => {
          return (
            <EventItem
              key={event.id}
              event={event}
              image={
                event.coverUrl &&
                event.coverWidth &&
                event.coverHeight && (
                  <Image
                    src={event.coverUrl}
                    width={event.coverWidth}
                    height={event.coverHeight}
                    alt=""
                    aria-hidden
                    className="mx-auto w-full object-cover"
                    sizes="(max-width: 640px) 100dvw, 600px"
                  />
                )
              }
              details={
                event.description && <TextParser text={event.description} />
              }
            />
          );
        })}
      </EventsList>
      <div className="flex flex-col border-b border-t border-white">
        <CreateEventButton />
      </div>
    </>
  );
}

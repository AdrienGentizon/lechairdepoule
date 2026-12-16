import type { Metadata } from "next";

import CreateEventButton from "@/components/CreateEventButton/CreateEventButton";
import EventItem from "@/components/EventsList/EventItem";
import EventsList from "@/components/EventsList/EventsList";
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
        {events.map((event) => (
          <EventItem key={event.id} event={event} />
        ))}
      </EventsList>
      <div className="flex flex-col border-b border-t border-white">
        <CreateEventButton />
      </div>
    </>
  );
}

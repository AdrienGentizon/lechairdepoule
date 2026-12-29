import { SimpleEvent } from "@cdp/lib/types";
import EventSummary from "@cdp/ui/events/EventSummary";

export default function OrganizationDayEvents({
  events,
}: {
  events: SimpleEvent[];
}) {
  return (
    <ul role="list" className="flex flex-col divide-y divide-neutral-700 py-2">
      {events.map((event) => (
        <li key={event.id} className="py-2">
          <EventSummary as="div" event={event} />
        </li>
      ))}
    </ul>
  );
}

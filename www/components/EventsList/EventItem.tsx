import SharedEventItem from "@cdp/ui/events/EventItem";

import PeinePerdue from "@/components/png/PeinePerdue";
import { PP_ORGANIZATION_ID } from "@/lib/const";
import { Event } from "@/lib/types";

export default function EventItem({ event }: { event: Event }) {
  return (
    <SharedEventItem
      event={event}
      baseUrl={process.env.NEXT_PUBLIC_CMS_URL ?? ""}
      locale="fr"
      badge={
        event.organizationId === PP_ORGANIZATION_ID && (
          <PeinePerdue
            aria-hidden
            className="absolute right-4 top-1/2 z-10 size-16 origin-center -translate-y-1/2 rotate-12"
          />
        )
      }
    />
  );
}

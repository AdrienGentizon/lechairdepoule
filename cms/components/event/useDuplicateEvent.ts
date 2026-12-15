import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { toMonthParam } from "@cdp/lib/date";
import { Event } from "@cdp/lib/types";

import updateEventsCache from "@/components/event/updateEventsCache";
import { EventDuplicateInput } from "@/lib/validation";

export default function useDuplicateEvent(
  organizationId: string,
  eventId: string,
  options?: {
    onSuccess?: (event: Event) => void;
  },
) {
  const queryClient = useQueryClient();

  const {
    mutate: duplicateEvent,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: EventDuplicateInput) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events/${eventId}/duplicate`,
        { method: "POST", body: JSON.stringify(inputs) },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Event>;
    },
    onSuccess: (event) => {
      updateEventsCache(queryClient, organizationId, (events, month) =>
        toMonthParam(new Date(event.startDate)) === month
          ? [event, ...events].toSorted((a, b) =>
              `${a.startDate}T${a.startTime ?? ""}`.localeCompare(
                `${b.startDate}T${b.startTime ?? ""}`,
              ),
            )
          : events,
      );
      queryClient.setQueryData<Event>(
        ["organizations", organizationId, "events", event.id],
        event,
      );
      options?.onSuccess?.(event);
    },
  });

  return {
    duplicateEvent,
    error,
    isPending,
    reset,
  };
}

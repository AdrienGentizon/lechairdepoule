import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { toMonthParam } from "@cdp/lib/date";
import { Event } from "@cdp/lib/types";

export default function useSubscribedEvents(month: Date) {
  const monthParam = toMonthParam(month);

  const {
    data: events = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["me", "subscriptions", "events", monthParam],
    queryFn: async () => {
      const response = await fetch(`/api/me/events?month=${monthParam}`, {
        method: "GET",
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Event[]>;
    },
  });

  return { events, isLoading, error };
}

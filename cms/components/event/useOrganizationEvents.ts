import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { getCurrentMonth, toMonthParam } from "@cdp/lib/date";
import { Event } from "@cdp/lib/types";

export default function useOrganizationEvents(
  organizationId: string,
  month: Date = getCurrentMonth(new Date()),
) {
  const monthParam = toMonthParam(month);

  const {
    data: events = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["organizations", organizationId, "events", monthParam],
    queryFn: async () => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events?month=${monthParam}`,
        { method: "GET" },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Event[]>;
    },
  });

  return {
    events,
    isLoading,
    error,
  };
}

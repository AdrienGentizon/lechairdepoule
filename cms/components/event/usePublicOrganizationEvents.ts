import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { toMonthParam } from "@cdp/lib/date";
import { Event } from "@cdp/lib/types";

export default function usePublicOrganizationEvents(
  organizationId: string,
  month: Date,
) {
  const monthParam = toMonthParam(month);

  const {
    data: events = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["organizations", organizationId, "events", "public", monthParam],
    queryFn: async () => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events/public?month=${monthParam}`,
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

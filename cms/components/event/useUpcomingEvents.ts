import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { SimpleEvent } from "@cdp/lib/types";

export default function useUpcomingEvents({
  organizationId,
  from,
  to,
}: {
  organizationId: string;
  from: string;
  to: string;
}) {
  const {
    data: events = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["organizations", organizationId, "upcomingEvents", from, to],
    queryFn: async () => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events/upcoming?from=${from}&to=${to}`,
        { method: "GET" },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<SimpleEvent[]>;
    },
  });

  return {
    events,
    isLoading,
    error,
  };
}

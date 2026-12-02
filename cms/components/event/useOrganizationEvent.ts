import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { Event } from "@cdp/lib/types";

export default function useOrganizationEvent(
  organizationId: string,
  eventId: string,
) {
  const {
    data: event,
    isFetching,
    error,
  } = useQuery({
    queryKey: ["organizations", organizationId, "events", eventId],
    queryFn: async () => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events/${eventId}`,
        { method: "GET" },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Event>;
    },
  });

  return {
    event,
    isFetching,
    error,
  };
}

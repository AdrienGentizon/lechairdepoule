import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { HomeCalendarSearchResult } from "@cdp/lib/types";

export const MIN_QUERY_LENGTH = 3;

export default function useHomeCalendarSearch({
  q,
  from,
  to,
}: {
  q: string;
  from: string;
  to: string;
}) {
  const {
    data: { organizations, monthEvents, laterEvents } = {
      organizations: [],
      monthEvents: [],
      laterEvents: [],
    },
    isFetching,
    error,
  } = useQuery({
    queryKey: ["home-calendar-search", q, from, to],
    enabled: q.length >= MIN_QUERY_LENGTH,
    retry: false,
    queryFn: async () => {
      const response = await fetch(
        `/api/events/search?${new URLSearchParams({ q, from, to })}`,
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<HomeCalendarSearchResult>;
    },
  });

  return { organizations, monthEvents, laterEvents, isFetching, error };
}

import { QueryClient } from "@tanstack/react-query";

import { Event } from "@cdp/lib/types";

const MONTH_PARAM = /^\d{4}-\d{2}$/;

export default function updateEventsCache(
  queryClient: QueryClient,
  organizationId: string,
  updater: (events: Event[], month: string) => Event[],
) {
  const queries = queryClient.getQueryCache().findAll({
    queryKey: ["organizations", organizationId, "events"],
    exact: false,
  });

  for (const query of queries) {
    const month = query.queryKey[3];
    if (typeof month !== "string" || !MONTH_PARAM.test(month)) continue;

    queryClient.setQueryData<Event[]>(query.queryKey, (prev) =>
      prev ? updater(prev, month) : prev,
    );
  }
}

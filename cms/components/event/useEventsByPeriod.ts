import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { toMonthParam } from "@cdp/lib/date";
import { SimpleEvent } from "@cdp/lib/types";

export const getMonthPeriod = (month: Date) => {
  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  return {
    from: `${toMonthParam(month)}-01`,
    to: `${toMonthParam(month)}-${lastDay.getDate()}`,
  };
};

export const isOnDay = (
  { startDate, endDate }: Pick<SimpleEvent, "startDate" | "endDate">,
  dayParam: string,
) => startDate <= dayParam && dayParam <= (endDate ?? startDate);

export default function useEventsByPeriod({
  from,
  to,
}: {
  from: string;
  to: string;
}) {
  const {
    data: events = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["events", from, to],
    queryFn: async () => {
      const response = await fetch(`/api/events?from=${from}&to=${to}`, {
        method: "GET",
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<SimpleEvent[]>;
    },
  });

  return { events, isLoading, error };
}

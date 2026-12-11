import { unstable_cache } from "next/cache";

import { TWELVE_HOURS_IN_SECONDS } from "@cdp/lib/date";
import Trace from "@cdp/lib/trace";

import { CDP_ORGANIZATION_ID, PP_ORGANIZATION_ID } from "../const";
import { getDateSpanUTC } from "../date";
import { CacheKey } from "../types";
import selectEvents from "./selectEvents";

const AGENDA_MONTHS_AHEAD = 6;

async function getAgendaEvents() {
  const trace = new Trace("getCachedAgendaEvents");
  try {
    const today = getDateSpanUTC().from;
    const lastDay = new Date(today);
    lastDay.setUTCMonth(lastDay.getUTCMonth() + AGENDA_MONTHS_AHEAD);

    const events = await selectEvents({
      from: today.toISOString(),
      to: lastDay.toISOString(),
      excludedOrganizationIds: [CDP_ORGANIZATION_ID, PP_ORGANIZATION_ID],
    });
    trace.push(`${events.length}x event(s) selected`);
    trace.log();
    return events;
  } catch (error) {
    trace.pushError(error);
    trace.log(500);
    return [];
  }
}

const getCachedAgendaEvents = unstable_cache(
  getAgendaEvents,
  ["cachedAgendaEvents"],
  {
    tags: ["cachedEvents"] satisfies CacheKey[],
    revalidate: TWELVE_HOURS_IN_SECONDS,
  },
);

export default getCachedAgendaEvents;

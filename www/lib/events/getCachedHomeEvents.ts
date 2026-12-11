import { unstable_cache } from "next/cache";

import { TWELVE_HOURS_IN_SECONDS } from "@cdp/lib/date";
import Trace from "@cdp/lib/trace";

import { CDP_ORGANIZATION_ID, PP_ORGANIZATION_ID } from "../const";
import { getDateSpanUTC } from "../date";
import { CacheKey } from "../types";
import selectEvents from "./selectEvents";

const HOME_MONTHS_AHEAD = 2;

async function getHomeEvents() {
  const trace = new Trace("getCachedHomeEvents");
  try {
    const today = getDateSpanUTC().from;
    const lastDayOfMonthsAhead = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth() + HOME_MONTHS_AHEAD + 1,
        0,
      ),
    );

    const events = await selectEvents({
      from: today.toISOString(),
      to: lastDayOfMonthsAhead.toISOString(),
      organizationIds: [CDP_ORGANIZATION_ID, PP_ORGANIZATION_ID],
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

const getCachedHomeEvents = unstable_cache(
  getHomeEvents,
  ["cachedHomeEvents"],
  {
    tags: ["cachedEvents"] satisfies CacheKey[],
    revalidate: TWELVE_HOURS_IN_SECONDS,
  },
);

export default getCachedHomeEvents;

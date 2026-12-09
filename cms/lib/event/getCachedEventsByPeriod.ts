import { unstable_cache } from "next/cache";

import selectEventsByPeriod from "./selectEventsByPeriod";

const getCachedEventsByPeriod = unstable_cache(
  selectEventsByPeriod,
  ["cachedEventsByPeriod"],
  { tags: ["cachedEvents"], revalidate: 43200 },
);

export default getCachedEventsByPeriod;

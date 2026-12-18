import { getReferenceDates } from "@cdp/lib/date";

import HomePage from "@/components/pages/HomePage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import { getCachedVenues } from "@/lib/location/selectVenues";
import { getCachedSimpleOrganizations } from "@/lib/organization/selectSimpleOrganizations";

export default async function Home() {
  const today = getReferenceDates().today.toISOString().slice(0, 10);

  const [user, simpleOrganizations, venues] = await Promise.all([
    getAuthenticatedUser(),
    getCachedSimpleOrganizations(),
    getCachedVenues({ today }),
  ]);

  return (
    <HomePage
      simpleOrganizations={simpleOrganizations}
      venues={venues}
      variant={user ? undefined : "public"}
    />
  );
}

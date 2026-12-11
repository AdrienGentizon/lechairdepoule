import HomePage from "@/components/pages/HomePage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";
import { getCachedSimpleOrganizations } from "@/lib/organization/selectSimpleOrganizations";

export default async function Home() {
  const user = await getAuthenticatedUser();
  const simpleOrganizations = await getCachedSimpleOrganizations();

  return (
    <HomePage
      simpleOrganizations={simpleOrganizations}
      variant={user ? undefined : "public"}
    />
  );
}

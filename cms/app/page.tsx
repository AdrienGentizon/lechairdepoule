import HomePage from "@/components/pages/home/HomePage";
import { getCachedSimpleOrganizations } from "@/lib/organization/selectSimpleOrganizations";

export default async function Home() {
  const simpleOrganizations = await getCachedSimpleOrganizations();

  return <HomePage simpleOrganizations={simpleOrganizations} />;
}

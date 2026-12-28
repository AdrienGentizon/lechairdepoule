import { redirect } from "next/navigation";

import CreateEventPage from "@/components/pages/CreateEventPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";

export default async function CreateEvent({
  searchParams,
}: {
  searchParams: Promise<{ orgId?: string }>;
}) {
  if (!(await getAuthenticatedUser())) {
    const { orgId } = await searchParams;
    const returnTo = orgId ? `/events/create?orgId=${orgId}` : "/events/create";
    redirect(`/log-in?returnTo=${encodeURIComponent(returnTo)}`);
  }

  return <CreateEventPage />;
}

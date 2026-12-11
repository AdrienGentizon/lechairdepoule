import { redirect } from "next/navigation";

import EventPage from "@/components/pages/EventPage";
import getAuthenticatedUser from "@/lib/auth/getAuthenticatedUser";

export default async function Event({
  params,
}: {
  params: Promise<{ organizationSlug: string; eventId: string }>;
}) {
  if (!(await getAuthenticatedUser())) redirect("/log-in");

  const { organizationSlug, eventId } = await params;

  return <EventPage organizationSlug={organizationSlug} eventId={eventId} />;
}

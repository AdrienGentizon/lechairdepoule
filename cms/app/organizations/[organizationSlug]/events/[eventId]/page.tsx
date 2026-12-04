import EventPage from "@/components/pages/EventPage";

export default async function Event({
  params,
}: {
  params: Promise<{ organizationSlug: string; eventId: string }>;
}) {
  const { organizationSlug, eventId } = await params;

  return <EventPage organizationSlug={organizationSlug} eventId={eventId} />;
}

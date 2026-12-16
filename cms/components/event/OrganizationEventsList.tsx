import {
  CircleNotchIcon,
  CopyIcon,
  EyeClosedIcon,
  EyeIcon,
  PencilSimpleIcon,
  PlusCircleIcon,
  PlusIcon,
} from "@phosphor-icons/react";

import Link from "next/link";
import { parseAsStringLiteral, useQueryState } from "nuqs";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Event } from "@cdp/lib/types";
import Badge from "@cdp/ui/Badge";
import Button from "@cdp/ui/Button";

import CreateEventTrigger from "@/components/event/CreateEventTrigger";
import DuplicateEventTrigger from "@/components/event/DuplicateEventTrigger";
import EventsList from "@/components/event/EventsList";
import useUpdateEventStatus from "@/components/event/useUpdateEventStatus";
import useT from "@/components/i18n/useT";
import { Organization } from "@/lib/types";

export default function OrganizationEventsList({
  organization,
  events,
  className,
  isLoading,
  selectedMonth,
  updateSelectedMonth,
}: {
  organization: Organization;
  events: Event[];
  className?: string;
  isLoading: boolean;
  selectedMonth: Date;
  updateSelectedMonth: (
    month: Date | null | ((previous: Date) => Date),
  ) => void;
}) {
  const dictionary = useT(dictionaries);

  const [action, setAction] = useQueryState(
    "action",
    parseAsStringLiteral(["create-event"]),
  );

  const {
    updateEventStatus,
    isPending: isStatusPending,
    isMutating,
  } = useUpdateEventStatus(organization.id);

  return (
    <EventsList
      events={events}
      className={className}
      isLoading={isLoading}
      selectedMonth={selectedMonth}
      updateSelectedMonth={updateSelectedMonth}
      createAction={
        organization.isOwner && (
          <CreateEventTrigger
            organization={organization}
            defaultMonth={selectedMonth}
            defaultOpen={action === "create-event"}
            onClose={() => setAction(null)}
            render={<Button variant="secondary" size="icon" />}
            title={dictionary.event_create}
          >
            <PlusIcon size={18} weight="bold" aria-hidden />
            <span className="sr-only">{dictionary.event_create}</span>
          </CreateEventTrigger>
        )
      }
      emptyAction={
        organization.isOwner && (
          <CreateEventTrigger
            organization={organization}
            defaultMonth={selectedMonth}
            render={<Button />}
          >
            <PlusCircleIcon size={18} aria-hidden />
            {dictionary.event_create}
          </CreateEventTrigger>
        )
      }
      renderActions={(event) => (
        <div className="flex flex-col items-end gap-6">
          <Badge variant={event.deletedAt ? "warning" : "success"}>
            {event.deletedAt
              ? dictionary.event_archived
              : dictionary.event_published}
          </Badge>
          <div className="inline-flex items-center gap-2">
            <button
              className="text-neutral-300 transition-colors hover:text-purple-400"
              type="button"
              title={
                event.deletedAt
                  ? dictionary.event_publish(event.title)
                  : dictionary.event_archive(event.title)
              }
              aria-pressed={!event.deletedAt}
              disabled={isStatusPending}
              onClick={() =>
                updateEventStatus({
                  eventId: event.id,
                  status: event.deletedAt ? "PUBLISHED" : "UNPUBLISHED",
                })
              }
            >
              {isMutating(event.id) ? (
                <CircleNotchIcon
                  size={20}
                  aria-hidden
                  className="motion-safe:animate-spin"
                />
              ) : event.deletedAt ? (
                <EyeClosedIcon size={20} aria-hidden />
              ) : (
                <EyeIcon size={20} aria-hidden />
              )}
              <span className="sr-only">
                {dictionary.event_published_aria(event.title)}
              </span>
            </button>
            <DuplicateEventTrigger
              organization={organization}
              event={event}
              className="cursor-pointer text-neutral-300 transition-colors hover:text-purple-400"
              title="Dupliquer l'événement"
            >
              <CopyIcon size={20} aria-hidden />
              <span className="sr-only">Dupliquer {event.title}</span>
            </DuplicateEventTrigger>
            <Link
              href={`/organizations/${organization.slug}/events/${event.id}`}
              className="text-neutral-300 hover:text-purple-400"
              title={dictionary.event_edit(event.title)}
            >
              <PencilSimpleIcon size={22} aria-hidden />
              <span className="sr-only">
                {dictionary.event_edit(event.title)}
              </span>
            </Link>
          </div>
        </div>
      )}
    />
  );
}

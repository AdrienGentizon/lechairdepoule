"use client";

import {
  CaretCircleLeftIcon,
  CaretCircleRightIcon,
  EyeClosedIcon,
  EyeIcon,
  PencilSimpleIcon,
  PlusCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createParser, useQueryState } from "nuqs";

import {
  LOCALE,
  formatDate,
  fromMonthParam,
  getCurrentMonth,
  getEventTime,
  getNextMonth,
  getPreviousMonth,
  toMonthParam,
} from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Event } from "@cdp/lib/types";
import Badge from "@cdp/ui/Badge";
import Button from "@cdp/ui/Button";
import Details from "@cdp/ui/Details";
import DetailsScrollIntoViewOnOpen from "@cdp/ui/DetailsScrollIntoViewOnOpen";
import Dialog from "@cdp/ui/Dialog";
import EventSummary from "@cdp/ui/EventSummary";
import Loader from "@cdp/ui/Loader";
import cn from "@cdp/ui/cn";

import useMe from "@/components/auth/useMe";
import EventForm from "@/components/event/EventForm";
import SelectEventType from "@/components/event/SelectEventType";
import useCreateEvent from "@/components/event/useCreateEvent";
import useOrganizationEvents from "@/components/event/useOrganizationEvents";
import useUpdateEventStatus from "@/components/event/useUpdateEventStatus";
import useT from "@/components/i18n/useT";
import Main from "@/components/layout/Main";
import PageHeader from "@/components/layout/PageHeader";
import OrganizationForm from "@/components/organization/OrganizationForm";
import useDeleteOrganization from "@/components/organization/useDeleteOrganization";
import useUpdateOrganization from "@/components/organization/useUpdateOrganization";

const TOS_HREF = "https://www.lechairdepoule.fr/legal";

const monthParser = createParser({
  parse: fromMonthParam,
  serialize: toMonthParam,
}).withDefault(getCurrentMonth(new Date()));

export default function OrganizationPage({
  organizationId,
}: {
  organizationId: string;
}) {
  const dictionary = useT(dictionaries);
  const { me } = useMe();
  const [selectedMonth, setSelectedMonth] = useQueryState("month", monthParser);
  const { events, isLoading: isLoadingEvents } = useOrganizationEvents(
    organizationId,
    selectedMonth,
  );
  const { createEvent, isPending, error, reset } =
    useCreateEvent(organizationId);
  const { updateEventStatus, isPending: isStatusPending } =
    useUpdateEventStatus(organizationId);
  const { updateOrganization, isPending: isOrganizationPending } =
    useUpdateOrganization(organizationId);
  const { deleteOrganization, isPending: isDeletePending } =
    useDeleteOrganization(organizationId);
  const router = useRouter();

  const [isEditOrganizationOpen, setIsEditOrganizationOpen] = useState(false);

  const [step, setStep] = useState<
    | { name: "HIDDEN" }
    | { name: "EVENT_TYPE" }
    | { name: "EVENT_INPUTS"; eventType: Event["type"] }
  >({ name: "HIDDEN" });

  if (!me) return null;

  const organization = me.organizations.find(({ id }) => id === organizationId);

  if (!organization) {
    return (
      <Main>
        <p>{dictionary.not_found(dictionary.organization)}</p>
      </Main>
    );
  }

  const currentMonth = getCurrentMonth(new Date());
  const isCurrentMonth =
    selectedMonth.getFullYear() === currentMonth.getFullYear() &&
    selectedMonth.getMonth() === currentMonth.getMonth();

  return (
    <Main className="relative grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-6 overflow-y-auto">
      <div>
        <PageHeader
          heading={organization.name}
          navBack={{
            label: dictionary.nav_back(dictionary.home_h1),
            landmarkLabel: dictionary.nav_back_landmark,
            href: `/`,
          }}
        >
          <Dialog
            open={step.name !== "HIDDEN"}
            onOpenChange={(open) => {
              reset();
              setStep(open ? { name: "EVENT_TYPE" } : { name: "HIDDEN" });
            }}
          >
            <Dialog.Trigger render={<Button />}>
              <PlusCircleIcon size={18} aria-hidden />
              {dictionary.event_create}
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>
                {step.name === "EVENT_INPUTS"
                  ? dictionary.event_create_type_titles[step.eventType]
                  : dictionary.event_create}
              </Dialog.Title>
              <Dialog.Description
                className="sr-only"
                aria-live="polite"
                aria-atomic="true"
              >
                {step.name === "EVENT_INPUTS"
                  ? dictionary.event_create_step_inputs
                  : dictionary.event_create_step_type}
              </Dialog.Description>
              {step.name === "EVENT_TYPE" && (
                <SelectEventType
                  onSelect={(eventType) =>
                    setStep({ name: "EVENT_INPUTS", eventType })
                  }
                />
              )}
              {step.name === "EVENT_INPUTS" && (
                <EventForm
                  eventType={step.eventType}
                  defaultVenue={
                    organization.type === "VENUE" ? organization.name : null
                  }
                  defaultMonth={selectedMonth}
                  tosHref={TOS_HREF}
                  isPending={isPending}
                  error={error}
                  onSubmit={(inputs, cover) => {
                    createEvent(
                      { inputs, cover },
                      { onSuccess: () => setStep({ name: "HIDDEN" }) },
                    );
                  }}
                />
              )}
            </Dialog.Content>
          </Dialog>
          <Dialog
            open={isEditOrganizationOpen}
            onOpenChange={setIsEditOrganizationOpen}
          >
            <Dialog.Trigger render={<Button variant="secondary" />}>
              <PencilSimpleIcon size={18} aria-hidden />
              {dictionary.organization_edit}
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>{dictionary.organization_edit}</Dialog.Title>
              <OrganizationForm
                defaultValue={organization}
                submitLabel={dictionary.organization_save}
                isPending={isOrganizationPending}
                onSubmit={(inputs) => {
                  updateOrganization(inputs, {
                    onSuccess: () => setIsEditOrganizationOpen(false),
                  });
                }}
              />
              {organization.isOwner && (
                <Button
                  variant="text"
                  className="ml-auto px-0 text-xs text-pink-400"
                  disabled={isDeletePending}
                  onClick={() => {
                    const confirmed = window.confirm(
                      dictionary.organization_delete_confirm(organization.name),
                    );
                    if (!confirmed) return;
                    deleteOrganization(undefined, {
                      onSuccess: () => router.push("/"),
                    });
                  }}
                >
                  {dictionary.organization_delete}
                </Button>
              )}
            </Dialog.Content>
          </Dialog>
        </PageHeader>
        <nav
          aria-label={dictionary.events_month_nav_landmark}
          className="flex items-center justify-between gap-4 pt-6 landscape:justify-start"
        >
          <button
            type="button"
            className="transition-colors hover:text-purple-400"
            onClick={() => setSelectedMonth(getPreviousMonth)}
            aria-label={dictionary.events_month_previous(
              formatDate(getPreviousMonth(selectedMonth), "MMMM-YY"),
            )}
          >
            <CaretCircleLeftIcon
              className="size-6 landscape:size-5"
              aria-hidden
            />
          </button>
          <span className="relative">
            <span
              aria-live="polite"
              className={cn(
                "block w-44 rounded border border-neutral-400 py-0.5 text-center text-sm font-medium uppercase text-neutral-100 landscape:w-32",
                isCurrentMonth && "border-neutral-500 bg-neutral-900",
              )}
            >
              {formatDate(selectedMonth, "MMMM-YY")}
            </span>
            <button
              type="button"
              className="absolute right-0 top-0 -translate-y-1/2 translate-x-1/2 rounded-full bg-black text-neutral-200 transition-colors hover:text-purple-400 disabled:invisible"
              disabled={isCurrentMonth}
              onClick={() => setSelectedMonth(null)}
              title={dictionary.events_month_clear}
            >
              <XCircleIcon size={16} weight="fill" aria-hidden />
              <span className="sr-only">{dictionary.events_month_clear}</span>
            </button>
          </span>
          <button
            type="button"
            className="transition-colors hover:text-purple-400"
            onClick={() => setSelectedMonth(getNextMonth)}
            aria-label={dictionary.events_month_next(
              formatDate(getNextMonth(selectedMonth), "MMMM-YY"),
            )}
          >
            <CaretCircleRightIcon
              className="size-6 landscape:size-5"
              aria-hidden
            />
          </button>
        </nav>
      </div>
      {isLoadingEvents && <Loader />}
      {!isLoadingEvents && events.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold">
              {dictionary.events_empty_heading}
            </h2>
            <Button
              variant="text"
              onClick={() => {
                reset();
                setStep({ name: "EVENT_TYPE" });
              }}
            >
              {dictionary.events_empty}
            </Button>
          </div>
        </div>
      )}
      {events.length > 0 && (
        <ul role="list" className="flex flex-col overflow-y-auto pb-4">
          {events.map((event) => {
            return (
              <li
                key={event.id}
                className="border-foreground relative isolate border-b py-2 first:border-t"
              >
                <Details id={event.id} name="events">
                  <Details.Summary className="grid grid-cols-[5rem_1fr_auto] items-center gap-2 pr-4">
                    <EventSummary
                      startDate={event.startDate}
                      startTime={event.startTime}
                      price={event.price}
                      title={event.title}
                      description={event.venue}
                      aria={{
                        title: [
                          event.title,
                          event.venue,
                          new Date(event.startDate).toLocaleDateString(LOCALE, {
                            timeZone: "UTC",
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          }),
                          event.startTime && getEventTime(event.startTime),
                          event.price,
                        ]
                          .filter(Boolean)
                          .join(", "),
                      }}
                    />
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
                              status: event.deletedAt
                                ? "PUBLISHED"
                                : "UNPUBLISHED",
                            })
                          }
                        >
                          {event.deletedAt ? (
                            <EyeClosedIcon size={20} aria-hidden />
                          ) : (
                            <EyeIcon size={20} aria-hidden />
                          )}
                          <span className="sr-only">
                            {dictionary.event_published_aria(event.title)}
                          </span>
                        </button>
                        <Link
                          href={`/organizations/${organizationId}/events/${event.id}`}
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
                  </Details.Summary>
                  <Details.Content>
                    {event.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={event.imageUrl}
                        width={event.imageWidth ?? undefined}
                        height={event.imageHeight ?? undefined}
                        alt=""
                        aria-hidden
                        loading="lazy"
                        className="mx-auto w-full object-cover"
                      />
                    )}
                    {event.description && (
                      <div className="font-courier whitespace-pre-wrap font-light leading-tight">
                        {event.description}
                      </div>
                    )}
                  </Details.Content>
                </Details>
              </li>
            );
          })}
          <DetailsScrollIntoViewOnOpen name="events" />
        </ul>
      )}
    </Main>
  );
}

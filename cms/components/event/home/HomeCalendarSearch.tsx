import { Combobox } from "@base-ui/react";
import { MegaphoneIcon, MicrophoneStageIcon } from "@phosphor-icons/react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import {
  HomeCalendarSearchEvent,
  HomeCalendarSearchOrganization,
} from "@cdp/lib/types";
import useDebouncedValue from "@cdp/lib/useDebouncedValue";
import { inputClassName } from "@cdp/ui/Form";
import OrganizationIcon from "@cdp/ui/OrganizationIcon";
import cn from "@cdp/ui/cn";

import useHomeCalendarSearch, {
  MIN_QUERY_LENGTH,
} from "@/components/event/home/useHomeCalendarSearch";
import { useLocale } from "@/components/i18n/LocaleProvider";
import useT from "@/components/i18n/useT";

type Option =
  | ({ kind: "organization" } & HomeCalendarSearchOrganization)
  | ({ kind: "event" } & HomeCalendarSearchEvent);

const toEventOption = (event: HomeCalendarSearchEvent) => ({
  kind: "event" as const,
  ...event,
});

const toOptionLabel = (option: Option) =>
  option.kind === "event" ? option.title : option.name;

const toShortDate = (day: string, locale: string) =>
  new Date(day).toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

export default function HomeCalendarSearch({
  id,
  query,
  monthLabel,
  from,
  to,
  className,
  onQueryChange,
  onSelectOrganization,
  onSelectEvent,
}: {
  id: string;
  query: string;
  monthLabel: string;
  from: string;
  to: string;
  className?: string;
  onQueryChange: (query: string) => void;
  onSelectOrganization: (organization: HomeCalendarSearchOrganization) => void;
  onSelectEvent: (event: HomeCalendarSearchEvent) => void;
}) {
  const locale = useLocale();
  const dictionary = useT(dictionaries);

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery);
  const { organizations, monthEvents, laterEvents, isFetching, error } =
    useHomeCalendarSearch({ q: debouncedQuery, from, to });

  const isQueryLongEnough = trimmedQuery.length >= MIN_QUERY_LENGTH;
  const isWaiting =
    isQueryLongEnough && (isFetching || debouncedQuery !== trimmedQuery);

  const allGroups = [
    {
      label: dictionary.home_organizations_heading,
      items: organizations.map((organization) => ({
        kind: "organization" as const,
        ...organization,
      })),
    },
    {
      label: dictionary.home_calendar_search_month_group(monthLabel),
      items: monthEvents.map(toEventOption),
    },
    {
      label: dictionary.home_calendar_search_later_group,
      items: laterEvents.map(toEventOption),
    },
  ];
  const groups = isQueryLongEnough
    ? allGroups.filter(({ items }) => items.length > 0)
    : [];

  const toStatusMessage = () => {
    if (!isQueryLongEnough) return "";
    if (isWaiting) return dictionary.home_calendar_search_pending;
    if (error) return dictionary.home_calendar_search_failed;
    return dictionary.home_calendar_search_results(
      organizations.length + monthEvents.length + laterEvents.length,
    );
  };
  const statusMessage = toStatusMessage();

  return (
    <>
      <Combobox.Root
        items={groups}
        filter={null}
        autoHighlight
        openOnInputClick={false}
        value={null}
        onValueChange={(option: Option | null) => {
          if (option?.kind === "organization") onSelectOrganization(option);
          if (option?.kind === "event") onSelectEvent(option);
        }}
        inputValue={query}
        onInputValueChange={(nextQuery, { reason }) => {
          if (reason === "input-change" || reason === "escape-key")
            onQueryChange(nextQuery);
        }}
        itemToStringLabel={toOptionLabel}
      >
        <Combobox.Input
          id={id}
          type="search"
          autoComplete="off"
          placeholder={dictionary.home_calendar_search_placeholder}
          aria-busy={isWaiting}
          className={inputClassName(className)}
        />
        <Combobox.Portal>
          <Combobox.Positioner side="bottom" align="start" sideOffset={8}>
            <Combobox.Popup
              className={cn(
                "w-(--anchor-width) max-h-80 overflow-y-auto rounded-sm border border-neutral-300 bg-white text-neutral-950",
                !isQueryLongEnough && "hidden",
              )}
            >
              {groups.length === 0 && (
                <p aria-hidden className="px-2 py-1 text-sm text-neutral-600">
                  {statusMessage}
                </p>
              )}
              <Combobox.List className="empty:hidden">
                {(group: (typeof groups)[number]) => (
                  <Combobox.Group
                    key={group.label}
                    items={group.items}
                    className="py-1"
                  >
                    <Combobox.GroupLabel className="px-2 py-1 text-xs font-bold uppercase text-purple-700">
                      {group.label}
                    </Combobox.GroupLabel>
                    <Combobox.Collection>
                      {(option: Option) => (
                        <Combobox.Item
                          key={`${option.kind}-${option.id}`}
                          value={option}
                          className="data-highlighted:bg-neutral-200 flex cursor-pointer items-center gap-2 px-2 py-1 text-sm"
                        >
                          {option.kind === "organization" && (
                            <OrganizationIcon
                              type={option.type}
                              size={16}
                              className="shrink-0"
                              aria-hidden
                            />
                          )}
                          {option.kind === "event" &&
                            option.type === "EVENT" && (
                              <MicrophoneStageIcon
                                size={16}
                                className="shrink-0"
                                aria-hidden
                              />
                            )}
                          {option.kind === "event" &&
                            option.type === "RELEASE" && (
                              <MegaphoneIcon
                                size={16}
                                className="shrink-0"
                                aria-hidden
                              />
                            )}
                          <span className="flex min-w-0 flex-col">
                            {toOptionLabel(option)}
                            <span className="text-neutral-600">
                              {option.kind === "organization"
                                ? dictionary.home_calendar_month_dates(
                                    option.monthEventsCount,
                                    monthLabel,
                                  )
                                : `${toShortDate(option.startDate, locale)}, ${option.organization.name}`}
                            </span>
                          </span>
                        </Combobox.Item>
                      )}
                    </Combobox.Collection>
                  </Combobox.Group>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <p role="status" className="sr-only">
        {statusMessage}
      </p>
    </>
  );
}

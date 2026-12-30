"use client";

import {
  MagnifyingGlassIcon,
  MegaphoneIcon,
  MicrophoneStageIcon,
} from "@phosphor-icons/react";

import { useRef, useState } from "react";

import { getReferenceDates, toMonthParam } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { HomeCalendarSearchEvent, SimpleEvent } from "@cdp/lib/types";
import { Label } from "@cdp/ui/Form";
import cn from "@cdp/ui/cn";

import EventsCalendarNav from "@/components/event/EventsCalendarNav";
import HomeCalendarSearch from "@/components/event/home/HomeCalendarSearch";
import { getMonthPeriod, isOnDay } from "@/components/event/useEventsByPeriod";
import { useLocale } from "@/components/i18n/LocaleProvider";
import useT from "@/components/i18n/useT";

const EVENT_TYPE_ICONS = [
  { type: "EVENT", Icon: MicrophoneStageIcon },
  { type: "RELEASE", Icon: MegaphoneIcon },
] as const;

const DAY_VARIANTS = {
  muted: { cell: "text-neutral-400", counts: "text-neutral-500" },
  today: {
    cell: "border-fuchsia-400 bg-fuchsia-950 text-fuchsia-400 ",
    counts: "text-fuchsia-300",
  },
  highlighted: {
    cell: "border-pink-400 bg-pink-950",
    counts: "text-pink-200",
  },
  selected: {
    cell: "border-fuchsia-400 bg-fuchsia-950",
    counts: "text-purple-300",
  },
};

const getDaysSinceMonday = (date: Date) => (date.getDay() + 6) % 7;

const getWeekdays = (locale: string) =>
  Array.from({ length: 7 }, (_, index) => {
    const date = new Date(2024, 0, 1 + index);
    return {
      short: date.toLocaleDateString(locale, { weekday: "short" }),
      long: date.toLocaleDateString(locale, { weekday: "long" }),
    };
  });

const getMonthDays = (month: Date) => {
  const daysCount = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  return Array.from({ length: daysCount }, (_, index) => index + 1);
};

const getMonthWeeks = (month: Date) => {
  const cells = [
    ...Array<null>(getDaysSinceMonday(month)).fill(null),
    ...getMonthDays(month),
  ];
  return Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, index) => cells[week * 7 + index] ?? null),
  );
};

const countByType = (events: SimpleEvent[]) => ({
  EVENT: events.filter(({ type }) => type === "EVENT").length,
  RELEASE: events.filter(({ type }) => type === "RELEASE").length,
});

export default function HomeCalendar({
  events,
  selectedMonth,
  selectedDay,
  selectedOrganization,
  updateSelectedMonth,
  onSelectDay,
  onSelectEvent,
  onSelectOrganization,
  className,
}: {
  events: SimpleEvent[];
  selectedMonth: Date;
  selectedDay: string | null;
  selectedOrganization: { id: string; name: string } | null;
  updateSelectedMonth: (
    month: Date | null | ((previous: Date) => Date),
  ) => void;
  onSelectDay: (day: string) => void;
  onSelectEvent: (event: HomeCalendarSearchEvent) => void;
  onSelectOrganization: (slug: string) => void;
  className?: string;
}) {
  const locale = useLocale();
  const dictionary = useT(dictionaries);
  const [query, setQuery] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const monthLabel = selectedMonth.toLocaleDateString(locale, {
    month: "long",
  });

  const { from, to } = getMonthPeriod(selectedMonth);
  const today = getReferenceDates().today.toISOString().slice(0, 10);
  const monthParam = toMonthParam(selectedMonth);
  const toDayParam = (day: number) =>
    `${monthParam}-${String(day).padStart(2, "0")}`;

  const closeSearch = () => {
    headingRef.current?.focus({ preventScroll: true });
    setQuery("");
  };

  const toDayLabel = (day: number) =>
    new Date(
      selectedMonth.getFullYear(),
      selectedMonth.getMonth(),
      day,
    ).toLocaleDateString(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

  const renderDay = (day: number) => {
    const dayParam = toDayParam(day);
    const dayEvents = events.filter((event) => isOnDay(event, dayParam));
    const organizationEvents = dayEvents.filter(
      ({ organization }) => organization.id === selectedOrganization?.id,
    );
    const isHighlighted = organizationEvents.length > 0;
    const isMuted = selectedOrganization !== null && !isHighlighted;
    const counts = countByType(isHighlighted ? organizationEvents : dayEvents);
    const isToday = dayParam === today;
    const isSelected = dayParam === selectedDay;
    const variants = [
      isMuted && DAY_VARIANTS.muted,
      isToday && isSelected && DAY_VARIANTS.today,
      isHighlighted && DAY_VARIANTS.highlighted,
      isSelected && !isToday && DAY_VARIANTS.selected,
    ].filter((variant) => variant !== false);
    const dayLabel = dictionary.home_calendar_day_label(
      toDayLabel(day),
      counts.EVENT,
      counts.RELEASE,
    );
    return (
      <button
        type="button"
        aria-label={
          selectedOrganization && isHighlighted
            ? `${dayLabel}, ${selectedOrganization.name}`
            : dayLabel
        }
        aria-pressed={isSelected}
        aria-current={isToday ? "date" : undefined}
        onClick={() => onSelectDay(dayParam)}
        className={cn(
          "flex w-full cursor-pointer flex-col rounded border border-neutral-700 bg-neutral-900 p-1 text-left text-sm transition-colors hover:border-purple-500",
          variants.map(({ cell }) => cell),
        )}
      >
        <time dateTime={dayParam} className="text-xs font-bold">
          {day}
        </time>
        <span
          className={cn(
            "m-auto flex flex-col justify-center font-bold text-purple-300",
            variants.map(({ counts }) => counts),
          )}
        >
          {EVENT_TYPE_ICONS.map(
            ({ type, Icon }) =>
              counts[type] > 0 && (
                <span
                  key={type}
                  className="inline-flex scale-75 items-center gap-1 font-mono leading-none landscape:scale-100"
                >
                  <Icon size={18} aria-hidden />
                  {counts[type]}
                </span>
              ),
          )}
        </span>
      </button>
    );
  };

  return (
    <section
      aria-labelledby="home-calendar-heading"
      className={cn("flex min-h-0 flex-col gap-3 landscape:p-2", className)}
    >
      <h2
        id="home-calendar-heading"
        ref={headingRef}
        tabIndex={-1}
        className="sr-only"
      >
        {dictionary.home_calendar_heading}
      </h2>
      <div className="grid grid-cols-[1fr_auto] items-center gap-4 landscape:grid-cols-[auto_1fr_auto]">
        <EventsCalendarNav
          selectedMonth={selectedMonth}
          updateSelectedMonth={updateSelectedMonth}
          className="col-start-1 row-start-1"
        />
        <search aria-labelledby="calendar-search-label" className="contents">
          <div className="pointer-events-none z-10 col-start-1 row-start-1 opacity-0 transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 motion-reduce:transition-none landscape:col-start-2">
            <HomeCalendarSearch
              id="calendar-search"
              query={query}
              monthLabel={monthLabel}
              from={from}
              to={to}
              className="bg-neutral-900"
              onQueryChange={setQuery}
              onSelectOrganization={({ slug }) => {
                closeSearch();
                onSelectOrganization(slug);
              }}
              onSelectEvent={(event) => {
                closeSearch();
                onSelectEvent(event);
              }}
            />
          </div>
          <Label
            id="calendar-search-label"
            htmlFor="calendar-search"
            title={dictionary.home_calendar_search_label}
            className="col-start-2 row-start-1 cursor-pointer transition-colors hover:text-purple-400 landscape:col-start-3"
            onMouseDown={(e) => e.preventDefault()}
          >
            <span className="sr-only">
              {dictionary.home_calendar_search_label}
            </span>
            <MagnifyingGlassIcon size={24} aria-hidden />
          </Label>
        </search>
      </div>
      <table
        role="table"
        aria-label={selectedMonth.toLocaleDateString(locale, {
          month: "long",
          year: "numeric",
        })}
        className="flex flex-1 flex-col gap-px"
      >
        <thead role="rowgroup">
          <tr
            role="row"
            className="font-courier grid grid-cols-7 text-xs uppercase text-purple-300"
          >
            {getWeekdays(locale).map(({ short, long }) => (
              <th
                key={long}
                role="columnheader"
                scope="col"
                abbr={long}
                className="font-normal"
              >
                {short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="flex flex-1 flex-col gap-1">
          {getMonthWeeks(selectedMonth).map((week, weekIndex) => (
            <tr
              key={weekIndex}
              role="row"
              className="grid flex-1 grid-cols-7 gap-1"
            >
              {week.map((day, index) => (
                <td key={index} role="cell" className="flex">
                  {day !== null && renderDay(day)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

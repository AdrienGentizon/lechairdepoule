"use client";

import { MegaphoneIcon, MicrophoneStageIcon } from "@phosphor-icons/react";

import { useQueryState } from "nuqs";

import { getReferenceDates, toMonthParam } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import {
  includesIgnoringAccentsAndCase,
  trimAccentsAndCase,
} from "@cdp/lib/string";
import cn from "@cdp/ui/cn";

import EventsCalendarNav from "@/components/event/EventsCalendarNav";
import { useSearchParamsMonth } from "@/components/event/EventsList";
import useEventsByPeriod, {
  getMonthPeriod,
  isOnDay,
} from "@/components/event/useEventsByPeriod";
import { useLocale } from "@/components/i18n/LocaleProvider";
import useT from "@/components/i18n/useT";

const EVENT_TYPE_ICONS = [
  { type: "EVENT", Icon: MicrophoneStageIcon },
  { type: "RELEASE", Icon: MegaphoneIcon },
] as const;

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

export default function HomeCalendar({ className }: { className?: string }) {
  const locale = useLocale();
  const dictionary = useT(dictionaries);
  const [selectedMonth, updateSelectedMonth] = useSearchParamsMonth();
  const [selectedDay, setSelectedDay] = useQueryState("day");
  const [query] = useQueryState("q", { defaultValue: "" });

  const today = getReferenceDates().today.toISOString().slice(0, 10);
  const monthParam = toMonthParam(selectedMonth);
  const toDayParam = (day: number) =>
    `${monthParam}-${String(day).padStart(2, "0")}`;

  const { events } = useEventsByPeriod(getMonthPeriod(selectedMonth));
  const countByTypeOn = (dayParam: string) => {
    const dayEvents = events.filter((event) => isOnDay(event, dayParam));
    return {
      EVENT: dayEvents.filter(({ type }) => type === "EVENT").length,
      RELEASE: dayEvents.filter(({ type }) => type === "RELEASE").length,
    };
  };

  const hasSearchMatchOn = (dayParam: string) =>
    trimAccentsAndCase(query) !== "" &&
    events.some(
      (event) =>
        isOnDay(event, dayParam) &&
        includesIgnoringAccentsAndCase(event.organization.name, query),
    );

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
    const counts = countByTypeOn(dayParam);
    const isSelected = dayParam === selectedDay;
    const isMatch = hasSearchMatchOn(dayParam);
    const dayLabel = dictionary.home_calendar_day_label(
      toDayLabel(day),
      counts.EVENT,
      counts.RELEASE,
    );
    return (
      <button
        type="button"
        aria-label={
          isMatch ? dictionary.home_calendar_day_match(dayLabel) : dayLabel
        }
        aria-pressed={isSelected}
        aria-current={dayParam === today ? "date" : undefined}
        onClick={() => setSelectedDay(isSelected ? null : dayParam)}
        className={cn(
          "flex w-full cursor-pointer flex-col rounded border border-neutral-700 bg-neutral-900 p-1 text-left text-sm transition-colors hover:border-purple-300",
          dayParam === today && "border-purple-400 text-purple-400",
          isMatch && "border-pink-400 bg-pink-950",
          isSelected && "bg-foreground text-background",
        )}
      >
        <time dateTime={dayParam} className="text-xs font-bold">
          {day}
        </time>
        <span
          className={cn(
            "m-auto flex flex-col justify-center font-bold text-purple-300",
            isSelected && "text-purple-500",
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
    <div className={cn("flex min-h-0 flex-col gap-3 landscape:p-2", className)}>
      <EventsCalendarNav
        selectedMonth={selectedMonth}
        updateSelectedMonth={(month) => {
          setSelectedDay(null);
          updateSelectedMonth(month);
        }}
      />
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
    </div>
  );
}

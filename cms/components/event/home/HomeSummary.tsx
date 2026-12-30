"use client";

import {
  BalloonIcon,
  MegaphoneIcon,
  MicrophoneStageIcon,
} from "@phosphor-icons/react";

import { toMonthParam } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { SimpleEvent } from "@cdp/lib/types";

import { useLocale } from "@/components/i18n/LocaleProvider";
import useT from "@/components/i18n/useT";

const toDayLabel = (day: string, locale: string) =>
  new Date(day).toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "2-digit",
    timeZone: "UTC",
  });

function CountBadge({ count }: { count: number }) {
  return (
    <span className="font-courier flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-purple-500 px-0.5 text-[0.7rem] font-semibold text-pink-50">
      {count}
    </span>
  );
}

export default function HomeSummary({
  events,
  isReady,
  selectedMonth,
  selectedDay,
  selectedOrganization,
}: {
  events: SimpleEvent[];
  isReady: boolean;
  selectedMonth: Date;
  selectedDay: string | null;
  selectedOrganization: { name: string } | null;
}) {
  const locale = useLocale();
  const dictionary = useT(dictionaries);
  const periodLabel = selectedDay
    ? toDayLabel(selectedDay, locale)
    : selectedMonth.toLocaleDateString(locale, {
        month: "long",
        year: "numeric",
      });

  const eventsCount = events.filter(({ type }) => type === "EVENT").length;
  const releasesCount = events.filter(({ type }) => type === "RELEASE").length;

  return (
    <section
      aria-labelledby="home-summary-heading"
      className="border-snug-xl flex flex-col bg-neutral-50 p-4 text-neutral-50"
    >
      <h2 id="home-summary-heading" className="pb-1 uppercase text-purple-600">
        <time dateTime={selectedDay ?? toMonthParam(selectedMonth)}>
          {periodLabel}
        </time>
      </h2>
      {selectedOrganization && (
        <p className="pb-1 font-medium text-neutral-800">
          {selectedOrganization.name}
        </p>
      )}
      <p role="status" className="sr-only">
        {isReady &&
          dictionary.home_calendar_day_label(
            selectedOrganization
              ? `${periodLabel}, ${selectedOrganization.name}`
              : periodLabel,
            eventsCount,
            releasesCount,
          )}
      </p>
      {isReady && events.length === 0 && (
        <p className="inline-flex items-center gap-1 py-0.5 text-sm leading-none text-neutral-800">
          <BalloonIcon size={16} aria-hidden />
          {selectedDay
            ? dictionary.home_summary_empty
            : dictionary.home_summary_month_empty}
        </p>
      )}
      {isReady && events.length > 0 && (
        <ul role="list" className="flex flex-col text-sm text-neutral-700">
          {eventsCount > 0 && (
            <li className="inline-flex items-center gap-1">
              <MicrophoneStageIcon size={16} aria-hidden />
              <span className="flex flex-row-reverse items-center gap-1">
                <CountBadge count={eventsCount} />
                {dictionary.home_summary_events(eventsCount)}
              </span>
            </li>
          )}
          {releasesCount > 0 && (
            <li className="inline-flex items-center gap-1">
              <MegaphoneIcon size={16} aria-hidden />
              <span className="flex flex-row-reverse items-center gap-1">
                <CountBadge count={releasesCount} />
                {dictionary.home_summary_releases(releasesCount)}
              </span>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

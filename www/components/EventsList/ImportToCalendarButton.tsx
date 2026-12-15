"use client";

import { CalendarIcon } from "@phosphor-icons/react";

type ICS = {
  title: string;
  startDate: string;
  startTime: string | null;
  endDate: string | null;
  endTime: string | null;
  timezone: string;
};

function buildHref(ics: ICS) {
  const params = new URLSearchParams({
    title: ics.title,
    startDate: ics.startDate,
    timezone: ics.timezone,
  });
  if (ics.startTime) params.set("startTime", ics.startTime);
  if (ics.endDate) params.set("endDate", ics.endDate);
  if (ics.endTime) params.set("endTime", ics.endTime);

  return `/api/ics?${params.toString()}`;
}

export default function ImportToCalendarButton({ ics }: { ics: ICS }) {
  return (
    <a
      href={buildHref(ics)}
      className="font-courier flex items-center gap-1.5 self-end text-sm text-neutral-100 underline"
    >
      <CalendarIcon size={16} aria-hidden />
      Ajouter au calendrier
      <span className="sr-only">: {ics.title}</span>
    </a>
  );
}

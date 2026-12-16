import { CalendarIcon } from "@phosphor-icons/react/ssr";

type ICS = {
  title: string;
  startDate: string;
  startTime: string | null;
  endDate: string | null;
  endTime: string | null;
  timezone: string;
};

function buildHref(baseUrl: string, ics: ICS) {
  const params = new URLSearchParams({
    title: ics.title,
    startDate: ics.startDate,
    timezone: ics.timezone,
  });
  if (ics.startTime) params.set("startTime", ics.startTime);
  if (ics.endDate) params.set("endDate", ics.endDate);
  if (ics.endTime) params.set("endTime", ics.endTime);

  return `${baseUrl}/api/ics?${params.toString()}`;
}

export default function ImportToCalendarButton({
  baseUrl,
  ics,
  label,
}: {
  baseUrl: string;
  ics: ICS;
  label: string;
}) {
  return (
    <a
      href={buildHref(baseUrl, ics)}
      className="font-courier flex items-center gap-1.5 self-end text-sm text-neutral-100 underline"
    >
      <CalendarIcon size={16} aria-hidden />
      {label}
      <span className="sr-only">: {ics.title}</span>
    </a>
  );
}

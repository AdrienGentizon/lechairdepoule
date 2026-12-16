import { SealIcon } from "@phosphor-icons/react/ssr";

import { ReactNode } from "react";

import { LOCALE, getEventTime } from "@cdp/lib/date";

import cn from "../../lib/cn";

function Datestamp({ startDate }: { startDate: string }) {
  return (
    <time
      aria-hidden
      dateTime={startDate}
      className="flex h-full min-h-16 flex-col items-center justify-center uppercase leading-none"
    >
      <span className="text-xs font-light leading-none">
        {new Date(startDate).toLocaleDateString(LOCALE, {
          timeZone: "UTC",
          weekday: "short",
        })}
      </span>
      <span className="text-4xl font-black leading-none">
        {new Date(startDate).toLocaleDateString(LOCALE, {
          timeZone: "UTC",
          day: "2-digit",
        })}
      </span>
      <span className="text-sm font-black leading-none">
        {new Date(startDate).toLocaleDateString(LOCALE, {
          timeZone: "UTC",
          month: "short",
        })}
      </span>
    </time>
  );
}

function SummaryTitle({ title }: { title: string }) {
  return (
    <span className="text-balance text-xl font-semibold uppercase leading-snug">
      {title}
    </span>
  );
}

function SummaryDescription({ description }: { description: string | null }) {
  if (!description) return null;
  return (
    <span className="wrap-break-word line-clamp-2 text-sm font-light leading-none">
      {description}
    </span>
  );
}

function VenueTimetableAndEntryFee({
  venue,
  startTime,
  price,
}: {
  venue: string | null;
  startTime: string | null;
  price: string | null;
}) {
  const parts = [
    venue && <span key="venue">{venue}</span>,
    startTime && (
      <time key="time" dateTime={startTime}>
        {getEventTime(startTime)}
      </time>
    ),
    price && <span key="price">{price}</span>,
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return (
    <span className="flex items-center pt-2 leading-none text-purple-300">
      {parts.map((part, index) => (
        <span key={index} className="flex items-center leading-none">
          {index > 0 && <>&nbsp;&middot;&nbsp;</>}
          {part}
        </span>
      ))}
    </span>
  );
}

function SoldOutSeal() {
  return (
    <span
      aria-hidden
      className="absolute right-2 z-20 grid rotate-6 place-items-center items-center [grid-template-areas:'stack']"
    >
      <SealIcon
        size={64}
        strokeWidth={8}
        weight="fill"
        className="fill-purple-950 stroke-purple-500 [grid-area:stack]"
        aria-hidden
      />
      <span
        lang="en"
        className="font-courier w-min text-center text-xs font-bold uppercase leading-none text-purple-300 [grid-area:stack]"
      >
        Sold out
      </span>
    </span>
  );
}

export default function EventSummary({
  as: Tag = "summary",
  className,
  event,
  badge,
  actions,
}: {
  as?: "summary" | "li" | "div";
  className?: string;
  event: {
    title: string;
    shortDescription: string | null;
    venue: string | null;
    startDate: string;
    startTime: string | null;
    price?: string | null;
    soldOutAt?: string | null;
  };
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  const { title, shortDescription, venue, startDate, startTime } = event;
  const price = event.price ?? null;
  const ariaTitle = [
    title,
    shortDescription,
    venue,
    new Date(startDate).toLocaleDateString(LOCALE, {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
    startTime && getEventTime(startTime),
    price,
    event.soldOutAt && "complet",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Tag className="list-none [&::-webkit-details-marker]:hidden">
      <span className="sr-only">{ariaTitle}</span>
      <div className={cn("grid grid-cols-[5rem_1fr] gap-2", className)}>
        <Datestamp startDate={startDate} />
        <div aria-hidden className="flex min-w-0 flex-col justify-center">
          <SummaryTitle title={title} />
          <SummaryDescription description={shortDescription} />
          <VenueTimetableAndEntryFee
            venue={venue}
            startTime={startTime}
            price={price}
          />
        </div>
        {event.soldOutAt ? <SoldOutSeal /> : badge}
        {actions}
      </div>
    </Tag>
  );
}

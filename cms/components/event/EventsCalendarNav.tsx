import {
  CaretCircleLeftIcon,
  CaretCircleRightIcon,
  XCircleIcon,
} from "@phosphor-icons/react";

import {
  formatDate,
  getCurrentMonth,
  getNextMonth,
  getPreviousMonth,
} from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import cn from "@cdp/ui/cn";

import useT from "@/components/i18n/useT";

export default function EventsCalendarNav({
  selectedMonth,
  className,
  updateSelectedMonth,
}: {
  selectedMonth: Date;
  className?: string;
  updateSelectedMonth: (
    month: Date | null | ((previous: Date) => Date),
  ) => void;
}) {
  const dictionary = useT(dictionaries);

  const currentMonth = getCurrentMonth(new Date());
  const isCurrentMonth =
    selectedMonth.getFullYear() === currentMonth.getFullYear() &&
    selectedMonth.getMonth() === currentMonth.getMonth();
  return (
    <nav
      aria-label={dictionary.events_month_nav_landmark}
      className={cn(
        "flex items-center justify-between gap-4 landscape:justify-start",
        className,
      )}
    >
      <button
        type="button"
        className="transition-colors hover:text-purple-400"
        onClick={() => updateSelectedMonth(getPreviousMonth)}
        aria-label={dictionary.events_month_previous(
          formatDate(getPreviousMonth(selectedMonth), "MMMM-YY"),
        )}
      >
        <CaretCircleLeftIcon className="size-6 landscape:size-5" aria-hidden />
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
          onClick={() => updateSelectedMonth(null)}
          title={dictionary.events_month_clear}
        >
          <XCircleIcon size={16} weight="fill" aria-hidden />
          <span className="sr-only">{dictionary.events_month_clear}</span>
        </button>
      </span>
      <button
        type="button"
        className="transition-colors hover:text-purple-400"
        onClick={() => updateSelectedMonth(getNextMonth)}
        aria-label={dictionary.events_month_next(
          formatDate(getNextMonth(selectedMonth), "MMMM-YY"),
        )}
      >
        <CaretCircleRightIcon className="size-6 landscape:size-5" aria-hidden />
      </button>
    </nav>
  );
}

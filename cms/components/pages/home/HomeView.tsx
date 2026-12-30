"use client";

import { fromMonthParam, getReferenceDates, toMonthParam } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { HomeCalendarSearchEvent, SimpleOrganization } from "@cdp/lib/types";

import HomeCalendar from "@/components/event/home/HomeCalendar";
import HomeSummary from "@/components/event/home/HomeSummary";
import useEventsByPeriod, {
  getMonthPeriod,
  isOnDay,
} from "@/components/event/useEventsByPeriod";
import useT from "@/components/i18n/useT";
import OrganizationsList from "@/components/organization/OrganizationsList/OrganizationsList";
import useHomeParams from "@/components/pages/home/useHomeParams";

export default function HomeView({
  organizations,
}: {
  organizations: SimpleOrganization[];
}) {
  const dictionary = useT(dictionaries);
  const [params, setParams] = useHomeParams();

  const today = getReferenceDates().today.toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);
  const shownMonth = params.day?.slice(0, 7) ?? params.month ?? currentMonth;
  const shownMonthParam = shownMonth === currentMonth ? null : shownMonth;
  const selectedMonth = fromMonthParam(shownMonth);

  const organizationSlug = params.day ? null : params.organization;
  const selectedOrganization =
    organizations.find(({ slug }) => slug === organizationSlug) ?? null;
  const selectedDay = params.day ?? (selectedOrganization ? null : today);

  const monthPeriod = getMonthPeriod(selectedMonth);
  const { events: monthEvents } = useEventsByPeriod(monthPeriod);
  const {
    events: listPeriodEvents,
    isLoading,
    error,
  } = useEventsByPeriod(
    getMonthPeriod(
      selectedDay ? fromMonthParam(selectedDay.slice(0, 7)) : selectedMonth,
    ),
  );
  const listEvents = listPeriodEvents.filter(
    (event) =>
      (!selectedOrganization ||
        event.organization.id === selectedOrganization.id) &&
      (!selectedDay || isOnDay(event, selectedDay)),
  );

  const selectDay = (day: string) =>
    setParams({ day, month: null, organization: null });

  const updateSelectedMonth = (
    month: Date | null | ((previous: Date) => Date),
  ) => {
    const nextMonth =
      typeof month === "function" ? month(selectedMonth) : month;
    const nextMonthParam = nextMonth ? toMonthParam(nextMonth) : currentMonth;
    setParams({
      day: null,
      month: nextMonthParam === currentMonth ? null : nextMonthParam,
    });
  };

  const selectOrganization = (slug: string) =>
    setParams({ organization: slug, day: null, month: shownMonthParam });

  const selectEvent = ({ startDate }: HomeCalendarSearchEvent) =>
    selectDay(startDate < monthPeriod.from ? monthPeriod.from : startDate);

  return (
    <>
      <HomeCalendar
        events={monthEvents}
        selectedMonth={selectedMonth}
        selectedDay={selectedDay}
        selectedOrganization={selectedOrganization}
        updateSelectedMonth={updateSelectedMonth}
        onSelectDay={selectDay}
        onSelectEvent={selectEvent}
        onSelectOrganization={selectOrganization}
        className="h-full w-full landscape:min-h-96"
      />
      <div className="flex min-h-0 flex-col gap-4 landscape:relative landscape:overflow-y-auto">
        <HomeSummary
          events={listEvents}
          isReady={!isLoading && !error}
          selectedMonth={selectedMonth}
          selectedDay={selectedDay}
          selectedOrganization={selectedOrganization}
        />
        <section
          aria-labelledby="home-organizations-heading"
          className="flex min-h-0 flex-col"
        >
          <h2 id="home-organizations-heading" className="sr-only">
            {dictionary.home_organizations_heading}
          </h2>
          <OrganizationsList
            organizations={organizations}
            events={listEvents}
            isLoading={isLoading}
            error={error}
          />
        </section>
      </div>
    </>
  );
}

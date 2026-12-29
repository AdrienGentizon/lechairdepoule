"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";

import Link from "next/link";
import { useQueryState } from "nuqs";

import { fromMonthParam } from "@cdp/lib/date";
import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import { includesIgnoringAccentsAndCase, removeAccents } from "@cdp/lib/string";
import { SimpleOrganization } from "@cdp/lib/types";
import { FormField, Input, Label } from "@cdp/ui/Form";
import Loader from "@cdp/ui/Loader";
import OrganizationIcon from "@cdp/ui/OrganizationIcon";
import cn from "@cdp/ui/cn";

import useMe from "@/components/auth/useMe";
import { useSearchParamsMonth } from "@/components/event/EventsList";
import useEventsByPeriod, {
  getMonthPeriod,
  isOnDay,
} from "@/components/event/useEventsByPeriod";
import useT from "@/components/i18n/useT";
import OrganizationDayEvents from "@/components/organization/OrganizationDayEvents";
import useSubscriptions from "@/components/subscription/useSubscriptions";
import FavouriteButton from "@/components/ui/FavouriteButton";

const toGroupLetter = (name: string) => {
  const firstCharacter = removeAccents(name).trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(firstCharacter) ? firstCharacter : "#";
};

export default function OrganizationsList({
  organizations,
  searchLabel,
  emptyMessage,
  createLabel,
}: {
  organizations: SimpleOrganization[];
  searchLabel: string;
  emptyMessage: string;
  createLabel: string;
}) {
  const dictionary = useT(dictionaries);
  const organizationTypeLabels = {
    VENUE: dictionary.org_type_venue_label,
    BAND: dictionary.org_type_band_label,
    ARTIST: dictionary.org_type_artist_label,
    BOOKER: dictionary.org_type_booker_label,
    OTHER: dictionary.org_type_other_label,
  };

  const [query, setQuery] = useQueryState("q", { defaultValue: "" });
  const { me } = useMe();
  const { isSubscribed, toggleOrganization, isPending } = useSubscriptions();

  const [selectedDay, setSelectedDay] = useQueryState("day");
  const [selectedMonth] = useSearchParamsMonth();
  const { events, isLoading, error } = useEventsByPeriod(
    getMonthPeriod(
      selectedDay ? fromMonthParam(selectedDay.slice(0, 7)) : selectedMonth,
    ),
  );
  const dayEvents = selectedDay
    ? events.filter((event) => isOnDay(event, selectedDay))
    : [];
  const isLoadingDayEvents = selectedDay !== null && isLoading;
  const dayError = selectedDay ? error : null;
  const toOrganizationDayEvents = (organizationId: string) =>
    dayEvents.filter(({ organization }) => organization.id === organizationId);

  const matchingOrganizations = organizations
    .filter(({ id }) => !selectedDay || toOrganizationDayEvents(id).length > 0)
    .filter(({ name }) => includesIgnoringAccentsAndCase(name, query))
    .toSorted((a, b) => a.name.localeCompare(b.name, "fr"));

  const groupLetters = [
    ...new Set(matchingOrganizations.map(({ name }) => toGroupLetter(name))),
  ].toSorted();

  return (
    <div className="flex min-h-0 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <FormField>
          <Label htmlFor="organizations-search">{searchLabel}</Label>
          <Input
            id="organizations-search"
            type="search"
            value={query}
            onChange={(e) => {
              setSelectedDay(null);
              setQuery(e.target.value || null);
            }}
          />
        </FormField>
        <Link
          href="/organizations?action=create-organization"
          className="ml-auto text-xs"
        >
          {createLabel}
        </Link>
      </div>
      {isLoadingDayEvents && <Loader />}
      {dayError && <p role="alert">{dayError.message}</p>}
      {!isLoadingDayEvents &&
        !dayError &&
        matchingOrganizations.length === 0 && <p>{emptyMessage}</p>}
      <div className="flex flex-col gap-10 overflow-y-auto">
        {groupLetters.map((groupLetter) => (
          <div key={groupLetter}>
            <h3 className="font-courier text-4xl text-purple-400">
              {groupLetter}
            </h3>
            <ul role="list" className="flex flex-col">
              {matchingOrganizations
                .filter(({ name }) => toGroupLetter(name) === groupLetter)
                .map(({ id, slug, name, type }) => {
                  return (
                    <li
                      key={id}
                      className="border-foreground border-b first:border-t"
                    >
                      <div
                        className={cn(
                          "relative flex cursor-pointer items-center gap-2 px-2 py-1 text-left font-medium uppercase transition-colors duration-100 hover:text-purple-300",
                          selectedDay &&
                            "bg-foreground text-background hover:text-purple-500",
                        )}
                      >
                        <Link
                          href={`/organizations/${slug}`}
                          className="inline-flex items-center gap-2 text-balance text-left no-underline after:absolute after:inset-0 hover:text-inherit"
                        >
                          <OrganizationIcon
                            type={type}
                            size={18}
                            className="shrink-0"
                            aria-hidden
                          />
                          {name}
                          <span className="sr-only">
                            , {organizationTypeLabels[type ?? "OTHER"]}
                          </span>
                        </Link>
                        {me && (
                          <FavouriteButton
                            className="relative z-10"
                            checked={isSubscribed(id)}
                            disabled={isPending}
                            onChange={() => toggleOrganization(id)}
                          />
                        )}
                        <ArrowRightIcon
                          className="ml-auto"
                          size={18}
                          aria-hidden
                        />
                      </div>
                      {selectedDay && (
                        <OrganizationDayEvents
                          events={toOrganizationDayEvents(id)}
                        />
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

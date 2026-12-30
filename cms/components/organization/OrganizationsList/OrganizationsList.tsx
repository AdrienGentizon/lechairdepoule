"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";

import Link from "next/link";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import { removeAccents } from "@cdp/lib/string";
import { SimpleEvent, SimpleOrganization } from "@cdp/lib/types";
import Loader from "@cdp/ui/Loader";
import OrganizationIcon from "@cdp/ui/OrganizationIcon";

import useMe from "@/components/auth/useMe";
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
  events,
  isLoading,
  error,
}: {
  organizations: SimpleOrganization[];
  events: SimpleEvent[];
  isLoading: boolean;
  error: Error | null;
}) {
  const dictionary = useT(dictionaries);
  const organizationTypeLabels = {
    VENUE: dictionary.org_type_venue_label,
    BAND: dictionary.org_type_band_label,
    ARTIST: dictionary.org_type_artist_label,
    BOOKER: dictionary.org_type_booker_label,
    OTHER: dictionary.org_type_other_label,
  };

  const { me } = useMe();
  const { isSubscribed, toggleOrganization, isPending } = useSubscriptions();

  const toOrganizationEvents = (organizationId: string) =>
    events.filter(({ organization }) => organization.id === organizationId);

  const matchingOrganizations = organizations
    .filter(({ id }) => toOrganizationEvents(id).length > 0)
    .toSorted((a, b) => a.name.localeCompare(b.name, "fr"));

  const groupLetters = [
    ...new Set(matchingOrganizations.map(({ name }) => toGroupLetter(name))),
  ].toSorted();

  return (
    <div className="flex min-h-0 flex-col gap-4">
      {isLoading && <Loader />}
      {error && <p role="alert">{error.message}</p>}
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
                      <div className="bg-foreground text-background relative flex cursor-pointer items-center gap-2 px-2 py-1 text-left font-medium uppercase transition-colors duration-100 hover:text-purple-500">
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
                      <OrganizationDayEvents
                        events={toOrganizationEvents(id)}
                      />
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

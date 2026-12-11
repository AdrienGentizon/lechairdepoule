"use client";

import { useState } from "react";

import Link from "next/link";
import { useQueryState } from "nuqs";

import { getReferenceDates } from "@cdp/lib/date";
import { SimpleOrganization } from "@cdp/lib/types";
import { FormField, Input, Label } from "@cdp/ui/Form";
import cn from "@cdp/ui/cn";

import OrganizationUpcomingEvents from "@/components/organization/OrganizationUpcomingEvents";

const foldAccents = (value: string) =>
  value.normalize("NFD").replace(/\p{Diacritic}/gu, "");

const toSearchable = (value: string) => foldAccents(value).trim().toLowerCase();

const toGroupLetter = (name: string) => {
  const firstCharacter = foldAccents(name).trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(firstCharacter) ? firstCharacter : "#";
};

const toDateParam = (date: Date) => date.toISOString().slice(0, 10);

const getUpcomingPeriod = () => {
  const { today } = getReferenceDates();
  const inTwoDays = new Date(today);
  inTwoDays.setUTCDate(today.getUTCDate() + 2);
  return { from: toDateParam(today), to: toDateParam(inTwoDays) };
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
  const [query, setQuery] = useState("");
  const [selectedOrganizationId, setSelectedOrganizationId] =
    useQueryState("organization");

  const upcomingPeriod = getUpcomingPeriod();

  const matchingOrganizations = organizations
    .filter(({ name }) => toSearchable(name).includes(toSearchable(query)))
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
            onChange={(e) => setQuery(e.target.value)}
          />
        </FormField>
        <Link href="/organizations?dialog=create" className="ml-auto text-xs">
          {createLabel}
        </Link>
      </div>
      {matchingOrganizations.length === 0 && <p>{emptyMessage}</p>}
      <div className="flex flex-col gap-10 overflow-y-auto">
        {groupLetters.map((groupLetter) => (
          <div key={groupLetter}>
            <h3 className="font-courier text-4xl text-purple-400">
              {groupLetter}
            </h3>
            <ul role="list" className="flex flex-col">
              {matchingOrganizations
                .filter(({ name }) => toGroupLetter(name) === groupLetter)
                .map(({ id, slug, name }) => {
                  const isSelected = id === selectedOrganizationId;
                  return (
                    <li
                      key={id}
                      className="border-foreground border-b first:border-t"
                    >
                      <button
                        type="button"
                        className={cn(
                          "w-full cursor-pointer py-2 pr-4 text-left font-light uppercase transition-colors duration-100 hover:text-purple-400",
                          isSelected && "bg-foreground text-background px-2",
                        )}
                        aria-pressed={isSelected}
                        onClick={() =>
                          setSelectedOrganizationId(isSelected ? null : id)
                        }
                      >
                        {name}
                      </button>
                      {isSelected && (
                        <OrganizationUpcomingEvents
                          organizationId={id}
                          organizationSlug={slug}
                          from={upcomingPeriod.from}
                          to={upcomingPeriod.to}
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

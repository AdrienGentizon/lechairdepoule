"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import Button from "@cdp/ui/Button";

import useT from "@/components/i18n/useT";

export type OrganizationTypeChoice =
  "VENUE" | "BAND" | "ARTIST" | "BOOKER" | "OTHER";

export default function SelectOrganizationType({
  onSelect,
}: {
  onSelect: (type: OrganizationTypeChoice) => void;
}) {
  const dictionary = useT(dictionaries);

  const organizationTypes = [
    {
      value: "VENUE",
      label: dictionary.org_type_venue_label,
      description: dictionary.org_type_venue_description,
    },
    {
      value: "BAND",
      label: dictionary.org_type_band_label,
      description: dictionary.org_type_band_description,
    },
    {
      value: "ARTIST",
      label: dictionary.org_type_artist_label,
      description: dictionary.org_type_artist_description,
    },
    {
      value: "BOOKER",
      label: dictionary.org_type_booker_label,
      description: dictionary.org_type_booker_description,
    },
    {
      value: "OTHER",
      label: dictionary.org_type_other_label,
      description: dictionary.org_type_other_description,
    },
  ] satisfies {
    value: OrganizationTypeChoice;
    label: string;
    description: string;
  }[];

  return (
    <form
      className="flex flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const input = new FormData(e.currentTarget).get("organization_type");
        const selectedType = organizationTypes.find(
          ({ value }) => value === input,
        );
        if (!selectedType) return;
        onSelect(selectedType.value);
      }}
    >
      <fieldset className="flex flex-col py-4">
        <legend className="sr-only">{dictionary.org_type_legend}</legend>
        {organizationTypes.map((type) => (
          <div
            key={type.value}
            className="grid grid-cols-[auto_1fr] gap-4 border-b border-neutral-500 py-2 last:border-b-0"
          >
            <input
              id={`organization-type-${type.value}`}
              name="organization_type"
              value={type.value}
              type="radio"
              className="cursor-pointer accent-purple-300"
              defaultChecked={type.value === "VENUE"}
              aria-describedby={`organization-type-${type.value}-description`}
            />
            <label
              htmlFor={`organization-type-${type.value}`}
              className="flex cursor-pointer flex-col"
            >
              <span className="font-bold">{type.label}</span>
              <span
                id={`organization-type-${type.value}-description`}
                className="font-courier text-sm font-light"
              >
                {type.description}
              </span>
            </label>
          </div>
        ))}
      </fieldset>
      <footer className="text-right">
        <Button type="submit">
          {dictionary.org_type_continue}
          <ArrowRightIcon size={18} aria-hidden />
        </Button>
      </footer>
    </form>
  );
}

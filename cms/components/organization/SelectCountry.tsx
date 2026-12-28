"use client";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import { SelectField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";

export default function SelectCountry({
  defaultValue,
}: {
  defaultValue?: string;
}) {
  const dictionary = useT(dictionaries);

  return (
    <SelectField
      id="country"
      label={dictionary.country_label}
      name="country"
      required
      defaultValue={defaultValue ?? "FR"}
    >
      {Object.entries(dictionary.countries).map(([code, label]) => (
        <option key={code} value={code}>
          {label}
        </option>
      ))}
    </SelectField>
  );
}

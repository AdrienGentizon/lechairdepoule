"use client";

import { Label } from "@cdp/ui/Form";

const countries = [
  { code: "FR", label: "France" },
  { code: "BE", label: "Belgique" },
  { code: "CH", label: "Suisse" },
  { code: "LU", label: "Luxembourg" },
  { code: "DE", label: "Allemagne" },
  { code: "ES", label: "Espagne" },
  { code: "IT", label: "Italie" },
  { code: "GB", label: "Royaume-Uni" },
];

export default function SelectCountry({
  defaultValue,
}: {
  defaultValue?: string;
}) {
  return (
    <div className="flex flex-col">
      <Label htmlFor="country">
        Pays<span aria-hidden>*</span>
      </Label>
      <select
        id="country"
        name="country"
        required
        defaultValue={defaultValue ?? "FR"}
        className="font-courier border-foreground bg-background w-full rounded-sm border px-2 py-1"
      >
        {countries.map(({ code, label }) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

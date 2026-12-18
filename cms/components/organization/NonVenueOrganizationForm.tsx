"use client";

import {
  CircleNotchIcon,
  FloppyDiskBackIcon,
  MapPinAreaIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import formsDictionaries from "@cdp/lib/i18n/dictionaries/forms";
import Button from "@cdp/ui/Button";
import { InputField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import SelectCountry from "@/components/organization/SelectCountry";
import { OrganizationTypeChoice } from "@/components/organization/SelectOrganizationType";
import { Organization } from "@/lib/types";
import {
  NonVenueOrganizationInput,
  NonVenueOrganizationInputSchema,
  frErrorMap,
} from "@/lib/validation";

export default function NonVenueOrganizationForm({
  type,
  defaultValue,
  submitLabel,
  isPending,
  errors: errorsFromProps,
  onResetErrors,
  onSubmit,
}: {
  type: Exclude<OrganizationTypeChoice, "VENUE">;
  defaultValue?: Organization;
  submitLabel: string;
  isPending: boolean;
  errors?: Partial<Record<keyof NonVenueOrganizationInput, string[]>>;
  onResetErrors?: () => void;
  onSubmit: (inputs: NonVenueOrganizationInput) => void;
}) {
  const formDictionary = useT(formsDictionaries);

  const [localErrors, setLocalErrors] = useState<
    Partial<Record<keyof NonVenueOrganizationInput, string[]>>
  >({});
  const errors = { ...localErrors, ...errorsFromProps };

  function resetError(field: keyof NonVenueOrganizationInput) {
    setLocalErrors((prev) => ({ ...prev, [field]: undefined }));
    onResetErrors?.();
  }

  return (
    <form
      className="flex w-full flex-col"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        const parsedInputs = NonVenueOrganizationInputSchema.safeParse(
          Object.fromEntries(new FormData(e.currentTarget).entries()),
          { error: frErrorMap },
        );

        if (!parsedInputs.success) {
          return setLocalErrors(z.flattenError(parsedInputs.error).fieldErrors);
        }

        if (
          defaultValue &&
          parsedInputs.data.slug !== defaultValue.slug &&
          !window.confirm(formDictionary.org_slug_confirm)
        ) {
          return;
        }

        onSubmit(parsedInputs.data);
      }}
    >
      <InputField
        label="Nom"
        id="name"
        name="name"
        required
        placeholder="Mon orga"
        defaultValue={defaultValue?.name}
        errors={errors.name}
        onResetError={() => resetError("name")}
      />
      {defaultValue && (
        <InputField
          label="Adresse de la page"
          id="slug"
          name="slug"
          required
          defaultValue={defaultValue.slug}
          errors={errors.slug}
          onResetError={() => resetError("slug")}
        />
      )}
      <input
        type="hidden"
        name="description"
        value={defaultValue?.description ?? ""}
      />
      <input type="hidden" name="type" value={type} />

      <div className="rounded border border-neutral-500 bg-neutral-800 p-2">
        <p className="inline-flex items-center gap-1 text-sm text-neutral-200">
          <MapPinAreaIcon size={16} aria-hidden />
          Pour proposer vos événements aux gens du coin.
        </p>
        <SelectCountry defaultValue={defaultValue?.location?.country} />
        <div className="grid grid-cols-[1fr_2fr] gap-4">
          <InputField
            label="Code postal"
            id="zipcode"
            name="zipcode"
            autoComplete="postal-code"
            required
            placeholder="75"
            defaultValue={defaultValue?.location?.zipcode ?? undefined}
            errors={errors.zipcode}
            onResetError={() => resetError("zipcode")}
          />
          <InputField
            label="Ville"
            id="city"
            name="city"
            autoComplete="address-level2"
            required
            placeholder="La capitale"
            defaultValue={defaultValue?.location?.city}
            errors={errors.city}
            onResetError={() => resetError("city")}
          />
        </div>
      </div>

      <footer className="pt-8 text-right">
        <Button type="submit" className="w-full" aria-disabled={isPending}>
          {isPending ? (
            <CircleNotchIcon
              size={18}
              aria-hidden
              className="motion-safe:animate-spin"
            />
          ) : (
            <FloppyDiskBackIcon size={18} aria-hidden />
          )}
          {submitLabel}
        </Button>
      </footer>
    </form>
  );
}

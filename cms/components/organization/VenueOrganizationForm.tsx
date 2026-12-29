"use client";

import { CircleNotchIcon, FloppyDiskBackIcon } from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import formsDictionaries from "@cdp/lib/i18n/dictionaries/forms";
import { Organization } from "@cdp/lib/types";
import Button from "@cdp/ui/Button";
import { InputField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import AdvancedLocationInput from "@/components/location/AdvancedLocationInput";
import toLocationErrors from "@/components/location/toLocationErrors";
import {
  LocationInput,
  VenueOrganizationInput,
  VenueOrganizationInputSchema,
  frErrorMap,
} from "@/lib/validation";

export default function VenueOrganizationForm({
  defaultValue,
  submitLabel,
  isPending,
  errors: errorsFromProps,
  onResetErrors,
  onSubmit,
}: {
  defaultValue?: Organization;
  submitLabel: string;
  isPending: boolean;
  errors?: Partial<Record<keyof VenueOrganizationInput, string[]>>;
  onResetErrors?: () => void;
  onSubmit: (inputs: VenueOrganizationInput) => void;
}) {
  const formDictionary = useT(formsDictionaries);
  const [location, setLocation] = useState<LocationInput | null>(null);
  const [locationErrors, setLocationErrors] = useState<
    Partial<ReturnType<typeof toLocationErrors>>
  >({});
  const [localErrors, setLocalErrors] = useState<
    Partial<Record<keyof VenueOrganizationInput, string[]>>
  >({});
  const errors = { ...localErrors, ...errorsFromProps };

  function resetError(field: keyof VenueOrganizationInput) {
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

        const parsedInputs = VenueOrganizationInputSchema.safeParse(
          {
            ...Object.fromEntries(new FormData(e.currentTarget).entries()),
            location,
          },
          { error: frErrorMap },
        );

        if (!parsedInputs.success) {
          setLocationErrors(toLocationErrors(parsedInputs.error.issues));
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
      <input type="hidden" name="type" value="VENUE" />

      <AdvancedLocationInput
        errors={{ venue: errors.location, ...locationErrors }}
        onResetError={() => {
          resetError("location");
          setLocationErrors({});
        }}
        onChange={setLocation}
      />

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

"use client";

import {
  BuildingsIcon,
  CircleNotchIcon,
  FloppyDiskBackIcon,
  MapPinAreaIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import formsDictionaries from "@cdp/lib/i18n/dictionaries/forms";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Organization } from "@cdp/lib/types";
import Button from "@cdp/ui/Button";
import { InputField } from "@cdp/ui/Form";
import cn from "@cdp/ui/cn";

import Map from "@/components/Map/Map";
import useT from "@/components/i18n/useT";
import {
  OrganizationUpdateInput,
  OrganizationUpdateInputSchema,
  frErrorMap,
} from "@/lib/validation";

export default function UpdateOrganizationForm({
  defaultValue,
  submitLabel,
  isPending,
  errors: errorsFromProps,
  onResetErrors,
  isDeletePending,
  onDelete,
  onSubmit,
}: {
  defaultValue?: Organization;
  submitLabel: string;
  isPending: boolean;
  errors?: Partial<Record<keyof OrganizationUpdateInput, string[]>>;
  onResetErrors?: () => void;
  isDeletePending?: boolean;
  onDelete?: () => void;
  onSubmit: (inputs: OrganizationUpdateInput) => void;
}) {
  const dictionary = useT(dictionaries);
  const formDictionary = useT(formsDictionaries);

  const [localErrors, setLocalErrors] = useState<
    Partial<Record<keyof OrganizationUpdateInput, string[]>>
  >({});
  const errors = { ...localErrors, ...errorsFromProps };

  function resetError(field: keyof OrganizationUpdateInput) {
    setLocalErrors((prev) => ({ ...prev, [field]: undefined }));
    onResetErrors?.();
  }

  return (
    <form
      className="flex flex-col overflow-y-auto"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        const parsedInputs = OrganizationUpdateInputSchema.safeParse(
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
      <div className="relative flex flex-col gap-4 overflow-y-auto pb-2">
        <div className="rounded border border-neutral-500 bg-neutral-800 p-2">
          <p className="inline-flex w-full items-center gap-1 text-sm text-neutral-200">
            <BuildingsIcon size={20} aria-hidden />
            Pour bien identifier votre orga.
          </p>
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
              hint={`C'est ce qui s'affichera dans l'url de votre page`}
              errors={errors.slug}
              onResetError={() => resetError("slug")}
            />
          )}
          <input
            type="hidden"
            name="description"
            value={defaultValue?.description ?? ""}
          />
        </div>

        {defaultValue?.location && (
          <div className="rounded border border-neutral-500 bg-neutral-800 p-2">
            <p className="inline-flex w-full items-center gap-1 text-sm text-neutral-200">
              <MapPinAreaIcon size={20} aria-hidden />
              {formDictionary.org_location_readonly}
            </p>
            <div className="grid grid-cols-[1fr_2fr] gap-4">
              <InputField
                label="Code postal"
                id="zipcode"
                value={defaultValue.location.zipcode ?? ""}
                readOnly
              />
              <InputField
                label="Ville"
                id="city"
                value={defaultValue.location.city}
                readOnly
              />
            </div>
            {defaultValue.location.street && (
              <InputField
                label="Rue"
                id="street"
                value={defaultValue.location.street}
                readOnly
              />
            )}
            {defaultValue.location.coordinates && (
              <Map
                className="mt-2 h-96 w-full"
                center={defaultValue.location.coordinates}
                zoom={18}
                features={[
                  {
                    id: defaultValue.id,
                    coordinates: defaultValue.location.coordinates,
                  },
                ]}
                disabled={{ interactions: true }}
              />
            )}
          </div>
        )}
      </div>
      <footer
        className={cn("grid grid-cols-1 gap-2 pt-2", onDelete && "grid-cols-2")}
      >
        {onDelete && (
          <Button
            type="button"
            variant="danger"
            disabled={isDeletePending}
            onClick={onDelete}
          >
            {isDeletePending ? (
              <CircleNotchIcon
                size={18}
                aria-hidden
                className="motion-safe:animate-spin"
              />
            ) : (
              <TrashIcon size={18} aria-hidden />
            )}
            {dictionary.organization_delete}
          </Button>
        )}
        <Button
          type="submit"
          variant="secondary"
          className="w-full"
          aria-disabled={isPending}
        >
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

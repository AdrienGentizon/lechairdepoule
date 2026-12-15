"use client";

import {
  BuildingsIcon,
  CircleNotchIcon,
  FloppyDiskBackIcon,
  MapPinAreaIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import formsDictionaries from "@cdp/lib/i18n/dictionaries/forms";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Location } from "@cdp/lib/types";
import Button, { buttonClassName } from "@cdp/ui/Button";
import { HintOrErrorMessage, InputField, Label } from "@cdp/ui/Form";
import cn from "@cdp/ui/cn";

import Map from "@/components/Map/Map";
import useT from "@/components/i18n/useT";
import LocationSuggestionsDialog from "@/components/organization/LocationSuggestionsDialog";
import SelectCountry from "@/components/organization/SelectCountry";
import useSearchLocations from "@/components/organization/hooks/useSearchLocations";
import { Organization } from "@/lib/types";
import { OrganizationInput, OrganizationInputSchema } from "@/lib/validation";
import { frErrorMap } from "@/lib/validation";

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
  errors?: Partial<Record<keyof OrganizationInput, string[]>>;
  onResetErrors?: () => void;
  isDeletePending?: boolean;
  onDelete?: () => void;
  onSubmit: (inputs: OrganizationInput) => void;
}) {
  const dictionary = useT(dictionaries);
  const formDictionary = useT(formsDictionaries);
  const [showStreetField, setShowStreetField] = useState(
    Boolean(defaultValue?.street),
  );

  const [localErrors, setLocalErrors] = useState<
    Partial<Record<keyof OrganizationInput, string[]>>
  >({});
  const errors = { ...localErrors, ...errorsFromProps };

  const [inputsToConfirm, setInputsToConfirm] =
    useState<OrganizationInput | null>(null);
  const {
    searchLocations,
    locations,
    error: searchError,
    isPending: isSearchPending,
    reset: resetSearch,
  } = useSearchLocations();

  function resetError(field: keyof OrganizationInput) {
    setLocalErrors((prev) => ({ ...prev, [field]: undefined }));
    onResetErrors?.();
  }

  function closeLocationSuggestions() {
    setInputsToConfirm(null);
    resetSearch();
  }

  function submitWithLocation(location: Location) {
    if (!inputsToConfirm) return;
    onSubmit({
      ...inputsToConfirm,
      zipcode: location.zipcode ?? inputsToConfirm.zipcode,
      city: location.city ?? inputsToConfirm.city,
      coordinates: location.coordinates,
    });
    closeLocationSuggestions();
  }

  function submitWithoutLocation() {
    if (!inputsToConfirm) return;
    onSubmit({ ...inputsToConfirm, coordinates: null });
    closeLocationSuggestions();
  }

  return (
    <form
      className="flex flex-col overflow-y-auto"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        const parsedInputs = OrganizationInputSchema.safeParse(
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

        const hasAddressChanged =
          !defaultValue ||
          parsedInputs.data.country !== defaultValue.country ||
          parsedInputs.data.zipcode !== defaultValue.zipcode ||
          parsedInputs.data.city !== defaultValue.city ||
          parsedInputs.data.street !== defaultValue.street;

        if (!hasAddressChanged) {
          return onSubmit({
            ...parsedInputs.data,
            coordinates: defaultValue.coordinates,
          });
        }

        setInputsToConfirm(parsedInputs.data);
        searchLocations({
          q: [parsedInputs.data.street, parsedInputs.data.city]
            .filter(Boolean)
            .join(" "),
          country: parsedInputs.data.country,
          zipcode: parsedInputs.data.zipcode,
          precision: parsedInputs.data.street ? "address" : "city",
        });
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

          <div className="flex flex-col">
            <Label htmlFor="type">
              Type<span aria-hidden>*</span>
            </Label>
            <select
              id="type"
              name="type"
              required
              defaultValue={defaultValue?.type ?? "VENUE"}
              aria-describedby="hints--type errors--type"
              aria-invalid={(errors.type ?? []).length > 0}
              onChange={() => resetError("type")}
              className="font-courier border-foreground bg-background w-full rounded-sm border px-2 py-1"
            >
              <option value="VENUE">Lieu</option>
              <option value="BAND">Groupe</option>
              <option value="ARTIST">Artiste</option>
              <option value="BOOKER">Booker</option>
              <option value="OTHER">Autre</option>
            </select>
            <HintOrErrorMessage id="type" errors={errors.type ?? []} />
          </div>
        </div>

        <div className="rounded border border-neutral-500 bg-neutral-800 p-2">
          <p className="inline-flex w-full items-center gap-1 text-sm text-neutral-200">
            <MapPinAreaIcon size={20} aria-hidden />
            Pour proposer vos événements aux gens du coin.
          </p>
          <SelectCountry defaultValue={defaultValue?.country} />
          <div className="grid grid-cols-[1fr_2fr] gap-4">
            <InputField
              label="Code postal"
              id="zipcode"
              name="zipcode"
              autoComplete="postal-code"
              required
              placeholder="75"
              defaultValue={defaultValue?.zipcode}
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
              defaultValue={defaultValue?.city}
              errors={errors.city}
              onResetError={() => resetError("city")}
            />
          </div>
          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              showStreetField && "grid-cols-[1fr_auto]",
            )}
          >
            {showStreetField && (
              <InputField
                label="Rue"
                id="street"
                name="street"
                autoComplete="street-address"
                autoFocus={!defaultValue?.street}
                defaultValue={defaultValue?.street ?? ""}
                errors={errors.street}
                onResetError={() => resetError("street")}
              />
            )}

            <button
              type="button"
              className={
                showStreetField
                  ? "cursor-pointer"
                  : buttonClassName({ variant: "secondary" })
              }
              onClick={() => setShowStreetField((prev) => !prev)}
            >
              {showStreetField ? (
                <>
                  <TrashIcon size={20} className="text-red-500" aria-hidden />
                  <span className="sr-only">Retirer la rue</span>
                </>
              ) : (
                <>
                  <PlusCircleIcon size={18} aria-hidden />
                  Préciser une rue
                </>
              )}
            </button>
          </div>
          {defaultValue?.coordinates && (
            <Map
              className="mt-2 h-96 w-full"
              center={defaultValue.coordinates}
              zoom={18}
              features={[
                { id: defaultValue.id, coordinates: defaultValue.coordinates },
              ]}
              disabled={{ interactions: true }}
            />
          )}
        </div>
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
      <LocationSuggestionsDialog
        open={inputsToConfirm !== null}
        isPending={isSearchPending}
        locations={locations}
        error={searchError}
        onConfirm={submitWithLocation}
        onSkip={submitWithoutLocation}
        onClose={closeLocationSuggestions}
      />
    </form>
  );
}

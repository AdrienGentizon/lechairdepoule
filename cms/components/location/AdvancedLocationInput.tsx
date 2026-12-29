"use client";

import { Combobox } from "@base-ui/react";
import {
  CircleNotchIcon,
  MagnifyingGlassIcon,
  SealCheckIcon,
  XIcon,
} from "@phosphor-icons/react";

import { useEffect, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import { Location, LocationSearchResult } from "@cdp/lib/types";
import useDebouncedValue from "@cdp/lib/useDebouncedValue";
import {
  HintOrErrorMessage,
  InputField,
  Label,
  inputClassName,
} from "@cdp/ui/Form";
import cn from "@cdp/ui/cn";

import useT from "@/components/i18n/useT";
import useLocationDetails from "@/components/location/hooks/useLocationDetails";
import useSearchLocations from "@/components/location/hooks/useSearchLocations";
import { LocationInput } from "@/lib/validation";

const MIN_QUERY_LENGTH = 4;
const SEARCH_DELAY_IN_MS = 500;

type ManualLocation = {
  name: string;
  street: string;
  zipcode: string;
  city: string;
};

function toLabel(result: LocationSearchResult) {
  if (result.source === "provider") return result.name;
  return result.name ?? result.street ?? result.city;
}

function toDescription(result: LocationSearchResult) {
  if (result.source === "provider") return result.description;
  return [result.street, result.zipcode, result.city]
    .filter(Boolean)
    .join(", ");
}

function toKey(result: LocationSearchResult) {
  return result.source === "db" ? `db:${result.id}` : `provider:${result.gid}`;
}

function toManualInput(manual: ManualLocation): LocationInput {
  return {
    source: "manual",
    name: manual.name,
    street: manual.street,
    zipcode: manual.zipcode,
    city: manual.city,
    country: "fr",
    coordinates: null,
    provider: null,
  };
}

export default function AdvancedLocationInput({
  defaultValue,
  defaultLocation,
  errors = {},
  onResetError,
  onChange,
}: {
  defaultValue?: {
    location: {
      name: string;
    };
  };
  defaultLocation?: (Location & { id: string }) | null;
  errors?: Partial<
    Record<"venue" | "name" | "street" | "zipcode" | "city", string[]>
  >;
  onResetError?: () => void;
  onChange: (location: LocationInput | null) => void;
}) {
  const dictionary = useT(dictionaries);
  const [selected, setSelected] = useState<LocationSearchResult | null>(
    defaultLocation ? { source: "db", ...defaultLocation } : null,
  );
  const [inputValue, setInputValue] = useState(
    selected ? toLabel(selected) : (defaultValue?.location.name ?? ""),
  );
  const [picked, setPicked] = useState<Location | null>(
    defaultLocation ?? null,
  );
  const [manual, setManual] = useState<ManualLocation | null>(null);
  const debouncedInputValue = useDebouncedValue(inputValue, SEARCH_DELAY_IN_MS);
  const {
    searchLocations,
    results,
    error: searchError,
    isPending,
    reset,
  } = useSearchLocations();
  const {
    getLocationDetails,
    error: detailsError,
    isPending: isGettingDetails,
    reset: resetDetails,
  } = useLocationDetails();

  const isQueryLongEnough = inputValue.trim().length >= MIN_QUERY_LENGTH;
  const isWaitingForResults =
    !selected &&
    isQueryLongEnough &&
    (isPending || debouncedInputValue !== inputValue);
  const hasNoResult =
    !selected &&
    isQueryLongEnough &&
    !isWaitingForResults &&
    results !== undefined &&
    results.length === 0;

  const searchErrors = [
    ...(errors.venue ?? []),
    ...(searchError ? [dictionary.location_search_failed] : []),
    ...(detailsError ? [dictionary.location_incomplete] : []),
  ];

  const statusMessage = isWaitingForResults
    ? dictionary.location_searching
    : isGettingDetails
      ? dictionary.location_getting_details
      : hasNoResult
        ? dictionary.location_no_result
        : "";

  useEffect(() => {
    if (selected || debouncedInputValue.trim().length < MIN_QUERY_LENGTH) {
      reset();
      return;
    }
    searchLocations({ q: debouncedInputValue, country: "fr" });
  }, [debouncedInputValue, selected, searchLocations, reset]);

  function select(result: LocationSearchResult | null) {
    setSelected(result);
    setPicked(null);
    resetDetails();
    onChange(null);
    if (!result) return;

    if (result.source === "provider") {
      getLocationDetails(
        { gid: result.gid },
        {
          onSuccess: (location) => {
            setPicked(location);
            onChange({
              source: "provider",
              ...location,
              name: location.name ?? result.name,
              provider: "stadia.api-eu",
            });
          },
        },
      );
      return;
    }

    const { source: _source, id, ...location } = result;
    setPicked(location);
    onChange({ source: "db", id });
  }

  function clearPicked() {
    select(null);
    setInputValue("");
    onResetError?.();
  }

  function startCreate() {
    const nextManual = {
      name: inputValue.trim(),
      street: "",
      zipcode: "",
      city: "",
    };
    select(null);
    setManual(nextManual);
    onChange(toManualInput(nextManual));
  }

  function backToSearch() {
    setManual(null);
    onChange(null);
    onResetError?.();
  }

  function updateManual(nextManual: ManualLocation) {
    setManual(nextManual);
    onChange(toManualInput(nextManual));
    onResetError?.();
  }

  if (manual) {
    return (
      <div className="flex flex-col">
        <input type="hidden" name="venue" value={manual.name} />
        <InputField
          label={dictionary.location_create_name_label}
          id="location_name"
          value={manual.name}
          errors={errors.name}
          onChange={(e) => updateManual({ ...manual, name: e.target.value })}
        />
        <div className="grid grid-cols-[1fr_2fr] gap-x-2">
          <InputField
            label={dictionary.location_zipcode_label}
            id="location_zipcode"
            value={manual.zipcode}
            errors={errors.zipcode}
            onChange={(e) =>
              updateManual({ ...manual, zipcode: e.target.value })
            }
          />
          <InputField
            label={dictionary.location_city_label}
            id="location_city"
            value={manual.city}
            errors={errors.city}
            onChange={(e) => updateManual({ ...manual, city: e.target.value })}
          />
        </div>
        <InputField
          label={dictionary.location_street_label}
          id="location_street"
          value={manual.street}
          errors={errors.street}
          onChange={(e) => updateManual({ ...manual, street: e.target.value })}
        />
        <button
          type="button"
          className="self-start text-sm underline"
          onClick={backToSearch}
        >
          {dictionary.location_back_to_search}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <Combobox.Root
        items={results ?? []}
        filter={null}
        openOnInputClick={false}
        value={selected}
        onValueChange={select}
        inputValue={inputValue}
        onInputValueChange={(nextInputValue, details) => {
          setInputValue(nextInputValue);
          if (details.reason === "input-change") {
            select(null);
            onResetError?.();
          }
        }}
        itemToStringLabel={toLabel}
        isItemEqualToValue={(a, b) => toKey(a) === toKey(b)}
      >
        <Label htmlFor="venue">{dictionary.location_label}</Label>
        <div className="relative w-full">
          <Combobox.Input
            id="venue"
            name="venue"
            autoComplete="off"
            placeholder={dictionary.location_search_placeholder}
            aria-describedby="hints--venue errors--venue"
            aria-invalid={searchErrors.length > 0}
            aria-busy={isWaitingForResults}
            className={inputClassName("pr-10")}
          />
          <div className="text-background absolute inset-y-0 right-0 flex items-center rounded-r bg-neutral-100 px-2">
            {isWaitingForResults ? (
              <CircleNotchIcon
                size={18}
                aria-hidden
                className="motion-safe:animate-spin"
              />
            ) : (
              <MagnifyingGlassIcon size={18} aria-hidden />
            )}
          </div>
        </div>
        <Combobox.Portal>
          <Combobox.Positioner side="bottom" align="start" sideOffset={8}>
            <Combobox.Popup className="w-(--anchor-width) max-h-64 overflow-y-auto rounded-sm border border-neutral-300 bg-white text-neutral-950">
              <Combobox.Status
                aria-live="off"
                className="px-2 py-1 text-sm text-neutral-600 empty:hidden"
              >
                {isWaitingForResults ? dictionary.location_searching : null}
              </Combobox.Status>
              <Combobox.Empty
                aria-live="off"
                className="px-2 py-1 text-sm text-neutral-600 empty:hidden"
              >
                {hasNoResult ? dictionary.location_no_result : null}
              </Combobox.Empty>
              <Combobox.List className="py-1 empty:hidden">
                {(result: LocationSearchResult) => (
                  <Combobox.Item
                    key={toKey(result)}
                    value={result}
                    className="data-highlighted:bg-neutral-200 flex cursor-pointer flex-col px-2 py-1 text-sm"
                  >
                    <span className="flex items-center gap-1">
                      {toLabel(result)}
                      {result.source === "db" && (
                        <SealCheckIcon size={14} weight="fill" aria-hidden />
                      )}
                    </span>
                    <span className="text-neutral-600">
                      {toDescription(result)}
                    </span>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <p role="status" className="sr-only">
        {statusMessage}
      </p>
      {isGettingDetails && (
        <p aria-hidden className="text-sm text-neutral-400">
          {dictionary.location_getting_details}
        </p>
      )}
      <HintOrErrorMessage id="venue" errors={searchErrors} />
      {picked && (
        <div
          className={cn(
            "relative rounded bg-neutral-50 px-3 pb-4 pt-1 text-neutral-900",
            picked && "mb-2",
          )}
        >
          <button
            type="button"
            className="absolute right-2 top-2 cursor-pointer opacity-70 transition-opacity hover:opacity-100"
            onClick={clearPicked}
          >
            <XIcon size={16} aria-hidden />
            <span className="sr-only">{dictionary.location_clear}</span>
          </button>
          <InputField
            label={dictionary.location_name_label}
            id="location_name"
            value={picked.name ?? ""}
            variant="secondary"
            readOnly
          />
          <div className="grid grid-cols-[1fr_2fr] gap-x-2">
            <InputField
              label={dictionary.location_zipcode_label}
              id="location_zipcode"
              value={picked.zipcode ?? ""}
              variant="secondary"
              readOnly
            />
            <InputField
              label={dictionary.location_city_label}
              id="location_city"
              value={picked.city}
              variant="secondary"
              readOnly
            />
          </div>
          <InputField
            label={dictionary.location_street_label}
            id="location_street"
            value={picked.street ?? ""}
            variant="secondary"
            readOnly
          />
        </div>
      )}
      {!picked && (
        <button
          type="button"
          className="mt-2 self-end text-xs text-purple-300 underline"
          onClick={startCreate}
        >
          {dictionary.location_create_link}
        </button>
      )}
    </div>
  );
}

"use client";

import { CircleNotchIcon } from "@phosphor-icons/react";

import { useState } from "react";

import { Location } from "@cdp/lib/types";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";

function toZipcodeAndCity(location: Location) {
  return `${location.zipcode ?? ""} - ${location.city ?? ""}`;
}

function autoPickedFirstThenByZipcode(locations: Location[]) {
  const [autoPicked, ...others] = locations;
  return [
    autoPicked,
    ...others.sort((a, b) =>
      toZipcodeAndCity(a).localeCompare(toZipcodeAndCity(b)),
    ),
  ];
}

function Suggestions({
  locations: locationsFromProps,
  onConfirm,
}: {
  locations: Location[];
  onConfirm: (location: Location) => void;
}) {
  const [locations] = useState(() =>
    autoPickedFirstThenByZipcode([...locationsFromProps]),
  );
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="relative flex flex-col gap-2 overflow-y-auto">
        <legend className="sr-only">Adresses proposées</legend>
        {locations.map((location, index) => (
          <label
            key={`${toZipcodeAndCity(location)}-${location.name}-${index}`}
            className="has-checked:border-white has-checked:bg-neutral-800 flex cursor-pointer items-start gap-2 rounded border border-neutral-500 p-2"
          >
            <input
              type="radio"
              name="location"
              className="mt-1"
              checked={index === selectedIndex}
              onChange={() => setSelectedIndex(index)}
            />
            <span className="flex flex-col text-sm">
              {toZipcodeAndCity(location)}
              {location.name !== location.city && (
                <span className="text-neutral-400">{location.name}</span>
              )}
            </span>
          </label>
        ))}
      </fieldset>
      <Button onClick={() => onConfirm(locations[selectedIndex])}>
        Confirmer cette adresse
      </Button>
    </div>
  );
}

export default function LocationSuggestionsDialog({
  open,
  isPending,
  locations,
  error,
  onConfirm,
  onSkip,
  onClose,
}: {
  open: boolean;
  isPending: boolean;
  locations: Location[] | undefined;
  error: Error | null;
  onConfirm: (location: Location) => void;
  onSkip: () => void;
  onClose: () => void;
}) {
  const hasLocations = locations !== undefined && locations.length > 0;

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <Dialog.Content>
        <Dialog.Title>Confirmez votre adresse</Dialog.Title>
        {isPending && (
          <CircleNotchIcon
            size={24}
            aria-label="Recherche en cours"
            className="motion-safe:animate-spin"
          />
        )}
        {hasLocations && (
          <Suggestions locations={locations} onConfirm={onConfirm} />
        )}
        {!isPending && !hasLocations && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-neutral-200">
              {error
                ? "La recherche d'adresse a échoué."
                : "Aucune adresse trouvée."}
            </p>
            <Button variant="secondary" onClick={onClose}>
              Modifier mon adresse
            </Button>
            <Button variant="text" onClick={onSkip}>
              Continuer sans localisation
            </Button>
          </div>
        )}
      </Dialog.Content>
    </Dialog>
  );
}

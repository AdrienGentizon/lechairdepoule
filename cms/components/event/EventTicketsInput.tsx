"use client";

import { MinusIcon, TicketIcon } from "@phosphor-icons/react";

import { useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import Button, { buttonClassName } from "@cdp/ui/Button";
import { InputField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import OrganizationCapacityTrigger from "@/components/organization/OrganizationCapacityTrigger";

export default function EventTicketsInput({
  ticketing,
  sold,
  defaultCapacity,
  errors,
  onResetError,
}: {
  ticketing?: { organizationId: string; capacity: number | null };
  sold: number;
  defaultCapacity: number | null;
  errors?: string[];
  onResetError: () => void;
}) {
  const dictionary = useT(dictionaries);
  const [isOpen, setIsOpen] = useState(defaultCapacity !== null);

  if (!ticketing) return null;

  const { organizationId, capacity } = ticketing;

  if (capacity === null) {
    return (
      <div className="flex flex-col pb-4">
        <OrganizationCapacityTrigger
          organizationId={organizationId}
          onSuccess={() => setIsOpen(true)}
          className={buttonClassName({ variant: "secondary" })}
        >
          <TicketIcon size={18} aria-hidden />
          {dictionary.event_tickets_create}
        </OrganizationCapacityTrigger>
      </div>
    );
  }

  const max = Math.max(capacity, sold);

  return (
    <div className="flex flex-col gap-2 pb-4">
      {sold === 0 && (
        <Button
          type="button"
          variant="secondary"
          aria-expanded={isOpen}
          aria-controls="tickets"
          onClick={() => {
            onResetError();
            setIsOpen(!isOpen);
          }}
        >
          {isOpen ? (
            <MinusIcon size={18} aria-hidden />
          ) : (
            <TicketIcon size={18} aria-hidden />
          )}
          {isOpen
            ? dictionary.event_tickets_remove
            : dictionary.event_tickets_create}
        </Button>
      )}
      <div id="tickets">
        {isOpen && (
          <InputField
            label={dictionary.event_tickets_label}
            hint={dictionary.event_tickets_hint(max)}
            id="capacity"
            name="capacity"
            type="number"
            min={sold}
            max={max}
            required
            defaultValue={defaultCapacity ?? capacity}
            errors={errors}
            onResetError={onResetError}
          />
        )}
      </div>
    </div>
  );
}

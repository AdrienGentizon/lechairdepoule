"use client";

import { ProhibitIcon, TicketIcon } from "@phosphor-icons/react";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import Button from "@cdp/ui/Button";
import { Label } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";

export default function EventTicketsSummary({
  sold,
  total,
  isPending,
  onSoldOut,
}: {
  sold: number;
  total: number;
  isPending: boolean;
  onSoldOut: () => void;
}) {
  const dictionary = useT(dictionaries);

  return (
    <div className="mb-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded bg-neutral-100 px-4 py-2 text-neutral-950">
      <TicketIcon size={40} aria-hidden />
      <p>
        <Label as="span" className="block leading-none">
          Billeterie
        </Label>
        <span className="text-sm">
          {sold}/{total} {dictionary.event_tickets_sold}
        </span>
      </p>
      {sold < total && (
        <Button
          type="button"
          aria-disabled={isPending}
          onClick={() => {
            if (isPending) return;
            if (!window.confirm(dictionary.event_tickets_sold_out_confirm))
              return;
            onSoldOut();
          }}
          className="px-4"
          variant="danger"
        >
          <ProhibitIcon size={18} aria-hidden />
          {dictionary.event_tickets_sold_out}
        </Button>
      )}
    </div>
  );
}

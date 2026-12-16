import { ComponentProps, useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { Event } from "@cdp/lib/types";
import Dialog from "@cdp/ui/Dialog";

import EventForm from "@/components/event/EventForm";
import SelectEventType from "@/components/event/SelectEventType";
import useCreateEvent from "@/components/event/useCreateEvent";
import useT from "@/components/i18n/useT";
import { Organization } from "@/lib/types";

const TOS_HREF = "https://www.lechairdepoule.fr/legal";

export default function CreateEventTrigger({
  organization,
  defaultMonth,
  defaultOpen,
  onClose,
  children,
  ...props
}: ComponentProps<typeof Dialog.Trigger> & {
  organization: Organization;
  defaultMonth?: Date;
  defaultOpen?: boolean;
  onClose?: () => void;
}) {
  const dictionary = useT(dictionaries);

  const { createEvent, isPending, error, reset } = useCreateEvent(
    organization.id,
  );

  const [createEventStep, setCreateEventStep] = useState<
    | { name: "HIDDEN" }
    | { name: "EVENT_TYPE" }
    | { name: "EVENT_INPUTS"; eventType: Event["type"] }
  >(defaultOpen ? { name: "EVENT_TYPE" } : { name: "HIDDEN" });

  const close = () => {
    setCreateEventStep({ name: "HIDDEN" });
    onClose?.();
  };

  return (
    <Dialog
      open={createEventStep.name !== "HIDDEN"}
      onOpenChange={(open) => {
        reset();
        if (!open) return close();
        setCreateEventStep({ name: "EVENT_TYPE" });
      }}
    >
      <Dialog.Trigger {...props}>{children}</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>
          {createEventStep.name === "EVENT_INPUTS"
            ? dictionary.event_create_type_titles[createEventStep.eventType]
            : dictionary.event_create}
        </Dialog.Title>
        <Dialog.Description
          className="sr-only"
          aria-live="polite"
          aria-atomic="true"
        >
          {createEventStep.name === "EVENT_INPUTS"
            ? dictionary.event_create_step_inputs
            : dictionary.event_create_step_type}
        </Dialog.Description>
        {createEventStep.name === "EVENT_TYPE" && (
          <SelectEventType
            onSelect={(eventType) =>
              setCreateEventStep({ name: "EVENT_INPUTS", eventType })
            }
          />
        )}
        {createEventStep.name === "EVENT_INPUTS" && (
          <EventForm
            eventType={createEventStep.eventType}
            defaultVenue={
              organization.type === "VENUE" ? organization.name : null
            }
            defaultMonth={defaultMonth}
            tosHref={TOS_HREF}
            isPending={isPending}
            error={error}
            onSubmit={(inputs, cover) => {
              createEvent({ inputs, cover }, { onSuccess: close });
            }}
          />
        )}
      </Dialog.Content>
    </Dialog>
  );
}

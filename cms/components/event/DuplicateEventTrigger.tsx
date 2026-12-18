import { CircleNotchIcon, CopyIcon } from "@phosphor-icons/react";

import { ComponentProps, useState } from "react";

import { useRouter } from "next/navigation";
import z from "zod";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import { Event } from "@cdp/lib/types";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";
import {
  ErrorMessage,
  HintOrErrorMessage,
  Input,
  InputField,
  Label,
} from "@cdp/ui/Form";

import useDuplicateEvent from "@/components/event/useDuplicateEvent";
import useT from "@/components/i18n/useT";
import { Organization } from "@/lib/types";
import {
  EventDuplicateInput,
  EventDuplicateInputSchema,
  frErrorMap,
} from "@/lib/validation";

function toNullableString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : null;
}

export default function DuplicateEventTrigger({
  organization,
  event,
  children,
  ...props
}: ComponentProps<typeof Dialog.Trigger> & {
  organization: Organization;
  event: Event;
}) {
  const dictionary = useT(dictionaries);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<keyof EventDuplicateInput, string[]>>
  >({});

  const { duplicateEvent, isPending, error, reset } = useDuplicateEvent(
    organization.id,
    event.id,
    {
      onSuccess: (duplicated) => {
        setOpen(false);
        router.push(
          `/organizations/${organization.slug}/events/${duplicated.id}`,
        );
      },
    },
  );

  const resetError = (key: keyof EventDuplicateInput) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        reset();
        setErrors({});
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger {...props}>{children}</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>{dictionary.event_duplicate_title}</Dialog.Title>
        <Dialog.Description className="sr-only">
          {dictionary.event_duplicate_description}
        </Dialog.Description>
        <form
          noValidate
          className="flex flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isPending) return;

            const formData = new FormData(e.currentTarget);
            const endDate = toNullableString(formData.get("endDate"));

            const parsedInputs = EventDuplicateInputSchema.safeParse(
              {
                title: toNullableString(formData.get("title")) ?? "",
                startDate: toNullableString(formData.get("startDate")) ?? "",
                startTime: toNullableString(formData.get("startTime")),
                endDate,
                endTime: endDate
                  ? toNullableString(formData.get("endTime"))
                  : null,
              },
              { error: frErrorMap },
            );
            if (!parsedInputs.success) {
              return setErrors(z.flattenError(parsedInputs.error).fieldErrors);
            }

            duplicateEvent(parsedInputs.data);
          }}
        >
          <InputField
            label={dictionary.event_title_label}
            id="title"
            name="title"
            required
            autoFocus
            defaultValue={event.title}
            errors={errors.title}
            onResetError={() => resetError("title")}
          />

          <div className="flex flex-col">
            <Label htmlFor="startDate">
              {dictionary.event_start_date_label}
              <span aria-hidden>*</span>
            </Label>
            <div className="flex gap-2">
              <Input
                id="startDate"
                name="startDate"
                type="date"
                required
                aria-describedby="hints--startDate errors--startDate"
                aria-invalid={(errors.startDate ?? []).length > 0}
                onChange={() => resetError("startDate")}
              />
              <Input
                id="startTime"
                name="startTime"
                type="time"
                aria-label={dictionary.event_start_time_label}
                className="w-28 shrink-0"
                aria-invalid={(errors.startTime ?? []).length > 0}
                onChange={() => resetError("startTime")}
              />
            </div>
            <HintOrErrorMessage
              id="startDate"
              errors={[
                ...(errors.startDate ?? []),
                ...(errors.startTime ?? []),
              ]}
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="endDate">{dictionary.event_end_date_label}</Label>
            <div className="flex gap-2">
              <Input
                id="endDate"
                name="endDate"
                type="date"
                aria-describedby="hints--endDate errors--endDate"
                aria-invalid={(errors.endDate ?? []).length > 0}
                onChange={() => resetError("endDate")}
              />
              <Input
                id="endTime"
                name="endTime"
                type="time"
                aria-label={dictionary.event_end_time_label}
                className="w-28 shrink-0"
                aria-invalid={(errors.endTime ?? []).length > 0}
                onChange={() => resetError("endTime")}
              />
            </div>
            <HintOrErrorMessage
              id="endDate"
              errors={[...(errors.endDate ?? []), ...(errors.endTime ?? [])]}
            />
          </div>

          <footer className="flex flex-col gap-2 pt-4">
            <Button type="submit" aria-disabled={isPending}>
              {isPending ? (
                <CircleNotchIcon
                  size={18}
                  aria-hidden
                  className="motion-safe:animate-spin"
                />
              ) : (
                <CopyIcon size={18} aria-hidden />
              )}
              {dictionary.event_duplicate_submit}
            </Button>
            {error && <ErrorMessage role="alert">{error.message}</ErrorMessage>}
          </footer>
        </form>
      </Dialog.Content>
    </Dialog>
  );
}

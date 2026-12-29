"use client";

import { CircleNotchIcon, FloppyDiskBackIcon } from "@phosphor-icons/react";

import { ComponentProps, useState } from "react";

import z from "zod";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";
import { ErrorMessage, InputField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import useUpdateOrganizationCapacity from "@/components/organization/hooks/useUpdateOrganizationCapacity";
import { OrganizationCapacityInputSchema, frErrorMap } from "@/lib/validation";

export default function OrganizationCapacityTrigger({
  organizationId,
  onSuccess,
  children,
  ...props
}: ComponentProps<typeof Dialog.Trigger> & {
  organizationId: string;
  onSuccess: () => void;
}) {
  const dictionary = useT(dictionaries);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<string[]>();

  const { updateOrganizationCapacity, isPending, error, reset } =
    useUpdateOrganizationCapacity(organizationId, {
      onSuccess: () => {
        setOpen(false);
        onSuccess();
      },
    });

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        reset();
        setErrors(undefined);
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger {...props}>{children}</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>{dictionary.org_capacity_title}</Dialog.Title>
        <form
          noValidate
          className="flex flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (isPending) return;

            const formData = new FormData(e.currentTarget);
            const parsedInputs = OrganizationCapacityInputSchema.safeParse(
              {
                capacity: Number.parseFloat(String(formData.get("capacity"))),
              },
              { error: frErrorMap },
            );
            if (!parsedInputs.success) {
              return setErrors(
                z.flattenError(parsedInputs.error).fieldErrors.capacity,
              );
            }

            updateOrganizationCapacity(parsedInputs.data);
          }}
        >
          <Dialog.Description className="pb-4">
            {dictionary.org_capacity_description}
          </Dialog.Description>
          <InputField
            label={dictionary.org_capacity_label}
            id="capacity"
            name="capacity"
            type="number"
            min={0}
            required
            autoFocus
            errors={errors}
            onResetError={() => setErrors(undefined)}
          />

          <footer className="flex flex-col gap-2 pt-4">
            <Button type="submit" aria-disabled={isPending}>
              {isPending ? (
                <CircleNotchIcon
                  size={18}
                  aria-hidden
                  className="motion-safe:animate-spin"
                />
              ) : (
                <FloppyDiskBackIcon size={18} aria-hidden />
              )}
              {dictionary.event_save}
            </Button>
            {error && <ErrorMessage role="alert">{error.message}</ErrorMessage>}
          </footer>
        </form>
      </Dialog.Content>
    </Dialog>
  );
}

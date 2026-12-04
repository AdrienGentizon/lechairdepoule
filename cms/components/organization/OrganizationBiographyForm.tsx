"use client";

import { CircleNotchIcon, FloppyDiskBackIcon } from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import { TextareaField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import {
  OrganizationBiographyInput,
  OrganizationBiographyInputSchema,
  frErrorMap,
} from "@/lib/validation";

export default function OrganizationBiographyForm({
  defaultValue,
  isPending,
  errors: errorsFromProps = [],
  onResetErrors,
  onSubmit,
}: {
  defaultValue: string | null;
  isPending: boolean;
  errors?: string[];
  onResetErrors: () => void;
  onSubmit: (inputs: OrganizationBiographyInput) => void;
}) {
  const dictionary = useT(dictionaries);
  const [localErrors, setLocalErrors] = useState<string[]>([]);

  return (
    <form
      className="flex min-h-0 flex-col overflow-y-auto p-1"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        const parsedInputs = OrganizationBiographyInputSchema.safeParse(
          Object.fromEntries(new FormData(e.currentTarget).entries()),
          { error: frErrorMap },
        );

        if (!parsedInputs.success) {
          return setLocalErrors(
            z.flattenError(parsedInputs.error).fieldErrors.body ?? [],
          );
        }

        onSubmit(parsedInputs.data);
      }}
    >
      <TextareaField
        label={dictionary.organization_biography}
        id="body"
        name="body"
        rows={12}
        defaultValue={defaultValue ?? ""}
        errors={[...localErrors, ...errorsFromProps]}
        onResetError={() => {
          setLocalErrors([]);
          onResetErrors();
        }}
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
          {dictionary.organization_save}
        </Button>
      </footer>
    </form>
  );
}

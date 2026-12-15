"use client";

import { CircleNotchIcon, FloppyDiskBackIcon } from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import formsDictionaries from "@cdp/lib/i18n/dictionaries/forms";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import { ErrorMessage, InputField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import {
  OrganizationTrackInput,
  OrganizationTrackInputSchema,
  frErrorMap,
} from "@/lib/validation";

export default function OrganizationTrackForm({
  isPending,
  error,
  onSubmit,
}: {
  isPending: boolean;
  error: Error | null;
  onSubmit: (inputs: OrganizationTrackInput) => void;
}) {
  const dictionary = useT(dictionaries);
  const formDictionary = useT(formsDictionaries);
  const [errors, setErrors] = useState<
    Partial<Record<keyof OrganizationTrackInput, string[]>>
  >({});

  const resetError = (field: keyof OrganizationTrackInput) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }));

  return (
    <form
      className="flex min-h-0 flex-col overflow-y-auto p-1"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        const parsedInputs = OrganizationTrackInputSchema.safeParse(
          Object.fromEntries(new FormData(e.currentTarget).entries()),
          { error: frErrorMap },
        );

        if (!parsedInputs.success) {
          return setErrors(z.flattenError(parsedInputs.error).fieldErrors);
        }

        onSubmit(parsedInputs.data);
      }}
    >
      <InputField
        label={formDictionary.audio_title_label}
        id="title"
        name="title"
        required
        errors={errors.title}
        onResetError={() => resetError("title")}
      />
      <InputField
        label={formDictionary.audio_credits_label}
        id="credits"
        name="credits"
        errors={errors.credits}
        onResetError={() => resetError("credits")}
      />
      <InputField
        label={formDictionary.audio_file_label}
        hint={formDictionary.audio_file_hint}
        id="file"
        name="file"
        type="file"
        accept="audio/mpeg"
        required
        errors={errors.file}
        onResetError={() => resetError("file")}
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
        {error && <ErrorMessage role="alert">{error.message}</ErrorMessage>}
      </footer>
    </form>
  );
}

"use client";

import { FloppyDiskBackIcon } from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import { InputField } from "@cdp/ui/Form";

import useT from "@/components/i18n/useT";
import {
  OrganizationTrackInput,
  OrganizationTrackInputSchema,
  frErrorMap,
} from "@/lib/validation";

export default function OrganizationTrackForm({
  onSubmit,
}: {
  onSubmit: (inputs: OrganizationTrackInput) => void;
}) {
  const dictionary = useT(dictionaries);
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
        label={dictionary.organization_track_title}
        id="title"
        name="title"
        required
        errors={errors.title}
        onResetError={() => resetError("title")}
      />
      <InputField
        label={dictionary.organization_track_credits}
        id="credits"
        name="credits"
        errors={errors.credits}
        onResetError={() => resetError("credits")}
      />
      <InputField
        label={dictionary.organization_track_file}
        hint={dictionary.organization_track_file_hint}
        id="file"
        name="file"
        type="file"
        accept="audio/mpeg"
        required
        errors={errors.file}
        onResetError={() => resetError("file")}
      />
      <footer className="pt-8 text-right">
        <Button type="submit" className="w-full">
          <FloppyDiskBackIcon size={18} aria-hidden />
          {dictionary.organization_save}
        </Button>
      </footer>
    </form>
  );
}

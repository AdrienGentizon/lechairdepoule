"use client";

import { useState, useTransition } from "react";

import z from "zod";

import dictionaries from "@cdp/lib/i18n/dictionaries/auth";
import { toErrorMessage } from "@cdp/lib/i18n/utils";
import { slugify } from "@cdp/lib/slugify";
import { Locale, Result } from "@cdp/lib/types";
import Button from "@cdp/ui/Button";
import { InputField } from "@cdp/ui/Form";

export default function UpdateSlugForm({
  locale,
  defaultSlug,
  updateSlug,
}: {
  locale: Locale;
  defaultSlug: string | null;
  updateSlug: (inputs: { slug: string }) => Promise<Result<null>>;
}) {
  const dictionary = dictionaries[locale];
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<{
    slug?: string[];
    submit?: string[];
  }>({});

  return (
    <form
      className="flex flex-col"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();

        const parsedInputs = z
          .object({
            slug: z
              .string()
              .max(255)
              .transform(slugify)
              .pipe(z.string().min(1)),
          })
          .safeParse(
            Object.fromEntries(new FormData(e.currentTarget).entries()),
            {
              error: z.locales[locale]().localeError,
            },
          );

        if (!parsedInputs.success) {
          return setErrors(z.flattenError(parsedInputs.error).fieldErrors);
        }

        if (
          defaultSlug &&
          parsedInputs.data.slug !== defaultSlug &&
          !window.confirm(dictionary.slug_confirm)
        ) {
          return;
        }

        startTransition(async () => {
          const response = await updateSlug({ slug: parsedInputs.data.slug });

          if (!response.success) {
            return setErrors({
              submit: [toErrorMessage(response.error, locale)],
            });
          }

          setErrors({});
        });
      }}
    >
      <InputField
        key={defaultSlug}
        label={dictionary.slug_label}
        id="slug"
        name="slug"
        autoComplete="off"
        required
        hint={dictionary.slug_hint}
        defaultValue={defaultSlug ?? ""}
        errors={[errors.submit, errors.slug].flat()}
        onResetError={() => setErrors({})}
      />

      <Button
        type="submit"
        className="ml-auto"
        disabled={isPending}
        aria-disabled={isPending}
      >
        {dictionary.update}
      </Button>
    </form>
  );
}

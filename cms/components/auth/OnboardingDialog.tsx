"use client";

import {
  CaretDownIcon,
  CheckIcon,
  CircleNotchIcon,
} from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";

import { useState, useTransition } from "react";

import z from "zod";

import authDictionaries from "@cdp/lib/i18n/dictionaries/auth";
import pagesDictionaries from "@cdp/lib/i18n/dictionaries/pages";
import { toErrorMessage } from "@cdp/lib/i18n/utils";
import cmsCgu from "@cdp/lib/legal/cms/cgu";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";
import { InputField } from "@cdp/ui/Form";
import MarkdownRenderer from "@cdp/ui/MarkdownRenderer";

import updateUserPseudo from "@/actions/auth/updateUserPseudo";
import useAcceptTos from "@/components/auth/useAcceptTos";
import useMe from "@/components/auth/useMe";
import { useLocale } from "@/components/i18n/LocaleProvider";
import useT from "@/components/i18n/useT";

export default function OnboardingDialog() {
  const locale = useLocale();
  const dictionary = useT(pagesDictionaries);
  const authDictionary = useT(authDictionaries);
  const { me } = useMe();
  const queryClient = useQueryClient();
  const { acceptTos, error, isPending: isAcceptingTos } = useAcceptTos();

  const [isSavingPseudo, startTransition] = useTransition();
  const [checked, setChecked] = useState(false);
  const [pseudoErrors, setPseudoErrors] = useState<string[]>([]);

  if (!me || (me.cmsTosAcceptedAt && me.pseudo)) return null;

  const needsPseudo = !me.pseudo;
  const needsTos = !me.cmsTosAcceptedAt;
  const isPending = isSavingPseudo || isAcceptingTos;
  const isBlocked = isPending || (needsTos && !checked);

  const submit = (form: HTMLFormElement) => {
    if (isBlocked) return;

    if (!needsPseudo) return acceptTos();

    const parsedInputs = z
      .object({ pseudo: z.string().trim().min(3).max(50) })
      .safeParse(Object.fromEntries(new FormData(form).entries()), {
        error: z.locales[locale]().localeError,
      });

    if (!parsedInputs.success) {
      return setPseudoErrors(
        z.flattenError(parsedInputs.error).fieldErrors.pseudo ?? [],
      );
    }

    startTransition(async () => {
      const response = await updateUserPseudo(parsedInputs.data);

      if (!response.success) {
        return setPseudoErrors([toErrorMessage(response.error, locale)]);
      }

      if (needsTos) acceptTos();
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    });
  };

  return (
    <Dialog open>
      <Dialog.Content closable={false} className="landscape:max-w-3xl">
        <header>
          <Dialog.Title>{dictionary.onboarding_dialog_title}</Dialog.Title>
          <Dialog.Description>
            {dictionary.onboarding_dialog_description}
          </Dialog.Description>
        </header>
        <form
          className="flex min-w-0 flex-col gap-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit(e.currentTarget);
          }}
        >
          {needsPseudo && (
            <InputField
              label={authDictionary.pseudo_label}
              id="pseudo"
              name="pseudo"
              autoComplete="off"
              required
              errors={pseudoErrors}
              onResetError={() => setPseudoErrors([])}
            />
          )}
          {needsTos && (
            <>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-sm border border-neutral-700 px-2 py-1 text-sm font-bold [&::-webkit-details-marker]:hidden">
                  {dictionary.tos_dialog_title}
                  <CaretDownIcon
                    size={16}
                    aria-hidden
                    className="shrink-0 group-open:rotate-180 motion-safe:transition-transform"
                  />
                </summary>
                <div
                  lang="fr"
                  className="mt-2 max-h-[40dvh] overflow-y-auto rounded-sm border border-neutral-700 p-2"
                >
                  <MarkdownRenderer content={cmsCgu} />
                </div>
              </details>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                />
                {dictionary.tos_dialog_checkbox}
              </label>
            </>
          )}
          <p role="alert" className="text-sm leading-normal text-red-500">
            {error ? error.message : <>&nbsp;</>}
          </p>
          <Button type="submit" className="w-full" aria-disabled={isBlocked}>
            {isPending ? (
              <CircleNotchIcon
                size={18}
                aria-hidden
                className="motion-safe:animate-spin"
              />
            ) : (
              <CheckIcon size={18} aria-hidden />
            )}
            {dictionary.tos_dialog_accept}
          </Button>
        </form>
      </Dialog.Content>
    </Dialog>
  );
}

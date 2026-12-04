"use client";

import { CheckIcon, CircleNotchIcon } from "@phosphor-icons/react";

import { useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import cmsCgu from "@cdp/lib/legal/cms/cgu";
import Button from "@cdp/ui/Button";
import Dialog from "@cdp/ui/Dialog";
import MarkdownRenderer from "@cdp/ui/MarkdownRenderer";

import useAcceptTos from "@/components/auth/useAcceptTos";
import useMe from "@/components/auth/useMe";
import useT from "@/components/i18n/useT";

export default function AcceptTosDialog() {
  const dictionary = useT(dictionaries);
  const { me } = useMe();
  const { acceptTos, error, isPending } = useAcceptTos();

  const [checked, setChecked] = useState(false);

  if (!me || me.cmsTosAcceptedAt) return null;

  return (
    <Dialog open>
      <Dialog.Content
        closable={false}
        className="grid-rows-[auto_minmax(0,1fr)_auto] landscape:max-w-3xl"
      >
        <header>
          <Dialog.Title>{dictionary.tos_dialog_title}</Dialog.Title>
          <Dialog.Description>
            {dictionary.tos_dialog_description}
          </Dialog.Description>
        </header>
        <div lang="fr" className="min-h-0 overflow-y-auto">
          <MarkdownRenderer content={cmsCgu} />
        </div>
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!checked || isPending) return;
            acceptTos();
          }}
        >
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            {dictionary.tos_dialog_checkbox}
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error.message}
            </p>
          )}
          <Button
            type="submit"
            className="w-full"
            aria-disabled={!checked || isPending}
          >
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

"use client";

import {
  CircleNotchIcon,
  FloppyDiskBackIcon,
  ImageIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button, { buttonClassName } from "@cdp/ui/Button";
import { ErrorMessage } from "@cdp/ui/Form";
import UploadFileButton from "@cdp/ui/UploadFileButton";

import useT from "@/components/i18n/useT";

export default function OrganizationVisualForm({
  defaultValue,
  isPending,
  error,
  onSubmit,
}: {
  defaultValue: string | null;
  isPending: boolean;
  error: Error | null;
  onSubmit: (
    visual:
      | { action: "KEEP" }
      | { action: "REMOVE" }
      | { action: "REPLACE"; file: File },
  ) => void;
}) {
  const dictionary = useT(dictionaries);
  const [visual, setVisual] = useState<
    | { action: "KEEP" }
    | { action: "REMOVE" }
    | { action: "REPLACE"; file: File; previewUrl: string }
  >({ action: "KEEP" });
  const previewUrl =
    visual.action === "REPLACE"
      ? visual.previewUrl
      : visual.action === "KEEP"
        ? defaultValue
        : null;

  return (
    <form
      className="flex min-h-0 flex-col gap-4 overflow-y-auto p-1"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        onSubmit(
          visual.action === "REPLACE"
            ? { action: "REPLACE", file: visual.file }
            : visual,
        );
      }}
    >
      {previewUrl ? (
        <div className="grid grid-cols-[1fr_auto] items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            src={previewUrl}
            className="h-auto max-h-64 w-full rounded-sm bg-neutral-900 object-contain"
          />
          <button
            type="button"
            className="cursor-pointer"
            onClick={() => {
              if (visual.action === "REPLACE")
                URL.revokeObjectURL(visual.previewUrl);
              setVisual({ action: "REMOVE" });
            }}
          >
            <TrashIcon size={20} aria-hidden className="text-red-500" />
            <span className="sr-only">
              {dictionary.organization_visual_remove}
            </span>
          </button>
        </div>
      ) : (
        <UploadFileButton
          className={buttonClassName({ variant: "secondary" })}
          isPending={isPending}
          uploadFile={(file) => {
            setVisual({
              action: "REPLACE",
              file,
              previewUrl: URL.createObjectURL(file),
            });
          }}
        >
          <ImageIcon size={18} aria-hidden />
          {dictionary.organization_visual_select}
        </UploadFileButton>
      )}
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
          {dictionary.organization_save}
        </Button>
        {error && <ErrorMessage role="alert">{error.message}</ErrorMessage>}
      </footer>
    </form>
  );
}

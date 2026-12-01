"use client";

import { Dialog as BaseDialog } from "@base-ui/react";
import { XIcon } from "@phosphor-icons/react";

import { ComponentProps } from "react";

import cn from "../lib/cn";

function Close({
  ...props
}: Omit<ComponentProps<typeof BaseDialog.Close>, "children">) {
  return (
    <BaseDialog.Close {...props}>
      <XIcon aria-hidden />
      Close
    </BaseDialog.Close>
  );
}

function Trigger({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseDialog.Trigger>) {
  return (
    <BaseDialog.Trigger className={cn("", className)} {...props}>
      {children}
    </BaseDialog.Trigger>
  );
}

function Title({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={cn("text-base font-bold", className)}
      {...props}
    />
  );
}

function Description({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={cn("text-sm text-neutral-400", className)}
      {...props}
    />
  );
}

function Content({
  className,
  children,
  closable = true,
  variant = "default",
  ...props
}: ComponentProps<typeof BaseDialog.Popup> & {
  closable?: boolean;
  variant?: "default" | "immersive";
}) {
  const isImmersive = variant === "immersive";
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        className={cn(
          "data-ending-style:opacity-0 data-starting-style:opacity-0 fixed inset-0 min-h-dvh bg-black transition-opacity duration-150 supports-[-webkit-touch-callout:none]:absolute",
          !isImmersive && "opacity-50",
          isImmersive && "opacity-90",
        )}
      />
      <BaseDialog.Popup
        className={cn(
          "data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white transition-[scale,opacity] duration-100 ease-out",
          !isImmersive &&
            "grid max-h-[90dvh] w-full max-w-[90dvw] grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-4 rounded-sm border border-neutral-500 bg-neutral-900 p-4 landscape:max-w-xl",
          isImmersive && "portrait:w-dvw",
          className,
        )}
        {...props}
      >
        {children}
        {closable && (
          <BaseDialog.Close className="absolute right-4 top-4 cursor-pointer opacity-70 transition-opacity hover:opacity-100">
            <XIcon aria-hidden className={cn(isImmersive && "size-8")} />
            <span className="sr-only">Fermer</span>
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

export default function Dialog({
  children,
  ...props
}: ComponentProps<typeof BaseDialog.Root>) {
  return <BaseDialog.Root {...props}>{children}</BaseDialog.Root>;
}

Dialog.Close = Close;
Dialog.Trigger = Trigger;
Dialog.Content = Content;
Dialog.Title = Title;
Dialog.Description = Description;

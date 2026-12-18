"use client";

import { Popover as BasePopover } from "@base-ui/react";

import { ComponentProps } from "react";

import cn from "../lib/cn";

function Trigger({
  className,
  children,
  ...props
}: ComponentProps<typeof BasePopover.Trigger>) {
  return (
    <BasePopover.Trigger className={cn("", className)} {...props}>
      {children}
    </BasePopover.Trigger>
  );
}

function Title({
  className,
  ...props
}: ComponentProps<typeof BasePopover.Title>) {
  return (
    <BasePopover.Title
      className={cn("text-base font-bold", className)}
      {...props}
    />
  );
}

function Content({
  className,
  children,
  sideOffset = 8,
  align = "end",
  side,
  anchor,
  variant = "dark",
  ...props
}: ComponentProps<typeof BasePopover.Popup> &
  Pick<
    ComponentProps<typeof BasePopover.Positioner>,
    "sideOffset" | "align" | "side" | "anchor"
  > & { variant?: "dark" | "light" }) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        sideOffset={sideOffset}
        align={align}
        side={side}
        anchor={anchor}
      >
        <BasePopover.Popup
          className={cn(
            "data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 flex min-w-48 flex-col gap-2 rounded-sm border p-4 transition-[scale,opacity] duration-100 ease-out",
            variant === "dark" &&
              "border-neutral-500 bg-neutral-900 text-white",
            variant === "light" &&
              "border-neutral-300 bg-white text-neutral-950",
            className,
          )}
          {...props}
        >
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export default function Popover({
  children,
  ...props
}: ComponentProps<typeof BasePopover.Root>) {
  return <BasePopover.Root {...props}>{children}</BasePopover.Root>;
}

Popover.Trigger = Trigger;
Popover.Content = Content;
Popover.Title = Title;

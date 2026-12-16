import { ComponentProps } from "react";

import { type VariantProps, cva } from "class-variance-authority";

import cn from "../lib/cn";

export const buttonClassName = cva(
  "inline-flex h-fit text-sm font-medium rounded-sm cursor-pointer items-center justify-center gap-1 border px-8 py-1 disabled:pointer-events-none disabled:opacity-75 aria-disabled:pointer-events-none aria-disabled:opacity-75 transition-colors",
  {
    variants: {
      variant: {
        primary:
          "bg-neutral-800 text-neutral-100 border-neutral-400 hover:border-purple-300 hover:bg-purple-950 hover-text-purple-100",
        secondary:
          "bg-neutral-100 text-neutral-900 border-neutral-100  hover:border-purple-300 hover:bg-purple-50 hover:text-purple-500",
        danger: "bg-red-400 text-background border-red-400",
        muted: "border-neutral-100 bg-neutral-50 text-neutral-600",
        icon: "p-1 w-fit",
        text: "text-foreground border-none bg-transparent p-0 underline",
      },
      size: {
        icon: "size-8 rounded-full p-0 text-base",
      },
      fx: {
        "8bit":
          "active:shadow-none disabled:shadow-none aria-disabled:shadow-none",
      },
    },
    compoundVariants: [
      {
        variant: "primary",
        fx: "8bit",
        className:
          "shadow-[2px_2px_0_0_var(--color-neutral-400)] hover:shadow-[2.5px_2.5px_0_0_var(--color-purple-300)]",
      },
      {
        variant: "secondary",
        fx: "8bit",
        className:
          "border-neutral-500 shadow-[2px_2px_0_0_var(--color-neutral-600)] hover:shadow-[2.5px_2.5px_0_0_var(--color-purple-400)]",
      },
      {
        variant: "danger",
        fx: "8bit",
        className:
          "border-red-700 shadow-[2px_2px_0_0_var(--color-red-700)] hover:shadow-[2.5px_2.5px_0_0_var(--color-red-700)]",
      },
      {
        variant: "muted",
        fx: "8bit",
        className:
          "border-neutral-400 shadow-[2px_2px_0_0_var(--color-neutral-400)]",
      },
    ],
    defaultVariants: {
      variant: "primary",
    },
  },
);

export default function Button({
  className,
  variant,
  size,
  fx,
  children,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonClassName>) {
  return (
    <button
      className={cn(buttonClassName({ variant, size, fx }), className)}
      {...props}
    >
      {children}
    </button>
  );
}

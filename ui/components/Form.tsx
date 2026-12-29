import { ComponentProps, ElementType, ReactNode } from "react";

import cn from "../lib/cn";

export function Label({
  className,
  children,
  as = "label",
  ...props
}: ComponentProps<"label"> & { as?: "label" | "span" | "legend" }) {
  const Component = as as ElementType;

  return (
    <Component
      className={cn("text-sm font-bold leading-loose", className)}
      {...props}
    >
      {children}
    </Component>
  );
}

export function ErrorMessage({
  className,
  children,
  ...props
}: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "font-courier text-pretty text-sm leading-loose text-red-400",
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function HintMessage({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "font-courier text-pretty text-sm leading-loose text-neutral-300",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function HintOrErrorMessage({
  id,
  hint,
  errors,
}: {
  id: string;
  hint?: ReactNode;
  errors: string[];
}) {
  const hasErrors = errors.length > 0;
  const hasHint = Boolean(hint);

  return (
    <>
      <HintMessage id={`hints--${id}`} aria-live="polite" hidden={hasErrors}>
        {hint}
      </HintMessage>
      <ErrorMessage
        id={`errors--${id}`}
        role="alert"
        hidden={!hasErrors && hasHint}
      >
        {hasErrors ? errors.join(", ") : <>&nbsp;</>}
      </ErrorMessage>
    </>
  );
}

export const inputClassName = (className?: string) =>
  cn(
    "font-courier w-full min-w-0 rounded-sm border border-neutral-300 bg-neutral-950 px-2 py-1 read-only:cursor-default read-only:caret-transparent read-only:opacity-50 disabled:opacity-50",
    className,
  );

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={inputClassName(className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={inputClassName(className)} {...props} />;
}

export function FormField({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col", className)} {...props} />;
}

export function SelectField({
  id,
  label,
  className,
  ...props
}: ComponentProps<"select"> & { id: string; label: ReactNode }) {
  return (
    <FormField>
      <Label htmlFor={id}>
        {label}
        {props.required && <span aria-hidden>*</span>}
      </Label>
      <select id={id} className={inputClassName(className)} {...props} />
    </FormField>
  );
}

export function InputField({
  id,
  label,
  hint,
  errors: errorsFromProps = [],
  suffix,
  variant,
  onResetError,
  onChange,
  "aria-invalid": _,
  "aria-describedby": __,
  ...props
}: ComponentProps<"input"> & {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  errors?: (string | undefined)[];
  suffix?: ReactNode;
  variant?: "secondary";
  onResetError?: () => void;
  "aria-invalid"?: never;
  "aria-describedby"?: never;
}) {
  const errors = errorsFromProps.filter((error) => error !== undefined);

  return (
    <FormField>
      <Label htmlFor={id} hidden={props.type === "hidden"}>
        {label}
        {props.required && <span aria-hidden>*</span>}
      </Label>
      <div className={cn(suffix && "grid w-full grid-cols-[1fr_auto]")}>
        <Input
          id={id}
          className={cn(
            variant === "secondary" &&
              "bg-neutral-950 text-neutral-50 read-only:text-neutral-400 read-only:opacity-75",
          )}
          aria-describedby={`hints--${id} errors--${id}`}
          aria-invalid={errors.length > 0}
          onChange={(e) => {
            onChange?.(e);
            if (errors.length > 0) onResetError?.();
          }}
          {...props}
        />
        {suffix && (
          <div className="bg-foreground text-background">{suffix}</div>
        )}
      </div>
      {props.type !== "hidden" && !props.readOnly && (
        <HintOrErrorMessage id={id} hint={hint} errors={errors} />
      )}
    </FormField>
  );
}

export function TextareaField({
  id,
  label,
  hint,
  errors: errorsFromProps = [],
  onResetError,
  onChange,
  "aria-invalid": _,
  "aria-describedby": __,
  ...props
}: ComponentProps<"textarea"> & {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  errors?: (string | undefined)[];
  onResetError?: () => void;
  "aria-invalid"?: never;
  "aria-describedby"?: never;
}) {
  const errors = errorsFromProps.filter((error) => error !== undefined);

  return (
    <div className="flex flex-col">
      <Label htmlFor={id}>
        {label}
        {props.required && <span aria-hidden>*</span>}
      </Label>
      <Textarea
        id={id}
        aria-describedby={`hints--${id} errors--${id}`}
        aria-invalid={errors.length > 0}
        onChange={(e) => {
          onChange?.(e);
          if (errors.length > 0) onResetError?.();
        }}
        {...props}
      />
      <HintOrErrorMessage id={id} hint={hint} errors={errors} />
    </div>
  );
}

export default function Form({ className, ...props }: ComponentProps<"form">) {
  return <form className={cn("flex flex-col gap-1", className)} {...props} />;
}

import { ComponentPropsWithoutRef } from "react";

import { UrlSchema } from "@cdp/lib/validation";

import cn from "../lib/cn";

const WHITESPACE_AND_NEWLINE_REGEX = /(\s+)/;

function isUrl(token: string): boolean {
  return UrlSchema.safeParse(token).success;
}

export default function TextParser({
  text,
  as: Tag = "p",
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<"p">, "children"> & {
  text: string;
  as?: "p" | "div" | "span";
}) {
  const parts = text.split(WHITESPACE_AND_NEWLINE_REGEX);

  return (
    <Tag
      className={cn("wrap-break-word whitespace-pre-wrap", className)}
      {...props}
    >
      {parts.map((part, n) => {
        if (isUrl(part)) {
          return (
            <a
              key={n}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-purple-300 underline transition-colors hover:text-purple-400"
            >
              {part}
            </a>
          );
        }
        return part;
      })}
    </Tag>
  );
}

import { UrlSchema } from "@cdp/lib/validation";

import cn from "../../lib/cn";

function getEventMainUrl({
  url,
  description,
}: {
  url: string | null;
  description: string | null;
}) {
  if (!url) return null;
  if (description?.includes(url)) return null;
  return url;
}

export default function EventUrl({
  event,
  label,
  className,
}: {
  event: { title: string; url: string | null; description: string | null };
  label: string;
  className?: string;
}) {
  const url = getEventMainUrl(event);

  if (!url) return null;

  return (
    <small
      className={cn(
        "font-courier rounded-sm border border-neutral-600 bg-neutral-800 p-2 text-sm",
        className,
      )}
    >
      {label}
      {": "}
      {UrlSchema.safeParse(url).success ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-purple-300 underline transition-colors hover:text-purple-400"
        >
          {url}
          <span className="sr-only">: {event.title}</span>
        </a>
      ) : (
        url
      )}
    </small>
  );
}

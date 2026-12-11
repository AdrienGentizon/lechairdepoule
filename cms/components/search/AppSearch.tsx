"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { useRef } from "react";

import CustomError from "@cdp/lib/CustomError";
import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Popover from "@cdp/ui/Popover";

import useT from "@/components/i18n/useT";
import SearchBar, { useSearch } from "@/components/search/SearchBar";

export function SearchTrigger() {
  const dictionary = useT(dictionaries);

  return (
    <>
      <MagnifyingGlassIcon
        size={24}
        weight="bold"
        className="hover:text-purple-300"
        aria-hidden
      />
      <span className="sr-only">{dictionary.app_search_trigger}</span>
    </>
  );
}

export default function AppSearch({
  className,
}: {
  className?: string;
  onResults?: (results: {
    organizations: { id: string; name: string }[];
  }) => void;
}) {
  const dictionary = useT(dictionaries);
  const { query, updateQuery, data } = useSearch("q", (params) => ({
    queryKey: ["search", "home", params.toString()],
    queryFn: async () => {
      const response = await fetch(`/api/search/home?${params}`, {
        method: "POST",
      });
      if (!response.ok) throw new CustomError("not_found");

      return response.json() as Promise<
        {
          organizations: { id: string; name: string }[];
        }[]
      >;
    },
  }));

  console.log(data);

  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Popover defaultOpen={Boolean(query)}>
      <Popover.Trigger className="cursor-pointer">
        <SearchTrigger />
      </Popover.Trigger>
      <Popover.Content
        side="left"
        align="center"
        className="m-0 w-[calc(100dvw-10px)] border-0 bg-black p-2 py-4 landscape:w-[calc((100dvw-3rem)/3-4rem)] landscape:py-0"
        aria-label={dictionary.app_search_label}
        initialFocus={inputRef}
      >
        <SearchBar
          ref={inputRef}
          className={className}
          id="search"
          name="search"
          label={<span className="sr-only">{dictionary.app_search_label}</span>}
          placeholder={dictionary.app_search_placeholder}
          value={query ?? ""}
          onChange={(e) => updateQuery(e.target.value)}
        />
      </Popover.Content>
    </Popover>
  );
}

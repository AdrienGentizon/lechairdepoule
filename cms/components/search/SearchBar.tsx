"use client";

import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { ComponentProps, ReactNode, useEffect, useState } from "react";

import { useQueryState } from "nuqs";

import Form, { FormField, Input, Label } from "@cdp/ui/Form";

function useDebouncedValue<T>(value: T, delayInMs: number = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(value), delayInMs);
    return () => clearTimeout(timeout);
  }, [value, delayInMs]);

  return debouncedValue;
}

export function useSearch<T>(
  queryParamName: string,
  buildQueryOptions: (params: URLSearchParams) => UseQueryOptions<T>,
) {
  const [query, setQuery] = useQueryState(queryParamName);
  const debouncedQuery = useDebouncedValue(query);

  const queryOptions = buildQueryOptions(
    new URLSearchParams({ q: debouncedQuery ?? "" }),
  );
  const { data, error, isFetching } = useQuery({
    ...queryOptions,
    enabled:
      queryOptions.enabled !== false && (debouncedQuery?.length ?? 0) > 2,
    retry: queryOptions.retry ?? false,
  });

  return {
    query,
    updateQuery: setQuery,
    error,
    isFetching,
    data,
  };
}

export default function SearchBar({
  className,
  id,
  label,
  ...props
}: ComponentProps<"input"> & { id: string; label: ReactNode }) {
  return (
    <Form
      className={className}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
      }}
    >
      <FormField>
        <Label htmlFor={id}>{label}</Label>
        <Input id={id} type="search" {...props} />
      </FormField>
    </Form>
  );
}

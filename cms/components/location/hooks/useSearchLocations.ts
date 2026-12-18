import { useMutation } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { LocationSearchResult } from "@cdp/lib/types";

export default function useSearchLocations() {
  const {
    mutate: searchLocations,
    data: results,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: { q: string; country: string }) => {
      const response = await fetch(
        `/api/locations/search?${new URLSearchParams(inputs)}`,
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<LocationSearchResult[]>;
    },
  });

  return { searchLocations, results, error, isPending, reset };
}

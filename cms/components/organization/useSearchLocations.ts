import { useMutation } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { Location } from "@cdp/lib/types";

export default function useSearchLocations() {
  const {
    mutate: searchLocations,
    data: locations,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: {
      q: string;
      country: string;
      zipcode: string;
      precision: "city" | "address";
    }) => {
      const response = await fetch(
        `/api/locations/search?${new URLSearchParams(inputs)}`,
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Location[]>;
    },
  });

  return { searchLocations, locations, error, isPending, reset };
}

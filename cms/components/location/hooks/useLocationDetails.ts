import { useMutation } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { Location } from "@cdp/lib/types";

export default function useLocationDetails() {
  const {
    mutate: getLocationDetails,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: { gid: string }) => {
      const response = await fetch(
        `/api/locations/details?${new URLSearchParams(inputs)}`,
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Location>;
    },
  });

  return { getLocationDetails, error, isPending, reset };
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

export default function useUpdateEventSoldOut(
  organizationId: string,
  eventId: string,
  options?: {
    onError?: (error: Error) => void;
  },
) {
  const queryClient = useQueryClient();

  const { mutate: updateEventSoldOut, isPending } = useMutation({
    mutationFn: async () => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events/${eventId}/sold-out`,
        { method: "PUT" },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["organizations", organizationId],
      }),
    onError: (error) => options?.onError?.(error),
  });

  return {
    updateEventSoldOut,
    isPending,
  };
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

export default function useDeleteOrganizationTrack(organizationId: string) {
  const queryClient = useQueryClient();

  const {
    mutate: deleteOrganizationTrack,
    error,
    isPending,
  } = useMutation({
    mutationFn: async (trackId: string) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/audios/${trackId}`,
        { method: "DELETE" },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["organizations", organizationId, "tracks"],
      }),
  });

  return {
    deleteOrganizationTrack,
    error,
    isPending,
  };
}

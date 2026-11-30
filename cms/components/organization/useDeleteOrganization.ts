import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { Me } from "@/lib/types";

export default function useDeleteOrganization(organizationId: string) {
  const queryClient = useQueryClient();

  const {
    mutate: deleteOrganization,
    error,
    isPending,
  } = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/organizations/${organizationId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<{ id: string }>;
    },
    onSuccess: ({ id }) => {
      queryClient.setQueryData<Me>(["me"], (prev) =>
        prev
          ? {
              ...prev,
              organizations: prev.organizations.filter(
                (organization) => organization.id !== id,
              ),
            }
          : prev,
      );
    },
  });

  return {
    deleteOrganization,
    error,
    isPending,
  };
}

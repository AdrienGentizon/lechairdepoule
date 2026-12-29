import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { OrganizationCapacityInput } from "@/lib/validation";

export default function useUpdateOrganizationCapacity(
  organizationId: string,
  options?: {
    onSuccess?: () => void;
  },
) {
  const queryClient = useQueryClient();

  const {
    mutate: updateOrganizationCapacity,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: OrganizationCapacityInput) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/capacity`,
        { method: "PUT", body: JSON.stringify(inputs) },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      options?.onSuccess?.();
    },
  });

  return {
    updateOrganizationCapacity,
    error,
    isPending,
    reset,
  };
}

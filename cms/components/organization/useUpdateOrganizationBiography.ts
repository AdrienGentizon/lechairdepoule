import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { OrganizationWithProfile } from "@/lib/types";
import { OrganizationBiographyInput } from "@/lib/validation";

export default function useUpdateOrganizationBiography(organizationId: string) {
  const queryClient = useQueryClient();

  const {
    mutate: updateOrganizationBiography,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: OrganizationBiographyInput) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/biography`,
        { method: "PUT", body: JSON.stringify(inputs) },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<
        OrganizationWithProfile["profile"]["biography"]
      >;
    },
    onSuccess: (biography) => {
      queryClient.setQueryData<OrganizationWithProfile>(
        ["organizations", organizationId],
        (prev) =>
          prev ? { ...prev, profile: { ...prev.profile, biography } } : prev,
      );
    },
  });

  return {
    updateOrganizationBiography,
    error,
    reset,
    isPending,
  };
}

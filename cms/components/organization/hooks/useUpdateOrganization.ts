import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { Organization } from "@cdp/lib/types";

import { Me } from "@/lib/types";
import { OrganizationUpdateInput } from "@/lib/validation";

export default function useUpdateOrganization(organizationId: string) {
  const queryClient = useQueryClient();

  const {
    mutate: updateOrganization,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: OrganizationUpdateInput) => {
      const response = await fetch(`/api/organizations/${organizationId}`, {
        method: "PATCH",
        body: JSON.stringify(inputs),
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Organization>;
    },
    onSuccess: (organization) => {
      queryClient.setQueryData<Me>(["me"], (prev) =>
        prev
          ? {
              ...prev,
              organizations: prev.organizations.map((previous) =>
                previous.id === organization.id ? organization : previous,
              ),
            }
          : prev,
      );
    },
  });

  return {
    updateOrganization,
    error,
    reset,
    isPending,
  };
}

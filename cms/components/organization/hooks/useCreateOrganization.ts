import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useRouter } from "next/navigation";

import CustomError from "@cdp/lib/CustomError";
import { Organization } from "@cdp/lib/types";

import { Me } from "@/lib/types";
import {
  NonVenueOrganizationInput,
  VenueOrganizationInput,
} from "@/lib/validation";

export default function useCreateOrganization(options?: {
  onSuccess?: (organization: Organization) => void;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    mutate: createOrganization,
    error,
    isPending,
  } = useMutation({
    mutationFn: async (
      inputs: NonVenueOrganizationInput | VenueOrganizationInput,
    ) => {
      const response = await fetch(`/api/organizations`, {
        method: "POST",
        body: JSON.stringify(inputs),
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Organization>;
    },
    onSuccess: (organization) => {
      queryClient.setQueryData<Organization[]>(["organizations"], (prev) =>
        prev ? [organization, ...prev] : prev,
      );
      queryClient.setQueryData<Me>(["me"], (prev) =>
        prev
          ? { ...prev, organizations: [organization, ...prev.organizations] }
          : prev,
      );
      options?.onSuccess?.(organization);
      router.refresh();
    },
  });

  return {
    createOrganization,
    error,
    isPending,
  };
}

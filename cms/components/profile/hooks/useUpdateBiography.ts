import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { Profile } from "@/lib/types";
import { OrganizationBiographyInput } from "@/lib/validation";

export default function useUpdateBiography({
  owner,
}: {
  owner: { type: "user" } | { type: "organization"; organizationId: string };
}) {
  const endpoint =
    owner.type === "user"
      ? "/api/me/profile"
      : `/api/organizations/${owner.organizationId}`;
  const queryKey =
    owner.type === "user"
      ? ["me", "profile"]
      : ["organizations", owner.organizationId];
  const queryClient = useQueryClient();

  const {
    mutate: updateBiography,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: OrganizationBiographyInput) => {
      const response = await fetch(`${endpoint}/biography`, {
        method: "PUT",
        body: JSON.stringify(inputs),
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Profile["biography"]>;
    },
    onSuccess: (biography) => {
      queryClient.setQueryData<{ profile: Profile }>(queryKey, (prev) =>
        prev ? { ...prev, profile: { ...prev.profile, biography } } : prev,
      );
    },
  });

  return { updateBiography, error, reset, isPending };
}

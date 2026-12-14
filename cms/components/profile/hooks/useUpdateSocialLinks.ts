import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { OrganizationSocialLinksInput } from "@/lib/links";
import { Profile } from "@/lib/types";

export default function useUpdateSocialLinks({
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
    mutate: updateSocialLinks,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: OrganizationSocialLinksInput) => {
      const response = await fetch(`${endpoint}/social-links`, {
        method: "PUT",
        body: JSON.stringify(inputs),
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Profile["socialLinks"]>;
    },
    onSuccess: (socialLinks) => {
      queryClient.setQueryData<{ profile: Profile }>(queryKey, (prev) =>
        prev ? { ...prev, profile: { ...prev.profile, socialLinks } } : prev,
      );
    },
  });

  return { updateSocialLinks, error, reset, isPending };
}

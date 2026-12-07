import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { OrganizationSocialLinksInput } from "@/lib/links";
import { OrganizationWithProfile } from "@/lib/types";

export default function useUpdateOrganizationSocialLinks(
  organizationId: string,
) {
  const queryClient = useQueryClient();

  const {
    mutate: updateOrganizationSocialLinks,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (inputs: OrganizationSocialLinksInput) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/social-links`,
        { method: "PUT", body: JSON.stringify(inputs) },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<
        OrganizationWithProfile["profile"]["socialLinks"]
      >;
    },
    onSuccess: (socialLinks) => {
      queryClient.setQueryData<OrganizationWithProfile>(
        ["organizations", organizationId],
        (prev) =>
          prev ? { ...prev, profile: { ...prev.profile, socialLinks } } : prev,
      );
    },
  });

  return {
    updateOrganizationSocialLinks,
    error,
    reset,
    isPending,
  };
}

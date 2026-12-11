import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { OrganizationWithProfile } from "@/lib/types";

export default function useOrganization(organizationId: string | undefined) {
  const {
    data: organization,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["organizations", organizationId],
    enabled: Boolean(organizationId),
    queryFn: async () => {
      const response = await fetch(`/api/organizations/${organizationId}`, {
        method: "GET",
      });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<OrganizationWithProfile>;
    },
  });

  return {
    organization,
    isLoading,
    error,
  };
}

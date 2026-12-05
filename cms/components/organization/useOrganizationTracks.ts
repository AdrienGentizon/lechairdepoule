import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { OrganizationTrack } from "@/lib/types";

export default function useOrganizationTracks(organizationId: string) {
  const {
    data: tracks = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["organizations", organizationId, "tracks"],
    queryFn: async () => {
      const response = await fetch(
        `/api/organizations/${organizationId}/audios`,
        { method: "GET" },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<OrganizationTrack[]>;
    },
  });

  return {
    tracks,
    isLoading,
    error,
  };
}

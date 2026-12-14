import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { Subscriptions } from "@/lib/types";

export default function useSubscriptions() {
  const queryClient = useQueryClient();

  const {
    data: subscriptions = { organizations: [] },
    isLoading,
    error: loadError,
  } = useQuery({
    queryKey: ["me", "subscriptions"],
    queryFn: async (): Promise<Subscriptions> => {
      const response = await fetch(`/api/me/subscriptions`, { method: "GET" });

      if (response.status === 401) return { organizations: [] };
      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json();
    },
  });

  const {
    mutate,
    error: toggleError,
    isPending,
  } = useMutation({
    mutationFn: async ({
      organizationId,
      method,
    }: {
      organizationId: string;
      method: "PUT" | "DELETE";
    }) => {
      const response = await fetch(`/api/me/subscriptions/${organizationId}`, {
        method,
      });

      if (!response.ok) throw await CustomError.fromResponse(response);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["me", "subscriptions"] }),
  });

  const isSubscribed = (organizationId: string) =>
    subscriptions.organizations.some(({ id }) => id === organizationId);

  const toggleOrganization = (organizationId: string) =>
    mutate({
      organizationId,
      method: isSubscribed(organizationId) ? "DELETE" : "PUT",
    });

  return {
    subscriptions,
    isSubscribed,
    toggleOrganization,
    isLoading,
    isPending,
    error: loadError ?? toggleError,
  };
}

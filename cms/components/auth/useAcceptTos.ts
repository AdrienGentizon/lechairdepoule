import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { Me } from "@/lib/types";

export default function useAcceptTos() {
  const queryClient = useQueryClient();

  const {
    mutate: acceptTos,
    error,
    isPending,
  } = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/me/tos`, { method: "POST" });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<{ cmsTosAcceptedAt: string }>;
    },
    onSuccess: ({ cmsTosAcceptedAt }) => {
      queryClient.setQueryData<Me>(["me"], (prev) =>
        prev ? { ...prev, cmsTosAcceptedAt } : prev,
      );
    },
  });

  return {
    acceptTos,
    error,
    isPending,
  };
}

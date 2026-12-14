import { useQuery } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";

import { Profile } from "@/lib/types";

export default function useUserProfile({ enabled }: { enabled: boolean }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["me", "profile"],
    enabled,
    queryFn: async () => {
      const response = await fetch(`/api/me/profile`, { method: "GET" });

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<{ profile: Profile }>;
    },
  });

  return { profile: data?.profile, isLoading, error };
}

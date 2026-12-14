import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import uploadImage from "@cdp/lib/image/uploadImage";

import { Profile } from "@/lib/types";

export default function useUpdateVisual({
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
    mutate: updateVisual,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (
      visual: { action: "REMOVE" } | { action: "REPLACE"; file: File },
    ) => {
      const response = await fetch(
        `${endpoint}/visual`,
        visual.action === "REMOVE"
          ? { method: "DELETE" }
          : {
              method: "PUT",
              body: JSON.stringify(
                await uploadImage({
                  file: visual.file,
                  presignedUrlEndpoint: `${endpoint}/images/presigned-url`,
                }),
              ),
            },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Profile["image"]>;
    },
    onSuccess: (image) => {
      queryClient.setQueryData<{ profile: Profile }>(queryKey, (prev) =>
        prev ? { ...prev, profile: { ...prev.profile, image } } : prev,
      );
    },
  });

  return { updateVisual, error, reset, isPending };
}

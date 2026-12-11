import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import uploadImage from "@cdp/lib/image/uploadImage";

import { OrganizationWithProfile } from "@/lib/types";

export default function useUpdateOrganizationVisual(organizationId: string) {
  const queryClient = useQueryClient();

  const {
    mutate: updateOrganizationVisual,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async (
      visual: { action: "REMOVE" } | { action: "REPLACE"; file: File },
    ) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/visual`,
        visual.action === "REMOVE"
          ? { method: "DELETE" }
          : {
              method: "PUT",
              body: JSON.stringify(
                await uploadImage({
                  file: visual.file,
                  presignedUrlEndpoint: `/api/organizations/${organizationId}/images/presigned-url`,
                }),
              ),
            },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<
        OrganizationWithProfile["profile"]["image"]
      >;
    },
    onSuccess: (image) => {
      queryClient.setQueryData<OrganizationWithProfile>(
        ["organizations", organizationId],
        (prev) =>
          prev ? { ...prev, profile: { ...prev.profile, image } } : prev,
      );
    },
  });

  return {
    updateOrganizationVisual,
    error,
    reset,
    isPending,
  };
}

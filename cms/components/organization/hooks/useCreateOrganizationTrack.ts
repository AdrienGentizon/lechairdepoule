import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import uploadAudio from "@cdp/lib/audio/uploadAudio";

import { OrganizationTrackInput } from "@/lib/validation";

export default function useCreateOrganizationTrack(organizationId: string) {
  const queryClient = useQueryClient();

  const {
    mutate: createOrganizationTrack,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async ({ file, title, credits }: OrganizationTrackInput) => {
      const { objectKey } = await uploadAudio({
        file,
        presignedUrlEndpoint: `/api/organizations/${organizationId}/audios/presigned-url`,
      });

      const response = await fetch(
        `/api/organizations/${organizationId}/audios`,
        {
          method: "POST",
          body: JSON.stringify({ objectKey, title, credits }),
        },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["organizations", organizationId, "tracks"],
      }),
  });

  return {
    createOrganizationTrack,
    error,
    reset,
    isPending,
  };
}

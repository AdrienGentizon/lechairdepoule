import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { toMonthParam } from "@cdp/lib/date";
import uploadImage from "@cdp/lib/image/uploadImage";
import { Event } from "@cdp/lib/types";

import updateEventsCache from "@/components/event/updateEventsCache";
import { EventInput } from "@/lib/validation";

export default function useCreateEvent(
  organizationId: string,
  options?: {
    onSuccess?: (event: Event) => void;
  },
) {
  const queryClient = useQueryClient();

  const {
    mutate: createEvent,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async ({
      inputs,
      cover,
    }: {
      inputs: Omit<EventInput, "cover">;
      cover:
        | { action: "KEEP" }
        | { action: "REMOVE" }
        | { action: "REPLACE"; file: File };
    }) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events`,
        {
          method: "POST",
          body: JSON.stringify({
            ...inputs,
            cover:
              cover.action === "REPLACE"
                ? await uploadImage({
                    file: cover.file,
                    presignedUrlEndpoint: `/api/organizations/${organizationId}/images/presigned-url`,
                  })
                : null,
          } satisfies EventInput),
        },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Event>;
    },
    onSuccess: (event) => {
      updateEventsCache(queryClient, organizationId, (events, month) =>
        toMonthParam(new Date(event.startDate)) === month
          ? [event, ...events].toSorted((a, b) =>
              `${b.startDate}T${b.startTime ?? ""}`.localeCompare(
                `${a.startDate}T${a.startTime ?? ""}`,
              ),
            )
          : events,
      );
      queryClient.setQueryData<Event>(
        ["organizations", organizationId, "events", event.id],
        event,
      );
      options?.onSuccess?.(event);
    },
  });

  return {
    createEvent,
    error,
    isPending,
    reset,
  };
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import CustomError from "@cdp/lib/CustomError";
import { toMonthParam } from "@cdp/lib/date";
import uploadImage from "@cdp/lib/image/uploadImage";
import { Event } from "@cdp/lib/types";

import updateEventsCache from "@/components/event/updateEventsCache";
import { EventInput, EventUpdateInput } from "@/lib/validation";

export default function useUpdateEvent(
  organizationId: string,
  eventId: string,
  options?: {
    onSuccess?: (event: Event) => void;
    onError?: (error: Error) => void;
  },
) {
  const queryClient = useQueryClient();

  const {
    mutate: updateEvent,
    error,
    isPending,
    reset,
  } = useMutation({
    mutationFn: async ({
      inputs,
      cover,
    }: {
      inputs: Omit<EventInput, "type" | "cover">;
      cover:
        | { action: "KEEP" }
        | { action: "REMOVE" }
        | { action: "REPLACE"; file: File };
    }) => {
      const response = await fetch(
        `/api/organizations/${organizationId}/events/${eventId}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            ...inputs,
            cover:
              cover.action === "REPLACE"
                ? {
                    action: "REPLACE",
                    ...(await uploadImage({
                      file: cover.file,
                      presignedUrlEndpoint: `/api/organizations/${organizationId}/images/presigned-url`,
                    })),
                  }
                : cover,
          } satisfies EventUpdateInput),
        },
      );

      if (!response.ok) throw await CustomError.fromResponse(response);

      return response.json() as Promise<Event>;
    },
    onSuccess: (event) => {
      updateEventsCache(queryClient, organizationId, (events, month) => {
        const withoutEvent = events.filter(({ id }) => id !== event.id);
        if (toMonthParam(new Date(event.startDate)) !== month) {
          return withoutEvent;
        }
        return [...withoutEvent, event].toSorted((a, b) =>
          `${a.startDate}T${a.startTime ?? ""}`.localeCompare(
            `${b.startDate}T${b.startTime ?? ""}`,
          ),
        );
      });
      queryClient.setQueryData<Event>(
        ["organizations", organizationId, "events", event.id],
        event,
      );
      options?.onSuccess?.(event);
    },
    onError: (error) => options?.onError?.(error),
  });

  return {
    updateEvent,
    error,
    isPending,
    reset,
  };
}

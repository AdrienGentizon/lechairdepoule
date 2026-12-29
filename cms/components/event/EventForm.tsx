"use client";

import {
  CircleNotchIcon,
  FloppyDiskBackIcon,
  ImageIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { useState } from "react";

import z from "zod";

import dictionaries from "@cdp/lib/i18n/dictionaries/forms";
import { Event } from "@cdp/lib/types";
import Button, { buttonClassName } from "@cdp/ui/Button";
import {
  ErrorMessage,
  HintOrErrorMessage,
  Input,
  InputField,
  Label,
} from "@cdp/ui/Form";
import UploadFileButton from "@cdp/ui/UploadFileButton";
import cn from "@cdp/ui/cn";

import EventTicketsInput from "@/components/event/EventTicketsInput";
import useT from "@/components/i18n/useT";
import AdvancedLocationInput from "@/components/location/AdvancedLocationInput";
import toLocationErrors from "@/components/location/toLocationErrors";
import { EventInput, EventInputSchema, frErrorMap } from "@/lib/validation";

function toNullableString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : null;
}

export default function EventForm({
  eventType,
  defaultValue,
  defaultLocation,
  ticketing,
  tosHref,
  isPending,
  error,
  onSubmit,
}: {
  eventType: Event["type"];
  defaultValue?: Event;
  defaultLocation?: Event["location"];
  ticketing?: { organizationId: string; capacity: number | null };
  tosHref: string;
  isPending: boolean;
  error?: Error | null;
  onSubmit: (
    inputs: Omit<EventInput, "cover">,
    cover:
      | { action: "KEEP" }
      | { action: "REMOVE" }
      | { action: "REPLACE"; file: File },
  ) => void;
}) {
  const dictionary = useT(dictionaries);
  const isUpdate = defaultValue !== undefined;
  const soldTickets = defaultValue?.soldTickets ?? 0;

  const [cover, setCover] = useState<
    | { action: "KEEP" }
    | { action: "REMOVE" }
    | { action: "REPLACE"; file: File; previewUrl: string }
  >({ action: "KEEP" });
  const coverPreviewUrl =
    cover.action === "REPLACE"
      ? cover.previewUrl
      : cover.action === "KEEP"
        ? defaultValue?.imageUrl
        : null;
  const initialLocation = defaultValue?.location ?? defaultLocation ?? null;
  const [location, setLocation] = useState<EventInput["location"]>(
    initialLocation ? { source: "db", id: initialLocation.id } : null,
  );
  const [locationErrors, setLocationErrors] = useState<
    Partial<ReturnType<typeof toLocationErrors>>
  >({});
  const [errors, setErrors] = useState<
    Partial<Record<keyof EventInput | "tos", string[]>>
  >({});

  const resetError = (key: keyof EventInput | "tos") =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  return (
    <form
      className="grid grid-cols-1 grid-rows-[minmax(0,1fr)_auto]"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPending) return;

        const formData = new FormData(e.currentTarget);
        const tosAccepted = isUpdate || formData.get("tos") === "on";
        const endDate = toNullableString(formData.get("endDate"));
        const capacity = toNullableString(formData.get("capacity"));

        const parsedInputs = EventInputSchema.omit({ cover: true }).safeParse(
          {
            type: eventType,
            title: toNullableString(formData.get("title")) ?? "",
            shortDescription: toNullableString(
              formData.get("shortDescription"),
            ),
            description: toNullableString(formData.get("description")) ?? "",
            startDate: toNullableString(formData.get("startDate")) ?? "",
            startTime: toNullableString(formData.get("startTime")),
            endDate,
            endTime: endDate ? toNullableString(formData.get("endTime")) : null,
            timezone:
              defaultValue?.timezone ??
              Intl.DateTimeFormat().resolvedOptions().timeZone,
            price: toNullableString(formData.get("price")),
            venue: toNullableString(formData.get("venue")),
            location,
            url: toNullableString(formData.get("url")),
            capacity: capacity === null ? null : Number.parseFloat(capacity),
          },
          { error: frErrorMap },
        );
        const maxTickets = Math.max(ticketing?.capacity ?? 0, soldTickets);
        const isBelowSold = capacity !== null && Number(capacity) < soldTickets;
        const isOverCapacity =
          capacity !== null && Number(capacity) > maxTickets;
        const isOutOfRange = isBelowSold || isOverCapacity;

        if (!parsedInputs.success || !tosAccepted || isOutOfRange) {
          setLocationErrors(
            parsedInputs.success
              ? {}
              : toLocationErrors(parsedInputs.error.issues),
          );
          return setErrors({
            ...(parsedInputs.success
              ? {}
              : z.flattenError(parsedInputs.error).fieldErrors),
            tos: tosAccepted ? undefined : ["requis"],
            ...(isOutOfRange
              ? {
                  capacity: [
                    isBelowSold
                      ? dictionary.event_tickets_below_sold(soldTickets)
                      : dictionary.event_tickets_hint(maxTickets),
                  ],
                }
              : {}),
          });
        }

        if (
          eventType === "EVENT" &&
          !parsedInputs.data.location &&
          !window.confirm(dictionary.event_no_location_confirm)
        ) {
          return;
        }

        onSubmit(
          parsedInputs.data,
          cover.action === "REPLACE"
            ? { action: "REPLACE", file: cover.file }
            : cover,
        );
      }}
    >
      <div className="relative flex flex-col overflow-y-auto p-1">
        <InputField
          label={dictionary.event_title_label}
          hint={dictionary.event_title_hint}
          id="title"
          name="title"
          required
          autoFocus={!isUpdate}
          defaultValue={defaultValue?.title}
          errors={errors.title}
          onResetError={() => resetError("title")}
        />

        <InputField
          label={dictionary.event_short_description_label}
          hint={dictionary.event_short_description_hint}
          id="shortDescription"
          name="shortDescription"
          defaultValue={defaultValue?.shortDescription ?? ""}
          errors={errors.shortDescription}
          onResetError={() => resetError("shortDescription")}
        />

        <div className="flex flex-col">
          <Label htmlFor="description">
            {dictionary.event_description_label}
            <span aria-hidden>*</span>
          </Label>
          <textarea
            id="description"
            name="description"
            required
            defaultValue={defaultValue?.description ?? ""}
            aria-describedby="hints--description errors--description"
            aria-invalid={(errors.description ?? []).length > 0}
            onChange={() => resetError("description")}
            className="font-courier border-foreground bg-background min-h-20 w-full min-w-0 rounded-sm border px-2 py-1"
          />
          <HintOrErrorMessage
            id="description"
            hint={dictionary.event_description_hint}
            errors={errors.description ?? []}
          />
        </div>

        <div
          className={cn(
            "grid grid-cols-1 gap-4",
            eventType === "EVENT" && "sm:grid-cols-2",
          )}
        >
          <div className="flex flex-col">
            <Label htmlFor="startDate">
              {eventType === "EVENT"
                ? dictionary.event_start_date_label
                : dictionary.event_release_date_label}
              <span aria-hidden>*</span>
            </Label>
            <div className="flex gap-2">
              <Input
                id="startDate"
                name="startDate"
                type="date"
                required
                defaultValue={defaultValue?.startDate ?? ""}
                aria-describedby="hints--startDate errors--startDate"
                aria-invalid={(errors.startDate ?? []).length > 0}
                onChange={() => resetError("startDate")}
              />
              {eventType === "EVENT" && (
                <Input
                  id="startTime"
                  name="startTime"
                  type="time"
                  defaultValue={defaultValue?.startTime ?? ""}
                  aria-label={dictionary.event_start_time_label}
                  className="w-28 shrink-0"
                  aria-invalid={(errors.startTime ?? []).length > 0}
                  onChange={() => resetError("startTime")}
                />
              )}
            </div>
            <HintOrErrorMessage
              id="startDate"
              errors={[
                ...(errors.startDate ?? []),
                ...(errors.startTime ?? []),
              ]}
            />
          </div>

          {eventType === "EVENT" && (
            <div className="flex flex-col">
              <Label htmlFor="endDate">{dictionary.event_end_date_label}</Label>
              <div className="flex gap-2">
                <Input
                  id="endDate"
                  name="endDate"
                  type="date"
                  defaultValue={defaultValue?.endDate ?? ""}
                  aria-describedby="hints--endDate errors--endDate"
                  aria-invalid={(errors.endDate ?? []).length > 0}
                  onChange={() => resetError("endDate")}
                />
                <Input
                  id="endTime"
                  name="endTime"
                  type="time"
                  defaultValue={defaultValue?.endTime ?? ""}
                  aria-label={dictionary.event_end_time_label}
                  className="w-28 shrink-0"
                  aria-invalid={(errors.endTime ?? []).length > 0}
                  onChange={() => resetError("endTime")}
                />
              </div>
              <HintOrErrorMessage
                id="endDate"
                errors={[...(errors.endDate ?? []), ...(errors.endTime ?? [])]}
              />
            </div>
          )}
        </div>

        {eventType === "EVENT" && (
          <>
            <InputField
              label={dictionary.event_price_label}
              id="price"
              name="price"
              defaultValue={defaultValue?.price ?? ""}
              errors={errors.price}
              onResetError={() => resetError("price")}
            />
            <EventTicketsInput
              ticketing={ticketing}
              sold={soldTickets}
              defaultCapacity={
                typeof defaultValue?.availableTickets === "number"
                  ? defaultValue.availableTickets + soldTickets
                  : null
              }
              errors={errors.capacity}
              onResetError={() => resetError("capacity")}
            />
            <AdvancedLocationInput
              defaultLocation={initialLocation}
              defaultValue={
                defaultValue?.venue
                  ? { location: { name: defaultValue.venue } }
                  : undefined
              }
              errors={{ venue: errors.venue, ...locationErrors }}
              onResetError={() => {
                resetError("venue");
                setLocationErrors({});
              }}
              onChange={setLocation}
            />
          </>
        )}

        <InputField
          label={dictionary.event_url_label}
          hint={dictionary.event_url_hint}
          id="url"
          name="url"
          type="url"
          placeholder="https://"
          defaultValue={defaultValue?.url ?? ""}
          errors={errors.url}
          onResetError={() => resetError("url")}
        />

        <div className="flex flex-col gap-2 pb-4">
          <span className="text-sm font-black leading-loose">
            {dictionary.event_cover_label}
          </span>
          {coverPreviewUrl ? (
            <div className="grid grid-cols-[1fr_auto] items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                src={coverPreviewUrl}
                className="h-auto max-h-64 w-full rounded-sm bg-neutral-900 object-contain"
              />
              <button
                type="button"
                className="cursor-pointer"
                onClick={() => {
                  if (cover.action === "REPLACE")
                    URL.revokeObjectURL(cover.previewUrl);
                  setCover({ action: "REMOVE" });
                }}
              >
                <TrashIcon size={20} aria-hidden className="text-red-500" />
                <span className="sr-only">{dictionary.event_cover_remove}</span>
              </button>
            </div>
          ) : (
            <UploadFileButton
              className={buttonClassName({ variant: "secondary" })}
              isPending={isPending}
              uploadFile={(file) => {
                setCover({
                  action: "REPLACE",
                  file,
                  previewUrl: URL.createObjectURL(file),
                });
              }}
            >
              <ImageIcon size={18} aria-hidden />
              {dictionary.event_cover_select}
            </UploadFileButton>
          )}
        </div>
      </div>

      <footer className="flex flex-col gap-2 pt-4">
        {!isUpdate && (
          <div className="flex items-center gap-2">
            <input
              id="tos"
              name="tos"
              type="checkbox"
              className="accent-purple-300"
              aria-invalid={(errors.tos ?? []).length > 0}
              onChange={() => resetError("tos")}
            />
            <label
              htmlFor="tos"
              className={cn("text-sm", errors.tos && "text-red-400")}
            >
              {dictionary.event_tos_before}
              <a
                href={tosHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-300 underline transition-colors hover:text-purple-400"
              >
                {dictionary.event_tos_link}
              </a>
              {dictionary.event_tos_after}
            </label>
          </div>
        )}
        <Button type="submit" aria-disabled={isPending}>
          {isPending ? (
            <CircleNotchIcon
              size={18}
              aria-hidden
              className="motion-safe:animate-spin"
            />
          ) : (
            <FloppyDiskBackIcon size={18} aria-hidden />
          )}
          {isUpdate
            ? dictionary.event_save
            : eventType === "EVENT"
              ? dictionary.event_create_submit
              : dictionary.event_create_release_submit}
        </Button>
        <p role="status" className="sr-only">
          {isPending ? dictionary.event_saving : ""}
        </p>
        {error && <ErrorMessage role="alert">{error.message}</ErrorMessage>}
      </footer>
    </form>
  );
}

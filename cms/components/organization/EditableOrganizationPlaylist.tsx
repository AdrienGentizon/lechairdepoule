import { PlayCircleIcon, PlusIcon } from "@phosphor-icons/react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import Loader from "@cdp/ui/Loader";
import cn from "@cdp/ui/cn";

import useT from "@/components/i18n/useT";
import CreateOrganizationTrackTrigger from "@/components/organization/CreateOrganizationTrackTrigger";
import useOrganization from "@/components/organization/useOrganization";

const PLACEHOLDER_TRACKS = [
  { title: "Track #1", isPlaying: false },
  { title: "Track #2", isPlaying: true },
  { title: "Track #3", isPlaying: false },
];

export default function EditableOrganizationPlaylist({
  organizationId,
}: {
  organizationId: string;
}) {
  const dictionary = useT(dictionaries);
  const { organization, isLoading } = useOrganization(organizationId);

  if (isLoading)
    return (
      <div className="min-h-18 relative">
        <Loader />
      </div>
    );

  return (
    <>
      {organization?.isOwner && (
        <CreateOrganizationTrackTrigger
          organizationId={organization.id}
          render={
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-3 top-3 border-neutral-700"
            />
          }
        >
          <PlusIcon weight="bold" aria-hidden />
          <span className="sr-only">{dictionary.organization_track_add}</span>
        </CreateOrganizationTrackTrigger>
      )}
      <ul className="min-h-18">
        {PLACEHOLDER_TRACKS.map(({ title, isPlaying }) => (
          <li key={title}>
            <button
              className={cn(
                "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2",
                isPlaying && "animate-rainbow",
              )}
            >
              <PlayCircleIcon size={24} weight="fill" aria-hidden />
              <span className="@container overflow-hidden whitespace-nowrap text-left">
                <span
                  className={cn(
                    "font-courier flex w-max motion-reduce:animate-none",
                    isPlaying && "animate-marquee",
                  )}
                >
                  <span className="min-w-[100cqw] pr-8">{title}</span>
                  <span className="min-w-[100cqw] pr-8" aria-hidden>
                    {title}
                  </span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

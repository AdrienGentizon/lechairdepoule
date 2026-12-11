import { PlusIcon, SpeakerXIcon, TrashIcon } from "@phosphor-icons/react";

import { useState } from "react";

import dictionaries from "@cdp/lib/i18n/dictionaries/pages";
import Button from "@cdp/ui/Button";
import { ErrorMessage } from "@cdp/ui/Form";
import Loader from "@cdp/ui/Loader";

import useT from "@/components/i18n/useT";
import AudioTrack from "@/components/organization/audio/AudioTrack";
import CreateOrganizationTrackTrigger from "@/components/organization/audio/CreateOrganizationTrackTrigger";
import useDeleteOrganizationTrack from "@/components/organization/hooks/useDeleteOrganizationTrack";
import useOrganization from "@/components/organization/hooks/useOrganization";
import useOrganizationTracks from "@/components/organization/hooks/useOrganizationTracks";

export default function EditableOrganizationPlaylist({
  organizationId,
}: {
  organizationId: string;
}) {
  const dictionary = useT(dictionaries);
  const { organization, isLoading } = useOrganization(organizationId);

  const { tracks, isLoading: isLoadingTracks } =
    useOrganizationTracks(organizationId);
  const [playingTrack, setPlayingTrack] = useState<
    (typeof tracks)[number] | undefined
  >(undefined);
  const { deleteOrganizationTrack, error, isPending } =
    useDeleteOrganizationTrack(organizationId);

  if (isLoading || isLoadingTracks)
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
          trackCount={tracks.length}
          render={
            <Button
              variant="secondary"
              size="icon"
              title={dictionary.organization_track_add}
              className="absolute right-3 top-3 border-neutral-700"
            />
          }
        >
          <PlusIcon weight="bold" aria-hidden />
          <span className="sr-only">{dictionary.organization_track_add}</span>
        </CreateOrganizationTrackTrigger>
      )}
      {tracks.length === 0 && (
        <p className="min-h-18 font-courier flex flex-col items-center justify-center gap-1 text-sm font-medium text-neutral-100">
          <SpeakerXIcon size={18} aria-hidden />
          playlist vide
        </p>
      )}
      {tracks.length > 0 && (
        <ul className="min-h-18">
          {tracks.map((track) => {
            const isPlaying = playingTrack?.id === track.id;

            return (
              <li key={track.id} className="flex items-center gap-2">
                <AudioTrack
                  track={track}
                  isPlaying={isPlaying}
                  onToggle={() =>
                    setPlayingTrack(isPlaying ? undefined : track)
                  }
                  onEnded={() => setPlayingTrack(undefined)}
                />
                {organization?.isOwner && (
                  <button
                    type="button"
                    className="cursor-pointer"
                    aria-disabled={isPending}
                    onClick={() => {
                      if (isPending) return;
                      const confirmed = window.confirm(
                        dictionary.organization_track_delete_confirm(
                          track.title,
                        ),
                      );
                      if (confirmed) deleteOrganizationTrack(track.id);
                    }}
                  >
                    <TrashIcon
                      size={16}
                      aria-hidden
                      className="text-neutral-300"
                    />
                    <span className="sr-only">
                      {dictionary.organization_track_delete(track.title)}
                    </span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {error && <ErrorMessage role="alert">{error.message}</ErrorMessage>}
    </>
  );
}

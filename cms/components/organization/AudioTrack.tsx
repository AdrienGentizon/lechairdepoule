import { PauseCircleIcon, PlayCircleIcon } from "@phosphor-icons/react";

import { useEffect, useRef } from "react";

import cn from "@cdp/ui/cn";

import { OrganizationTrack } from "@/lib/types";

export default function AudioTrack({
  track,
  isPlaying,
  onToggle,
  onEnded,
}: {
  track: OrganizationTrack;
  isPlaying: boolean;
  onToggle: () => void;
  onEnded: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(() => {});
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying]);

  const Icon = isPlaying ? PauseCircleIcon : PlayCircleIcon;

  return (
    <>
      <button
        type="button"
        aria-pressed={isPlaying}
        onClick={onToggle}
        className={cn(
          "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2",
          isPlaying && "animate-rainbow",
        )}
      >
        <Icon size={24} weight="fill" aria-hidden />
        <span className="@container overflow-hidden whitespace-nowrap text-left">
          <span
            className={cn(
              "font-courier flex w-max motion-reduce:animate-none",
              isPlaying && "animate-marquee",
            )}
          >
            <span className="min-w-[100cqw] pr-8">{track.title}</span>
            <span className="min-w-[100cqw] pr-8" aria-hidden>
              {track.title}
            </span>
          </span>
        </span>
      </button>
      <audio
        ref={audioRef}
        src={track.url}
        preload="none"
        onEnded={onEnded}
        onError={onEnded}
      />
    </>
  );
}

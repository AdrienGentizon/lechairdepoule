"use client";

import { PlayCircleIcon } from "@phosphor-icons/react";

import { useState } from "react";

import Image from "next/image";

export default function YoutubeIframe({
  youtubeId,
  title,
}: {
  youtubeId: string;
  title: string;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbnailQuality, setThumbnailQuality] = useState<
    "hqdefault" | "mqdefault"
  >("hqdefault");

  if (!isPlaying) {
    return (
      <div className="relative aspect-video w-full">
        <Image
          src={`https://img.youtube.com/vi/${youtubeId}/${thumbnailQuality}.jpg`}
          alt={title}
          fill
          className="object-cover"
          unoptimized
          onError={() => setThumbnailQuality("mqdefault")}
        />
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="sr-only">Lire la vidéo {title}</span>
          <PlayCircleIcon
            size={48}
            aria-hidden
            weight="fill"
            className="animate-rainbow rounded-full opacity-75 motion-reduce:animate-none"
          />
        </button>
      </div>
    );
  }

  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
      title={title}
      className="aspect-video w-full"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}

"use client";

import { ReactNode } from "react";

import Dialog from "@cdp/ui/Dialog";

import ContentfulImage from "@/components/ContentfulImage";

export default function AlbumCoverDialog({
  picture,
  title,
  credits,
  children,
}: {
  picture: { url: string; width: number; height: number };
  title: string;
  credits: string | null;
  children: ReactNode;
}) {
  const aspectRatio = picture.width / picture.height;
  return (
    <Dialog>
      <Dialog.Trigger className="cursor-zoom-in">{children}</Dialog.Trigger>
      <Dialog.Content variant="immersive">
        <figure className="grid grid-rows-[1fr_auto] landscape:h-dvh">
          <ContentfulImage
            src={picture.url}
            alt={`${title} remake`}
            width={picture.width}
            height={picture.height}
            sizes={`(orientation: landscape) calc(100vh * ${aspectRatio}), 100vw`}
            className="min-h-0 object-contain portrait:h-auto portrait:w-dvw landscape:h-full landscape:w-auto"
          />
          <figcaption className="p-4">
            <Dialog.Title>{title}</Dialog.Title>
            {credits && (
              <Dialog.Description
                className={"text-sm font-light text-neutral-200"}
              >
                {credits}
              </Dialog.Description>
            )}
          </figcaption>
        </figure>
      </Dialog.Content>
    </Dialog>
  );
}

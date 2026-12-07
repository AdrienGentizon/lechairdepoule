import {
  siApplemusic,
  siBandcamp,
  siBandsintown,
  siBeatport,
  siBluesky,
  siDeezer,
  siDiscogs,
  siFacebook,
  siInstagram,
  siLinktree,
  siMixcloud,
  siSoundcloud,
  siSpotify,
  siX,
  siYoutube,
} from "simple-icons";
import { z } from "zod";

import { SocialPlatformSchema } from "@/lib/links";

type SocialPlatform = z.infer<typeof SocialPlatformSchema>;

export const socialPlatformLabels = {
  instagram: siInstagram.title,
  facebook: siFacebook.title,
  youtube: siYoutube.title,
  spotify: siSpotify.title,
  bandcamp: siBandcamp.title,
  soundcloud: siSoundcloud.title,
  apple_music: siApplemusic.title,
  deezer: siDeezer.title,
  mixcloud: siMixcloud.title,
  beatport: siBeatport.title,
  linktree: siLinktree.title,
  bluesky: siBluesky.title,
  x: siX.title,
  bandsintown: siBandsintown.title,
  discogs: siDiscogs.title,
} satisfies Record<SocialPlatform, string>;

const socialPlatformIcons = {
  instagram: siInstagram,
  facebook: siFacebook,
  youtube: siYoutube,
  spotify: siSpotify,
  bandcamp: siBandcamp,
  soundcloud: siSoundcloud,
  apple_music: siApplemusic,
  deezer: siDeezer,
  mixcloud: { ...siMixcloud, hex: "ffffff" },
  beatport: siBeatport,
  linktree: siLinktree,
  bluesky: siBluesky,
  x: { ...siX, hex: "ffffff" },
  bandsintown: siBandsintown,
  discogs: { ...siDiscogs, hex: "ffffff" },
} satisfies Record<SocialPlatform, { path: string; hex: string }>;

export default function SocialPlatformIcon({
  platform,
  size = 18,
}: {
  platform: SocialPlatform;
  size?: number;
}) {
  const { path, hex } = socialPlatformIcons[platform];

  return (
    <svg
      role="img"
      aria-hidden
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={`#${hex}`}
    >
      <path d={path} />
    </svg>
  );
}

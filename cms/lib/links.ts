import z from "zod";

export const SocialPlatformSchema = z.enum([
  "bandcamp",
  "soundcloud",
  "mixcloud",
  "beatport",
  "discogs",
  "bandsintown",
  "deezer",
  "spotify",
  "apple_music",
  "bluesky",
  "linktree",
  "instagram",
  "youtube",
  "x",
  "facebook",
]);

const platformHosts = {
  bandcamp: ["bandcamp.com"],
  soundcloud: ["soundcloud.com"],
  mixcloud: ["mixcloud.com"],
  beatport: ["beatport.com"],
  discogs: ["discogs.com"],
  bandsintown: ["bandsintown.com"],
  deezer: ["deezer.com"],
  spotify: ["spotify.com"],
  apple_music: ["music.apple.com"],
  bluesky: ["bsky.app"],
  linktree: ["linktr.ee"],
  instagram: ["instagram.com"],
  youtube: ["youtube.com", "youtu.be"],
  x: ["x.com", "twitter.com"],
  facebook: ["facebook.com"],
} satisfies Record<z.infer<typeof SocialPlatformSchema>, string[]>;

export const SocialLinkSchema = z
  .object({
    platform: SocialPlatformSchema,
    url: z
      .url({ protocol: /^https$/ })
      .max(500)
      .transform((url) => new URL(url).href),
  })
  .refine(
    ({ platform, url }) => {
      const { username, password, hostname } = new URL(url);
      if (username || password) return false;

      return platformHosts[platform].some(
        (host) => hostname === host || hostname.endsWith(`.${host}`),
      );
    },
    {
      error: "lien invalide pour cette plateforme",
      path: ["url"],
      when: ({ issues }) => issues.length === 0,
    },
  );

export function dropInvalidSocialLinks(links: unknown[]) {
  return links.flatMap((link) => {
    const parsedLink = SocialLinkSchema.safeParse(link);
    return parsedLink.success ? [parsedLink.data] : [];
  });
}

export const OrganizationSocialLinksSchema = z.discriminatedUnion("version", [
  z.object({
    version: z.literal("1"),
    links: z.array(SocialLinkSchema),
  }),
]);

export type OrganizationSocialLinks = z.infer<
  typeof OrganizationSocialLinksSchema
>;

export const OrganizationSocialLinksInputSchema = z.object({
  links: z.array(SocialLinkSchema).max(SocialPlatformSchema.options.length),
});

export type OrganizationSocialLinksInput = z.infer<
  typeof OrganizationSocialLinksInputSchema
>;

export const OrganizationSocialLinksBodySchema = z.object({
  links: z.array(z.unknown()).max(SocialPlatformSchema.options.length),
});

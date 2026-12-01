import type { MetadataRoute } from "next";

const SITE_URL = "https://www.lechairdepoule.fr";

const PUBLIC_PATHS = [
  "/",
  "/contact",
  "/agenda",
  "/album-covers",
  "/forum",
  "/legal",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}

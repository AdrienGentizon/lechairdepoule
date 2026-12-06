import type { NextConfig } from "next";

import env from "@/lib/env";

const nextConfig: NextConfig = {
  transpilePackages: ["@cdp/lib", "@cdp/ui"],
  images: {
    remotePatterns: [
      {
        hostname: new URL(env().IMAGE_S3_PUBLIC_URL).hostname,
      },
    ],
  },
};

export default nextConfig;

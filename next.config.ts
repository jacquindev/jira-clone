import type { NextConfig } from "next";

import "@/lib/env";
import "@/lib/env.server";

const nextConfig: NextConfig = {
  devIndicators: false,

  experimental: {
    turbopackFileSystemCacheForDev: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;

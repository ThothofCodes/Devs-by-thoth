import type { NextConfig } from "next";
import { join } from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Required for OpenNext AWS deployment
  output: "standalone",

  // Point to monorepo root for dependency tracing (Next.js 16: moved out of experimental)
  outputFileTracingRoot: join(__dirname, "../.."),

  images: {
    remotePatterns: [
      // Add remote image domains here once case-study cover images and
      // the MongoDB-backed asset CDN are wired up (see Hall of Records).
    ],
  },
};

export default nextConfig;

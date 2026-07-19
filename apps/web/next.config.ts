import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Add remote image domains here once case-study cover images and
      // the MongoDB-backed asset CDN are wired up (see Hall of Records).
    ],
  },
};

export default nextConfig;

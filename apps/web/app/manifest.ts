import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Devs by Thoth",
    short_name: "Thoth",
    description:
      "Thoth Of Codes — AI-Powered Full-Stack Innovator. Full-stack systems and AI features, built with an agent I directed.",
    start_url: "/",
    display: "standalone",
    background_color: "#000b20",
    theme_color: "#000b20",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

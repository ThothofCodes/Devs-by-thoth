import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Devs by Thoth",
    short_name: "Thoth",
    description:
      "Thoth Of Codes — The No. 1 Dev-stop in the 254.",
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

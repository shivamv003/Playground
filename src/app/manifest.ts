import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Playground",
    short_name: "Playground",
    description: "Discover problems and meet people to solve them with.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fffcf7",
    theme_color: "#352219",
    icons: [
      {
        src: "/icons/playground-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/playground-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/playground-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cycle Bank",
    short_name: "Cycle Bank",
    description: "Community bicycle-sharing management for village schools",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F7F9F8",
    theme_color: "#174B3B",
    icons: [
      { src: "/icons/icon.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Singer Jam",
    short_name: "Singer Jam",
    description: "Plan and run singer jams: warmups, performances and a shared playlist.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // No orientation lock: every screen works in portrait and landscape.
    background_color: "#f6f5f2",
    theme_color: "#6a3fd1",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

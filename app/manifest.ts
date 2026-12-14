import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Amo Deco",
    short_name: "Amo Deco",
    start_url: "/",
    display: "standalone",
    background_color: "#fcf7f1",
    theme_color: "#fcf7f1",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}

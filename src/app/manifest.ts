import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — ${site.tagline.toLowerCase()}`,
    short_name: site.name,
    description: site.description,
    lang: "uk",
    start_url: "/",
    display: "browser",
    background_color: "#fdfbf6",
    theme_color: "#082c54",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}

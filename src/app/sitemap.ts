import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { countries } from "@/content/countries";

// Add every new public page here.
const pages = [
  { path: "", priority: 1, changeFrequency: "daily" },
  { path: "/tours", priority: 0.9, changeFrequency: "daily" },
  { path: "/excursions", priority: 0.8, changeFrequency: "daily" },
  { path: "/weddings", priority: 0.7, changeFrequency: "monthly" },
  { path: "/countries", priority: 0.8, changeFrequency: "monthly" },
  ...countries.map(({ slug }) => ({
    path: `/countries/${slug}`,
    priority: 0.7,
    changeFrequency: "monthly" as const,
  })),
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/reviews", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contacts", priority: 0.8, changeFrequency: "yearly" },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, priority, changeFrequency }) => ({
    url: `${site.url}${path}`,
    changeFrequency,
    priority,
  }));
}

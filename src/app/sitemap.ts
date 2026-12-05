import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { countries } from "@/content/countries";

type Page = {
  /** Path from the site root, starting with "/". The home page is "/", like its canonical URL. */
  path: string;
  priority: number;
  changeFrequency: "daily" | "monthly" | "yearly";
  /** Photos on the page (paths under /public), so Google image search finds them. */
  images?: string[];
};

// Add every new public page here.
const pages: Page[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/tours", priority: 0.9, changeFrequency: "daily" },
  { path: "/excursions", priority: 0.8, changeFrequency: "daily" },
  { path: "/weddings", priority: 0.7, changeFrequency: "monthly" },
  { path: "/countries", priority: 0.8, changeFrequency: "monthly" },
  ...countries.map((country) => ({
    path: `/countries/${country.slug}`,
    priority: 0.7,
    changeFrequency: "monthly" as const,
    images: [country.hero.src, ...country.gallery.map((image) => image.src)],
  })),
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/reviews", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contacts", priority: 0.8, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, priority, changeFrequency, images }) => ({
    url: `${site.url}${path}`,
    changeFrequency,
    priority,
    ...(images ? { images: images.map((src) => `${site.url}${src}`) } : {}),
  }));
}

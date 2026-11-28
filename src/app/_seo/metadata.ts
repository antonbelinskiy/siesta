import type { Metadata } from "next";
import { site } from "@/config/site";

const shareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Сієста — туристична агенція у Хмельницькому",
};

type PageSeo = {
  /** Full `<title>`, written out: the layout's title template is not used. */
  title: string;
  description: string;
  /** Path from the site root, e.g. "/about". */
  path: string;
};

/**
 * Metadata for one page: title, description, canonical URL and the matching
 * Open Graph / Twitter tags. Relative URLs resolve against `metadataBase`
 * (the canonical origin) set in the root layout.
 *
 * Open Graph and Twitter are spelled out per page on purpose: Next.js replaces
 * these objects as a whole instead of merging them with the layout's. That
 * includes the share image, so it is named here too; the picture itself is
 * drawn by `app/opengraph-image.tsx`.
 */
export function pageMetadata({ title, description, path }: PageSeo): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "uk_UA",
      siteName: `${site.name} — ${site.tagline.toLowerCase()}`,
      title,
      description,
      url: path,
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage],
    },
  };
}

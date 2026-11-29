import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /embed/ holds bare pages shown in iframes, not pages of their own.
    rules: { userAgent: "*", allow: "/", disallow: "/embed/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}

import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Wix_Madefor_Display,
  Wix_Madefor_Text,
} from "next/font/google";
import { NavProgress } from "@/components/NavProgress";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Analytics } from "@vercel/analytics/next";
import { LeadSection } from "@/components/LeadSection";
import { Splash } from "@/components/splash/Splash";
import { site } from "@/config/site";
import { headerNav } from "@/content/headerNav";
import { JsonLd, travelAgencyJsonLd, webSiteJsonLd } from "./_seo/JsonLd";
import "./globals.css";
import "./ittour.css";
import "./motion.css";

// Brand fonts, see brand/brandbook.html. The variables are picked up by the
// font theme in globals.css.
const display = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["cyrillic", "latin"],
  weight: ["500", "600", "700"],
});

const text = Wix_Madefor_Text({
  variable: "--font-wix-text",
  subsets: ["cyrillic", "latin"],
});

const label = Wix_Madefor_Display({
  variable: "--font-wix-display",
  subsets: ["cyrillic", "latin"],
});

// Site-wide defaults. Every page sets its own title, description, canonical
// URL and share tags through `pageMetadata` in ./_seo/metadata.ts.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  title: {
    default: "Сієста — туристична агенція у Хмельницькому",
    template: "%s — Сієста, Хмельницький",
  },
  description: site.description,
  // Google Search Console ownership check for siestakhm.com. Keep it: Google
  // re-checks it, and removing it drops access to the Search Console data.
  verification: { google: "OH4vdz-I12VA1fNLZK1ZKh012jt2JuaixO3VnjMT9hk" },
};

export const viewport: Viewport = {
  themeColor: "#082c54",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uk"
      // globals.css scrolls smoothly for in-page anchors. This attribute
      // makes Next jump to the top instantly on page changes instead: a
      // smooth scroll there runs after the page transition and drags the
      // new page up for a second.
      data-scroll-behavior="smooth"
      className={`${display.variable} ${text.variable} ${label.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <Splash />
        <NavProgress />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-button focus:bg-gold-500 focus:px-5 focus:py-3 focus:font-bold focus:text-navy-900"
        >
          Перейти до вмісту
        </a>
        <SiteHeader nav={headerNav} />
        <main id="content" className="flex-1">
          {children}
          {/* The lead form closes every page; it stays put on page changes. */}
          <LeadSection />
        </main>
        <SiteFooter />
        <JsonLd data={travelAgencyJsonLd} />
        <JsonLd data={webSiteJsonLd} />
        {/* Vercel Web Analytics: visits without cookies. Counts only once it is
            switched on in the Vercel project (Analytics tab). */}
        <Analytics />
      </body>
    </html>
  );
}

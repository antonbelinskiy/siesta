import { site } from "@/config/site";

const ORGANIZATION_ID = `${site.url}/#organization`;
const WEBSITE_ID = `${site.url}/#website`;

/** Renders one schema.org object as a JSON-LD script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so a value can never close the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

// Facts only, all from src/config/site.ts. No ratings, reviews, opening hours
// or prices: Google ignores self-published review markup on a local business,
// and the rest is not published anywhere we can cite.
export const travelAgencyJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": ORGANIZATION_ID,
  name: site.name,
  alternateName: ["SIESTA TRAVEL", `Туристична агенція «${site.name}»`],
  slogan: site.slogan,
  description: site.description,
  url: site.url,
  image: `${site.url}/opengraph-image`,
  logo: `${site.url}/apple-icon.png`,
  foundingDate: String(site.since),
  telephone: site.phones.map((phone) => phone.href.replace("tel:", "")),
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.street,
    addressLocality: site.city,
    postalCode: site.postalCode,
    addressCountry: "UA",
  },
  sameAs: [site.instagram, site.facebook],
};

export const webSiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: site.name,
  url: site.url,
  inLanguage: "uk",
  publisher: { "@id": ORGANIZATION_ID },
};

/** Breadcrumb trail for an inner page: Головна → the page itself. */
export function breadcrumbJsonLd(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Головна", item: site.url },
      {
        "@type": "ListItem",
        position: 2,
        name,
        item: `${site.url}${path}`,
      },
    ],
  };
}

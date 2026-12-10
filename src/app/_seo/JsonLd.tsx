import { site } from "@/config/site";
import { services } from "@/content/services";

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

// Every day, round the clock: the agency's own "працюємо 24/7".
const allDay = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ],
  opens: "00:00",
  closes: "23:59",
};

// Facts only, from src/config/site.ts and src/content/services.ts. No
// ratings, reviews or prices: Google ignores self-published review markup on
// a local business. No office hours either, until the agency gives them; the
// 24/7 below is when the phones answer.
export const travelAgencyJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": ORGANIZATION_ID,
  name: site.name,
  // "Сиеста" is the agency's Facebook name (docs/company-info.md); people search it in Russian too.
  alternateName: ["SIESTA TRAVEL", `Туристична агенція «${site.name}»`, "Сиеста"],
  slogan: site.slogan,
  description: site.description,
  // Search engines and AI assistants mix it up with same-name agencies.
  disambiguatingDescription: `Туристична агенція з міста ${site.city} (${site.street}), працює з ${site.since} року. Не пов’язана з агенціями з такою ж назвою в інших містах.`,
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
  geo: {
    "@type": "GeoCoordinates",
    latitude: site.geo.latitude,
    longitude: site.geo.longitude,
  },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`,
  // The office is in Khmelnytskyi; tours are also sold online to any city.
  areaServed: [
    { "@type": "City", name: site.city },
    { "@type": "Country", name: "Україна" },
  ],
  knowsLanguage: "uk",
  founder: {
    "@type": "Person",
    name: site.founder.name,
    sameAs: [site.founder.instagram],
  },
  contactPoint: site.phones.map((phone) => ({
    "@type": "ContactPoint",
    telephone: phone.href.replace("tel:", ""),
    contactType: "customer service",
    areaServed: "UA",
    availableLanguage: "uk",
    hoursAvailable: allDay,
  })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Послуги",
    itemListElement: services.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.text,
      },
    })),
  },
  sameAs: [site.instagram, site.facebook],
};

/** Questions and answers of /faq, as FAQPage structured data. */
export function faqJsonLd(items: readonly { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/**
 * The site's name for the line above the link in Google results. «Сієста» alone is a
 * common word, so Google may not use it: the alternate names are its fallbacks, in
 * order of preference. The URL is the home page as in its canonical, with the slash.
 */
export const webSiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: site.name,
  alternateName: ["Туристична агенція «Сієста»", "SIESTA TRAVEL", "Сієста Хмельницький"],
  url: `${site.url}/`,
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

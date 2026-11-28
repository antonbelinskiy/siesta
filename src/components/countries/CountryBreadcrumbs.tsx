import Link from "next/link";
import { JsonLd } from "@/app/_seo/JsonLd";
import { site } from "@/config/site";
import type { Country } from "@/content/countries";

// The vertical padding makes each link tall enough to tap comfortably.
const link =
  "inline-block py-1.5 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500";

/**
 * Головна → Напрямки → the country: a visible trail plus the same trail as
 * BreadcrumbList structured data.
 */
export function CountryBreadcrumbs({ country }: { country: Country }) {
  const trail = [
    { name: "Головна", path: "" },
    { name: "Напрямки", path: "/countries" },
    { name: country.name, path: `/countries/${country.slug}` },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: trail.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: `${site.url}${item.path}`,
          })),
        }}
      />
      <nav aria-label="Хлібні крихти" className="text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-x-3">
          <li>
            <Link className={link} href="/">
              Головна
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link className={link} href="/countries">
              Напрямки
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-semibold text-navy-800">
            {country.name}
          </li>
        </ol>
      </nav>
    </>
  );
}

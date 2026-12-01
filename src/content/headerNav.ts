import { type NavItem, nav } from "@/config/site";
import { countries } from "./countries";

// Tour showcase pages that share one «Тури» dropdown in the header, so the
// desktop menu still fits in one row. The footer lists them one by one.
const TOUR_PAGES = ["/tours", "/excursions", "/weddings"];

/**
 * The header menu: the site menu, with the tour pages grouped under «Тури»
 * and the destinations listed under «Напрямки».
 *
 * Import this from server components only and hand it to the header as a prop.
 * The header runs in the browser; importing the countries data there would
 * ship every country's texts to every visitor just to show eight names.
 */
export const headerNav: NavItem[] = nav.flatMap((item): NavItem[] => {
  if (item.href === TOUR_PAGES[0]) {
    return [
      {
        label: "Тури",
        href: item.href,
        children: nav
          .filter(({ href }) => TOUR_PAGES.includes(href))
          .map(({ label, href }) => ({ label, href })),
      },
    ];
  }
  if (TOUR_PAGES.includes(item.href)) return [];
  if (item.href === "/countries") {
    return [
      {
        ...item,
        children: [
          { label: "Усі напрямки", href: "/countries" },
          ...countries.map(({ name, slug }) => ({
            label: name,
            href: `/countries/${slug}`,
          })),
        ],
      },
    ];
  }
  return [item];
});

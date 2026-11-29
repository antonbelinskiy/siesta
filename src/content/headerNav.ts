import { type NavItem, nav } from "@/config/site";
import { countries } from "./countries";

/**
 * The header menu: the site menu, with the eight destinations listed under
 * «Напрямки».
 *
 * Import this from server components only and hand it to the header as a prop.
 * The header runs in the browser; importing the countries data there would
 * ship every country's texts to every visitor just to show eight names.
 */
export const headerNav: NavItem[] = nav.map((item) =>
  item.href === "/countries"
    ? {
        ...item,
        children: [
          { label: "Усі напрямки", href: "/countries" },
          ...countries.map(({ name, slug }) => ({
            label: name,
            href: `/countries/${slug}`,
          })),
        ],
      }
    : item,
);

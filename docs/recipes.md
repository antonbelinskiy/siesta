# Recipes for common changes

Each recipe lists the files to touch, in order. Finish every change with `npm run check`.

## Change a text or style

Find the text with grep (copy is Ukrainian, inline in pages and components). Keep tokens from `docs/ui.md`.

## Change a phone, address, email or social link

`src/config/site.ts` only. Header, footer, contacts, FAQ answers, structured data and `/llms.txt` read it from there.
Also update `docs/company-info.md`.

## Add a review

Append to `reviews` in `src/app/reviews/page.tsx`: `author`, `date` («16 березня 2021»), `source`, `text`.
Real reviews only (`docs/content.md`).

## Add or change a question on /faq

`src/content/faq.ts`. Plain text answers (they also go into structured data and `/llms.txt`), facts only.

## Add a service

`src/content/services.ts` (`title`, `text`). The About page, structured data and `/llms.txt` pick it up.

## Add a country

1. Photos in `public/images/countries/<slug>/` (hero plus gallery, about 2400px, free licence, keep the source).
2. An entry in `src/content/countries.ts`, following the existing ones (all fields, `image()` helper for photos).
3. Nothing else: the country list, header menu, sitemap and `/llms.txt` use the array.

## Add a page

1. `src/app/<name>/page.tsx`: `pageMetadata({ title, description, path })`, `PageTransition`, `PageHero`. The lead form above the footer comes from the layout.
2. `src/app/sitemap.ts`.
3. A link: the menu in `src/config/site.ts` `nav` only for main sections (the header has room for about 6), otherwise
   the footer (`src/components/SiteFooter.tsx`).

## Change an IT-Tour module

New ids from the agency cabinet go in `src/config/ittour.ts`. Do not rewrite the wrappers in `src/components/ittour/`.

## Check locally

`npm run dev`, open `http://localhost:3000` (IT-Tour needs `localhost`). Check 360px and desktop widths.

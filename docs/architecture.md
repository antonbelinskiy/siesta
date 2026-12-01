# Architecture

## Pages

All pages are server components prerendered at build time (Cache Components). Each `page.tsx` sets its SEO with
`pageMetadata()` (`src/app/_seo/metadata.ts`) and wraps its content in `PageTransition`.

| Path | File | What |
|---|---|---|
| `/` | `src/app/page.tsx` | hero, IT-Tour search, hot tours teaser, destinations, wedding trips teaser |
| `/tours` | `src/app/tours/page.tsx` | IT-Tour showcases: hot tours (min prices tab when active) |
| `/excursions` | `src/app/excursions/page.tsx` | IT-Tour excursion-tours showcase (iframe of `/embed/excursions`) |
| `/weddings` | `src/app/weddings/page.tsx` | wedding trips; texts and photos in `src/content/weddings.ts` |
| `/countries`, `/countries/<slug>` | `src/app/countries/` | destinations from `src/content/countries.ts` |
| `/about`, `/reviews`, `/faq`, `/contacts` | `src/app/<name>/page.tsx` | |
| `/embed/excursions` | `src/app/embed/excursions/route.ts` | bare page for the excursion showcase iframe |

The layout (`src/app/layout.tsx`) holds the header, footer, intro splash and the agency's structured data.

## IT-Tour modules

Tour search and showcases are IT-Tour's own scripts, wrapped in `src/components/ittour/`. Ids are in
`src/config/ittour.ts`. IT-Tour serves them only to the domain saved in the agency cabinet and to `localhost`, so on
Vercel previews they may show nothing: that is not a bug in the change. Two showcases on one page break each other
(shared jQuery), which is why the excursion showcase lives in an iframe. Their look is adjusted in `src/app/ittour.css`.

## SEO

- `pageMetadata()` per page; sitemap in `src/app/sitemap.ts` (add every new page); `robots.ts`.
- Structured data in `src/app/_seo/JsonLd.tsx`: `TravelAgency` on every page, breadcrumbs and FAQ per page.
- `/llms.txt` (`src/app/llms.txt/route.ts`) summarises the agency for AI assistants from the same content files.

## Deploy

- Vercel project `siesta` (team `antonbelinskiys-projects`). Push to `main` → production at `https://siestakhm.com`
  (also `siesta-six.vercel.app`). The old domain `siesta.km.ua` lapsed and belongs to someone else now.
- Any other branch → preview at `https://siesta-git-<branch>-antonbelinskiys-projects.vercel.app`.
- Commits that touch only `bot/`, `docs/` or `CLAUDE.md` skip the Vercel build (`vercel.json` `ignoreCommand`).
- No environment variables, no database.

## Telegram dev bot (`bot/`)

Separate package on the VPS that lets Iryna request changes in Telegram; see `bot/CLAUDE.md`.

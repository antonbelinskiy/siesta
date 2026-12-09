# Architecture

## Pages

All pages are server components prerendered at build time (Cache Components). Each `page.tsx` sets its SEO with
`pageMetadata()` (`src/app/_seo/metadata.ts`) and wraps its content in `PageTransition`.

| Path | File | What |
|---|---|---|
| `/` | `src/app/page.tsx` | hero, IT-Tour search, deal of the day, cruises section, hot tours teaser, destinations, wedding trips teaser |
| `/tours` | `src/app/tours/page.tsx` | IT-Tour showcases: hot tours (min prices tab when active) |
| `/excursions` | `src/app/excursions/page.tsx` | IT-Tour excursion-tours showcase (iframe of `/embed/excursions`) |
| `/weddings` | `src/app/weddings/page.tsx` | wedding trips; texts and photos in `src/content/weddings.ts` |
| `/countries`, `/countries/<slug>` | `src/app/countries/` | destinations from `src/content/countries.ts` |
| `/about`, `/reviews`, `/faq`, `/contacts` | `src/app/<name>/page.tsx` | |
| `/embed/excursions` | `src/app/embed/excursions/route.ts` | bare page for the excursion showcase iframe |

The layout (`src/app/layout.tsx`) holds the header, the lead form above the footer, the footer, intro splash and the agency's structured data.

## IT-Tour modules

Tour search and showcases are IT-Tour's own scripts, wrapped in `src/components/ittour/`. Ids are in
`src/config/ittour.ts`. IT-Tour serves them only to the domain saved in the agency cabinet and to `localhost`, so on
Vercel previews they may show nothing: that is not a bug in the change. Two showcases on one page break each other
(shared jQuery), which is why the excursion showcase lives in an iframe. Their look is adjusted in `src/app/ittour.css`.

## SEO

- `pageMetadata()` per page; sitemap in `src/app/sitemap.ts` (add every new page); `robots.ts`.
- Structured data in `src/app/_seo/JsonLd.tsx`: `TravelAgency` on every page, breadcrumbs and FAQ per page.
- `/llms.txt` (`src/app/llms.txt/route.ts`) summarises the agency for AI assistants from the same content files.

## IndexNow

Key file `public/db9787d8269999a6a6e1466cc55c073e.txt` (the key itself, public by design) is served at `https://siestakhm.com/db9787d8269999a6a6e1466cc55c073e.txt`. The bot
pings IndexNow after every «На прод» (`bot/CLAUDE.md`). After a manual deploy, ping by hand:

```
curl "https://api.indexnow.org/indexnow?url=https://siestakhm.com/&key=db9787d8269999a6a6e1466cc55c073e&keyLocation=https://siestakhm.com/db9787d8269999a6a6e1466cc55c073e.txt"
```

For many pages, POST JSON `{host, key, keyLocation, urlList}` to `https://api.indexnow.org/indexnow`.

## Deploy

- Vercel project `siesta` (team `antonbelinskiys-projects`). Push to `main` → production at `https://siestakhm.com`
  (also `siesta-six.vercel.app`). The old domain `siesta.km.ua` lapsed and belongs to someone else now.
- Any other branch → preview at `https://siesta-git-<branch>-antonbelinskiys-projects.vercel.app`.
- Commits that touch only `bot/`, `docs/` or `CLAUDE.md` skip the Vercel build (`vercel.json` `ignoreCommand`).
- Env (Production only, set by hand in Vercel): `DATABASE_URL` (Neon), `TELEGRAM_BOT_TOKEN` (siesta-bot), `LEADS_CHAT_IDS`.
  Previews and local dev have none, so the lead form there says it did not send.
- Vercel Web Analytics (`<Analytics />` in the layout), switched on in the Vercel project.

## Leads («Підібрати тур» form)

`components/LeadForm.tsx` (in `LeadSection`, above the footer of every page via `app/layout.tsx`, anchor `#zayavka`) → server action
`src/leads/actions.ts`: checks (`validate.ts`, tested in `validate.test.ts`: phone, hidden field, time on screen),
max 3 leads per address in 15 minutes (on a country page the destination field is already filled with the country), insert into the Neon table `leads`, then a Telegram message through
siesta-bot with status buttons `lead:<id>:<status>`. The bot (`bot/src/leads.ts`) owns the table schema, sets the
status and shows `/zayavky`. Leads are customer data: never delete them or change how they are stored.

## Telegram dev bot (`bot/`)

Separate package on the VPS that lets Iryna request changes in Telegram; see `bot/CLAUDE.md`.

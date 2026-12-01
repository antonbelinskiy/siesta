# Сієста — сайт турагенції

Site of the travel agency «Сієста» (SIESTA TRAVEL) in Khmelnytskyi, owned by Iryna Belinska. Not the Kyiv agency of the
same name: never use facts about it. Next.js 16 (App Router, Cache Components), React 19, Tailwind 4. No database:
all content lives in TypeScript files. Deployed on Vercel from `main`; tours come from IT-Tour modules.

@AGENTS.md

## Docs

Read the one that matches the task before changing code:
- `docs/company-info.md` — facts about the agency and their sources. The only source of facts besides the person asking.
- `docs/content.md` — where every text lives: contacts, services, countries, FAQ, reviews; the facts rule.
- `docs/ui.md` — brand colours, fonts, components, motion, copy style.
- `docs/architecture.md` — pages, IT-Tour modules, SEO, deploy and previews.
- `docs/recipes.md` — step-by-step for common changes (phone, review, FAQ, country, page, IT-Tour id).
- `bot/CLAUDE.md` — the Telegram dev bot.

## Map

- `src/app/` — pages: home `page.tsx`, `tours/`, `excursions/`, `countries/` + `countries/[slug]/`, `about/`, `reviews/`, `faq/`,
  `contacts/`; SEO in `_seo/`, `sitemap.ts`, `robots.ts`, `llms.txt/`; IT-Tour iframe page in `embed/excursions/`.
- `src/config/site.ts` — name, address, phones, email, socials, menu. `src/config/ittour.ts` — IT-Tour module ids.
- `src/content/` — countries (`countries.ts`), services, FAQ, header menu.
- `src/components/` — shared UI; `countries/` country page parts; `ittour/` IT-Tour wrappers; `splash/` intro screen.
- `public/images/countries/<slug>/` — country photos. `brand/` — logo files and brandbook.
- `bot/` — the Telegram dev bot. Separate package (pnpm), not part of the site build.

## Rules

- Site copy is Ukrainian: short, warm, plain sentences, «ви» to the visitor.
- Never invent facts: prices, visa or entry rules, phone numbers, addresses, reviews, numbers about the agency.
  See `docs/content.md`.
- Colours and fonts only from the tokens in `src/app/globals.css` (`docs/ui.md`). Gold text on light backgrounds is
  `text-gold-700`; `gold-500` is for fills and lines only.
- Every new page: `pageMetadata()` for SEO, an entry in `src/app/sitemap.ts`, `PageTransition` around the content.
- Mobile first: check 360px width; tap targets at least 44px.
- Before finishing: `npm run check` (types and lint) must pass. `npx next build` catches broken pages and data.

## Commands

- `npm run dev` (port 3000). IT-Tour modules only load on `localhost`, not on `127.0.0.1`.
- `npm run check` — types and lint; `npx next build` — production build.

# UI guide

Navy and gold, calm and premium; the full brandbook is `brand/brandbook.html`. Most visitors come from a phone.

## Tokens (`src/app/globals.css`)

Use the Tailwind classes, never raw colours.

| Class | Use |
|---|---|
| `bg-navy-900` | header, footer. `bg-navy-800`: hero bands (`PageHero`) |
| `text-navy-800` | headings on light backgrounds; `text-navy-600` for links |
| `bg-cream-50` | page background; `bg-cream-100` alternate section |
| `text-ink`, `text-slate-600` | body text, secondary text (`slate-500` is the lightest grey allowed for text) |
| `bg-gold-500` | brand gold for fills, rules, the primary button. **Never as text on light** |
| `text-gold-700` | gold text on light backgrounds (eyebrows, small accents) |
| `text-gold-200` / `text-gold-300` | headings / accent text on navy |
| `bg-coral` / `text-coral` | hot-price badge; form error messages |
| `rounded-button`, `rounded-card`, `rounded-panel`; `shadow-card`, `shadow-panel` | radii and shadows |
| `font-display` | headings (Cormorant Garamond). `font-sans` body (Wix Madefor Text), `font-label` buttons and eyebrows |

## Components

- Classes in `globals.css`: `.card`, `.eyebrow` (uppercase label; add `text-gold-700` on light, `text-gold-300` on
  navy), `.btn` + `.btn-primary` (gold), `.btn-secondary` (navy), `.btn-ghost` (outlined, on navy), `.btn-outline`
  (outlined, on light).
- `PageHero` (navy title band of inner pages), `LeadSection` (lead form above the footer of every page, in the layout), `PageTransition` (wraps every page),
  `Reveal` (fades a block in on scroll; `as="li"`, `delay`), `SunLoader` (loading indicator), `Logo`.
- Country parts in `src/components/countries/`.

## Motion (`src/app/motion.css`)

Quiet and short: menus, scroll reveal, hover lift on `.card-link`, page transitions (`globals.css`), the intro splash.
On a click to another page `NavProgress` (in the layout) at once starts a gold loading line at the top (a CSS
animation, so it moves even on a busy phone) and lays a light veil over the page; after 600 ms the `SunLoader` shows
in it. It starts from `onRouterTransitionStart` in `src/instrumentation-client.ts` and ends when the address changes. `.btn` and
`.card-link` sink a little while pressed.
Everything switches off under `prefers-reduced-motion`; keep that for anything new.

## Layout

- Page width `mx-auto max-w-6xl px-5 sm:px-8`; text sections `max-w-4xl`.
- Mobile first: check 360px; tap targets at least 44px (`.btn` is `min-h-12`).
- Images through `next/image` with `alt` in Ukrainian.

## Copy

Ukrainian, short and warm, «ви» to the visitor. Buttons say the action («Знайти тур», «Зателефонувати»).

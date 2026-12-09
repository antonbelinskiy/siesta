# Content: where every text lives

The site has no database and no admin panel. Every text and photo is in the repository.

## Facts rule

Write only facts that come from the person asking or from `docs/company-info.md`. Never invent prices, visa or
entry rules, flight times, phone numbers, addresses, reviews, ratings or numbers about the agency. If a change needs
a fact that is not there, leave it out and say what is missing. When the person gives a new fact about the agency,
add it to `docs/company-info.md` too.

## Where things are

| What | File |
|---|---|
| Name, address, phones, email, Instagram, Facebook, menu | `src/config/site.ts` |
| Services list (About page, structured data, llms.txt) | `src/content/services.ts` |
| Questions and answers (`/faq`) | `src/content/faq.ts` |
| Countries: texts, facts, seasons, photos | `src/content/countries.ts` + `public/images/countries/<slug>/` |
| Reviews (`/reviews`) | `reviews` array in `src/app/reviews/page.tsx` |
| About page facts and text | `src/app/about/page.tsx` |
| Home page sections | `src/app/page.tsx` (top slides: `heroSlides`, first one is early booking), `src/components/DealOfTheDay.tsx` («Пропозиція дня» under the search, `/#deal`, texts and photo in `src/content/dealOfTheDay.ts`), `src/components/CruisesTeaser.tsx` (cruises, `/#cruises`, texts and photo in `src/content/cruises.ts`), `src/components/HotToursTeaser.tsx`, `src/components/WeddingsTeaser.tsx`, `src/components/GiftCertificateTeaser.tsx` (gift certificate, `/#certificate`), `src/components/AgencyIntro.tsx` (who we are, office address and phones, above the lead form). The page `<h1>` «Турагенція «Сієста» у Хмельницькому» is the small label in the search card, always on screen; slide titles are `<p>`, so the heading outline starts with the `<h1>` |
| Wedding trips (`/weddings` and the home section): services, steps, photos | `src/content/weddings.ts` + `public/images/weddings/` |
| Page titles and descriptions for Google | `pageMetadata({...})` at the top of each `page.tsx` |
| IT-Tour module ids | `src/config/ittour.ts` |
| Google rating badge (numbers and link) | `site.googleReviews` in `src/config/site.ts` |
| Lead form texts | `src/components/LeadForm.tsx`, `src/components/LeadSection.tsx` |

Contacts, services and FAQ feed several places at once (pages, footer, structured data, `/llms.txt`), so change them
in their source file only.

## Countries

Each country in `countries.ts` has `name` and three grammatical forms (`nameIn` «у Туреччині», `nameTo`
«до Туреччини» for the page `<h1>` «Тури до Туреччини», the title and the button, `nameAbout` «Туреччину»), `hook`, `intro`, `facts`, `strengths`, `bestSeason`, `suits`, a `hero` photo and a `gallery`.
Facts must not go stale: no visa rules, prices, flight times or safety claims. Photos are 2400px on the long side,
with alt text in Ukrainian and a credit (source URL and licence). The header menu and the sitemap pick up a new
country by themselves.

## Reviews

Real reviews only, with author, date and source («Facebook», «Google», «Instagram»). Fix obvious typos and spacing,
keep the words.

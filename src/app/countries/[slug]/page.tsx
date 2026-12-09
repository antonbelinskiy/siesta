import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountryBreadcrumbs } from "@/components/countries/CountryBreadcrumbs";
import { CountryGallery } from "@/components/countries/CountryGallery";
import { CountryHero } from "@/components/countries/CountryHero";
import { countries, getCountry } from "@/content/countries";
import { faqJsonLd, JsonLd } from "../../_seo/JsonLd";
import { pageMetadata } from "../../_seo/metadata";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";

type Props = {
  params: Promise<{ slug: string }>;
};

/** Every country is prerendered at build time. */
export function generateStaticParams() {
  return countries.map(({ slug }) => ({ slug }));
}

// An unknown slug must answer with a real 404, not a 200 page that says "not
// found". Two settings make that happen:
// - `ensureStatic = "navigation"`: for a slug outside generateStaticParams,
//   the server finishes rendering before it responds, so `notFound()` below
//   can still set the status code. Without it Next.js sends the shared shell
//   first, and by then the response is already a 200.
// - `instant = false`: the page reads the slug before rendering anything, so a
//   navigation waits for the server. The country pages are prerendered, so the
//   wait is short.
export const ensureStatic = "navigation";
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const country = getCountry(slug);
  if (!country) return {};

  // People reach these pages with one-word searches ("болгарія", "маврикій")
  // while choosing where to go, so the snippet offers a tour, not just facts.
  // The title starts with what a buyer types: «тури до Болгарії».
  const base = pageMetadata({
    title: `Тури ${country.nameTo} з Хмельницького: відпочинок і сезон — «Сієста»`,
    description:
      country.metaDescription ??
      `${country.hook}. Коли краще їхати, факти й фото. Підберемо тур ${country.nameIn} під ваші дати та бюджет — «Сієста», Хмельницький.`,
    path: `/countries/${country.slug}`,
  });

  // Share the country's own photo instead of the site-wide picture.
  const images = [
    {
      url: country.hero.src,
      width: country.hero.width,
      height: country.hero.height,
      alt: country.hero.alt,
    },
  ];

  return {
    ...base,
    openGraph: { ...base.openGraph, images },
    twitter: { ...base.twitter, images },
  };
}

const sectionTitle = "mt-3 font-display text-4xl font-semibold text-navy-800";

const chip =
  "inline-flex min-h-11 items-center rounded-button border-2 border-navy-800/20 px-5 font-semibold text-navy-800 transition hover:border-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500";

export default async function CountryPage({ params }: Props) {
  const { slug } = await params;
  const country = getCountry(slug);
  if (!country) notFound();

  const others = countries.filter((other) => other.slug !== country.slug);
  const { resorts, climate, gettingThere, faq } = country;

  return (
    <PageTransition>
      {faq && <JsonLd data={faqJsonLd(faq)} />}
      <CountryHero country={country} />

      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <CountryBreadcrumbs country={country} />
      </div>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[2fr_1fr] lg:items-start">
        <div>
          <h2 className="font-display text-4xl font-semibold text-navy-800">
            Відпочинок {country.nameIn}
          </h2>
          <p className="mt-5 text-lg text-slate-700">{country.intro}</p>
        </div>

        <aside
          aria-label="Коротко про відпочинок"
          className="card border-t-4 border-gold-500 p-7"
        >
          <dl className="space-y-5">
            <div>
              <dt className="eyebrow text-gold-700">Найкращий сезон</dt>
              <dd className="mt-2 text-slate-700">{country.bestSeason}</dd>
            </div>
            <div>
              <dt className="eyebrow text-gold-700">Кому підійде</dt>
              <dd className="mt-2 text-slate-700">{country.suits}</dd>
            </div>
          </dl>
          <Link href="/#search" className="btn btn-secondary mt-7 w-full">
            Підібрати тур {country.nameTo}
          </Link>
        </aside>
      </section>

      <section
        aria-labelledby="facts-title"
        className="mx-auto max-w-6xl px-5 pb-16 sm:px-8"
      >
        <Reveal>
          <p className="eyebrow text-gold-700">Цікаві факти</p>
          <h2 id="facts-title" className={sectionTitle}>
            Що варто знати про {country.nameAbout}
          </h2>
        </Reveal>
        <ol className="mt-8 grid gap-6 md:grid-cols-2">
          {country.facts.map((fact, index) => (
            <Reveal
              as="li"
              key={fact}
              delay={(index % 2) * 80}
              className="card flex gap-5 p-6"
            >
              <span
                aria-hidden
                className="font-display text-4xl font-semibold leading-none text-gold-700"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="text-slate-700">{fact}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="strengths-title" className="bg-cream-100">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <Reveal>
            <p className="eyebrow text-gold-700">Сильні сторони</p>
            <h2 id="strengths-title" className={sectionTitle}>
              Чим хороший відпочинок {country.nameIn}
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {country.strengths.map((strength, index) => (
              <Reveal
                as="li"
                key={strength.title}
                delay={(index % 3) * 80}
                className="card border-t-4 border-gold-500 p-7"
              >
                <h3 className="font-display text-2xl font-semibold text-navy-800">
                  {strength.title}
                </h3>
                <p className="mt-3 text-slate-600">{strength.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>


      {resorts && (
        <section
          aria-labelledby="resorts-title"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-8"
        >
          <Reveal>
            <p className="eyebrow text-gold-700">Курорти</p>
            <h2 id="resorts-title" className={sectionTitle}>
              Куди поїхати {country.nameIn}
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resorts.map((resort, index) => (
              <Reveal
                as="li"
                key={resort.name}
                delay={(index % 3) * 80}
                className="card p-7"
              >
                <p className="eyebrow text-gold-700">{resort.area}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-navy-800">
                  {resort.name}
                </h3>
                <p className="mt-3 text-slate-600">{resort.text}</p>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      {climate && (
        <section aria-labelledby="climate-title" className="bg-cream-100">
          <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
            <Reveal>
              <p className="eyebrow text-gold-700">Погода й море</p>
              <h2 id="climate-title" className={sectionTitle}>
                Погода {country.nameIn} по місяцях
              </h2>
              <p className="mt-4 text-slate-600">
                {climate.place}, {climate.source}: температура повітря вдень і
                води в морі.
              </p>
            </Reveal>
            <Reveal delay={80} className="card mt-8 overflow-hidden p-0">
              <table className="w-full text-left">
                <thead className="bg-navy-800 text-cream-50">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-label text-sm sm:px-6">
                      Місяць
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-sm sm:px-6">
                      Повітря вдень
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-sm sm:px-6">
                      Море
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {climate.months.map((row) => (
                    <tr
                      key={row.month}
                      className="border-t border-navy-800/10 text-slate-700"
                    >
                      <th
                        scope="row"
                        className="px-4 py-3 font-semibold text-navy-800 sm:px-6"
                      >
                        {row.month}
                      </th>
                      <td className="px-4 py-3 sm:px-6">+{row.air} °C</td>
                      <td className="px-4 py-3 sm:px-6">+{row.sea} °C</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </div>
        </section>
      )}

      {gettingThere && (
        <section
          aria-labelledby="getting-there-title"
          className="mx-auto max-w-6xl px-5 pt-16 sm:px-8"
        >
          <Reveal>
            <p className="eyebrow text-gold-700">Дорога</p>
            <h2 id="getting-there-title" className={sectionTitle}>
              Як дістатися з Хмельницького
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {gettingThere.map((way, index) => (
              <Reveal
                as="li"
                key={way.title}
                delay={(index % 3) * 80}
                className="card border-t-4 border-gold-500 p-7"
              >
                <h3 className="font-display text-2xl font-semibold text-navy-800">
                  {way.title}
                </h3>
                <p className="mt-3 text-slate-600">{way.text}</p>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="gallery-title"
        className="mx-auto max-w-6xl px-5 py-16 sm:px-8"
      >
        <Reveal>
          <p className="eyebrow text-gold-700">Фото</p>
          <h2 id="gallery-title" className={`${sectionTitle} mb-8`}>
            {country.name} у фото
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <CountryGallery country={country} />
        </Reveal>
      </section>

      {faq && (
        <section
          aria-labelledby="country-faq-title"
          className="mx-auto max-w-4xl px-5 pb-16 sm:px-8"
        >
          <Reveal>
            <p className="eyebrow text-gold-700">Питання та відповіді</p>
            <h2 id="country-faq-title" className={sectionTitle}>
              Часті запитання про {country.nameAbout}
            </h2>
          </Reveal>
          <ul className="mt-8 space-y-4">
            {faq.map((item, index) => (
              <Reveal as="li" key={item.question} delay={(index % 4) * 60}>
                <details className="card group p-0 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 rounded-card p-6 font-display text-2xl font-semibold text-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 sm:px-8">
                    {item.question}
                    <svg
                      aria-hidden
                      viewBox="0 0 24 24"
                      className="size-6 shrink-0 text-gold-700 transition-transform duration-300 group-open:rotate-180"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>
                  <p className="px-6 pb-6 text-lg text-slate-700 sm:px-8">
                    {item.answer}
                  </p>
                </details>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="others-title"
        className="mx-auto max-w-6xl px-5 pb-16 sm:px-8"
      >
        <h2
          id="others-title"
          className="font-display text-3xl font-semibold text-navy-800"
        >
          Інші напрямки
        </h2>
        <ul className="mt-6 flex flex-wrap gap-3">
          {others.map((other) => (
            <li key={other.slug}>
              <Link href={`/countries/${other.slug}`} className={chip}>
                {other.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageTransition>
  );
}

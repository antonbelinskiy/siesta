import Link from "next/link";
import { CountryCard } from "@/components/countries/CountryCard";
import { TourShowcases } from "@/components/ittour/TourShowcases";
import { TourSearch } from "@/components/ittour/TourSearch";
import { site } from "@/config/site";
import { countries } from "@/content/countries";
import { pageMetadata } from "./_seo/metadata";
import { PageTransition } from "@/components/PageTransition";

export const metadata = pageMetadata({
  title: "Туристична агенція «Сієста», Хмельницький — тури онлайн",
  description:
    "Туристична агенція «Сієста» у Хмельницькому: пошук і бронювання турів онлайн, гарячі тури, туристичне страхування. У туризмі з 2003 року, на зв’язку 24/7.",
  path: "/",
});

export default function Home() {
  return (
    <PageTransition>
      <section className="relative isolate overflow-hidden bg-navy-800 text-cream-50">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_80%_0%,var(--color-navy-700)_0%,var(--color-navy-800)_45%,var(--color-navy-900)_100%)]"
        />
        <div
          aria-hidden
          className="absolute -right-24 top-10 -z-10 size-[28rem] rounded-full bg-gold-500/20 blur-3xl"
        />
        <div className="mx-auto max-w-6xl px-5 pb-44 pt-20 sm:px-8 sm:pt-28 lg:pb-52">
          <p className="eyebrow text-gold-300">
            У туризмі з {site.since} року
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-gold-200 text-5xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
            Твоя подорож починається тут
          </h1>
          <p className="mt-6 max-w-xl text-lg text-navy-200">
            Підберемо тур у будь-яку країну світу. На зв’язку 24/7, онлайн з
            будь-якого міста.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#search"
              className="btn btn-primary"
            >
              Підібрати тур
            </a>
            <a
              href="#hot"
              className="btn btn-ghost"
            >
              Гарячі тури
            </a>
          </div>
        </div>
      </section>

      <section
        id="search"
        aria-labelledby="search-title"
        className="relative z-[1] mx-auto -mt-28 max-w-6xl scroll-mt-24 px-3 sm:px-8"
      >
        <div className="rounded-panel bg-white p-4 shadow-panel ring-1 ring-navy-900/5 sm:p-7">
          <h2
            id="search-title"
            className="mb-5 font-display text-3xl font-semibold text-navy-800"
          >
            Пошук та бронювання турів
          </h2>
          <TourSearch />
        </div>
      </section>

      <section
        id="hot"
        aria-labelledby="hot-title"
        className="mx-auto max-w-6xl scroll-mt-24 px-3 py-20 sm:px-8"
      >
        <p className="eyebrow text-gold-700">
          Найкращі ціни зараз
        </p>
        <h2
          id="hot-title"
          className="mb-8 mt-3 font-display text-4xl font-semibold text-navy-800"
        >
          Добірки турів
        </h2>
        <TourShowcases />
      </section>

      <section aria-labelledby="countries-title" className="bg-cream-100">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-gold-700">Куди поїхати</p>
              <h2
                id="countries-title"
                className="mt-3 font-display text-4xl font-semibold text-navy-800"
              >
                Популярні напрямки
              </h2>
              <p className="mt-3 max-w-xl text-slate-600">
                Вісім країн, які наші туристи обирають найчастіше: факти,
                сильні сторони відпочинку та найкращий сезон.
              </p>
            </div>
            <Link href="/countries" className="btn btn-outline">
              Усі напрямки
            </Link>
          </div>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {countries.map((country, index) => (
              // A phone shows the first four; the rest are one tap away.
              <li
                key={country.slug}
                className={index >= 4 ? "hidden sm:block" : undefined}
              >
                <CountryCard country={country} as="h3" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageTransition>
  );
}

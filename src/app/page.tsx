import Image from "next/image";
import Link from "next/link";
import { AgencyIntro } from "@/components/AgencyIntro";
import { CountryCard } from "@/components/countries/CountryCard";
import { CruisesTeaser } from "@/components/CruisesTeaser";
import { DealOfTheDay } from "@/components/DealOfTheDay";
import { GiftCertificateTeaser } from "@/components/GiftCertificateTeaser";
import { HeroSlider, type HeroSlide } from "@/components/HeroSlider";
import { GoogleRating } from "@/components/GoogleRating";
import { HotToursTeaser } from "@/components/HotToursTeaser";
import { TourSearch } from "@/components/ittour/TourSearch";
import { site } from "@/config/site";
import { countries, getCountry } from "@/content/countries";
import { pageMetadata } from "./_seo/metadata";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";
import { WeddingsTeaser } from "@/components/WeddingsTeaser";

export const metadata = pageMetadata({
  title: "Туристична агенція «Сієста», Хмельницький — тури онлайн",
  description:
    "Туристична агенція «Сієста» у Хмельницькому: пошук і бронювання турів онлайн, гарячі та екскурсійні тури, круїзи, туристичне страхування. У туризмі з 2003 року, на зв’язку 24/7.",
  path: "/",
});

const [mainPhone] = site.phones;

const earlyBookingPhoto = getCountry("maldives")?.gallery.find((photo) =>
  photo.src.endsWith("/beach.jpg"),
);
if (!earlyBookingPhoto) throw new Error("Early booking photo is missing");

const earlyBookingPerks = [
  "Акційні ціни",
  "Зручні умови оплати",
  "Анулювання без штрафів",
];

// Slide titles are plain paragraphs, not headings: the page outline starts
// with the <h1> in the search card, and every slide has its own aria-label.
const heroSlides: HeroSlide[] = [
  {
    label: "Раннє бронювання літа",
    background: (
      <>
        <Image
          src={earlyBookingPhoto.src}
          alt=""
          fill
          preload
          sizes="100vw"
          className="hero-photo object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 bg-navy-900/75 lg:bg-transparent lg:bg-[linear-gradient(90deg,var(--color-navy-900)_0%,color-mix(in_oklab,var(--color-navy-900)_88%,transparent)_38%,color-mix(in_oklab,var(--color-navy-900)_25%,transparent)_75%,transparent_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-navy-900 to-transparent" />
        <div className="absolute -left-24 top-0 size-[26rem] rounded-full bg-gold-500/20 blur-3xl" />
      </>
    ),
    content: (
      <>
        <p className="eyebrow inline-flex items-center gap-3 text-gold-300">
          <span aria-hidden className="h-px w-8 bg-gold-500" />
          Раннє бронювання
        </p>
        <p className="mt-5 max-w-2xl font-display text-5xl font-semibold leading-[1.05] text-gold-200 sm:text-6xl lg:text-7xl">
          Літній відпочинок за акційними цінами
        </p>
        <p className="mt-6 max-w-xl text-lg text-navy-100">
          Плануйте літню відпустку вже зараз, поки є вибір готелів.
        </p>
        <ul className="mt-7 flex max-w-xl flex-wrap gap-2.5">
          {earlyBookingPerks.map((perk) => (
            <li
              key={perk}
              className="inline-flex items-center gap-2 rounded-full border border-gold-200/30 bg-navy-900/40 px-4 py-2 text-sm font-semibold text-cream-50 backdrop-blur-sm"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-4 text-gold-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {perk}
            </li>
          ))}
        </ul>
        <div className="mt-9 flex flex-wrap gap-4">
          <a href="#search" className="btn btn-primary">
            Забронювати літо
          </a>
          <a href={mainPhone.href} className="btn btn-ghost">
            Зателефонувати
          </a>
        </div>
      </>
    ),
  },
  {
    label: "Підбір туру",
    background: (
      <>
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_80%_0%,var(--color-navy-700)_0%,var(--color-navy-800)_45%,var(--color-navy-900)_100%)]" />
        <div className="absolute -right-24 top-10 size-[28rem] rounded-full bg-gold-500/20 blur-3xl" />
      </>
    ),
    content: (
      <>
        <p className="eyebrow text-gold-300">
          У туризмі з {site.since} року
        </p>
        <p className="mt-5 max-w-3xl font-display text-gold-200 text-5xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
          Твоя подорож починається тут
        </p>
        <p className="mt-6 max-w-xl text-lg text-navy-200">
          Підберемо тур у будь-яку країну світу. На зв’язку 24/7, онлайн з
          будь-якого міста.
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <a href="#search" className="btn btn-primary">
            Підібрати тур
          </a>
          <Link href="/tours" className="btn btn-ghost">
            Гарячі тури
          </Link>
          <Link href="/excursions" className="btn btn-ghost">
            Екскурсійні тури
          </Link>
        </div>
        <GoogleRating tone="navy" className="mt-8" />
      </>
    ),
  },
];

export default function Home() {
  return (
    <PageTransition>
      <HeroSlider slides={heroSlides} />

      <section
        id="search"
        aria-labelledby="search-title"
        className="relative z-[1] mx-auto -mt-28 max-w-6xl scroll-mt-24 px-3 sm:px-8"
      >
        <div className="rounded-panel bg-white p-4 shadow-panel ring-1 ring-navy-900/5 sm:p-7">
          {/* The page's <h1>: the slides above change, this label is always on screen. */}
          <h1 className="eyebrow text-gold-700">
            Турагенція «Сієста» у&nbsp;Хмельницькому
          </h1>
          <h2
            id="search-title"
            className="mb-5 mt-2 font-display text-3xl font-semibold text-navy-800"
          >
            Пошук та бронювання турів
          </h2>
          <TourSearch />
        </div>
      </section>

      <DealOfTheDay />

      <CruisesTeaser />

      <WeddingsTeaser />

      <GiftCertificateTeaser />

      <HotToursTeaser />

      <section aria-labelledby="countries-title" className="bg-cream-100">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-gold-700">Куди поїхати</p>
              <h2
                id="countries-title"
                className="mt-3 font-display text-4xl font-semibold text-navy-800"
              >
                Популярні напрямки
              </h2>
              <p className="mt-3 max-w-xl text-slate-600">
                Країни й острови, які наші туристи обирають найчастіше: факти,
                сильні сторони відпочинку та найкращий сезон. Наприклад,{" "}
                <Link
                  href="/countries/bulgaria"
                  className="font-semibold text-navy-600 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-800"
                >
                  відпочинок у Болгарії
                </Link>
                ,{" "}
                <Link
                  href="/countries/mauritius"
                  className="font-semibold text-navy-600 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-800"
                >
                  на Маврикії
                </Link>{" "}
                чи{" "}
                <Link
                  href="/countries/hainan"
                  className="font-semibold text-navy-600 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-800"
                >
                  на Хайнані
                </Link>
                : курорти, погода по місяцях і дорога з Хмельницького.
              </p>
            </div>
            <Link href="/countries" className="btn btn-outline">
              Усі напрямки
            </Link>
          </Reveal>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {countries.map((country, index) => (
              // A phone shows the first four; the rest are one tap away.
              <Reveal
                as="li"
                key={country.slug}
                delay={(index % 3) * 80}
                className={index >= 4 ? "hidden sm:block" : undefined}
              >
                <CountryCard country={country} as="h3" />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <AgencyIntro />
    </PageTransition>
  );
}

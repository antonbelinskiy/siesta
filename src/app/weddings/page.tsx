import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";
import { site } from "@/config/site";
import {
  weddingCover,
  weddingGallery,
  weddingServices,
  weddingSteps,
} from "@/content/weddings";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";

const PATH = "/weddings";

export const metadata = pageMetadata({
  title: "Весільні подорожі — «Сієста», Хмельницький",
  description:
    "Весільні подорожі в будь-яку країну світу від туристичної агенції «Сієста» у Хмельницькому: тур для молодят, церемонія за кордоном, фото- та відеозйомка.",
  path: PATH,
});

const [mainPhone] = site.phones;

// The vertical padding makes each link tall enough to tap comfortably.
const creditLink =
  "inline-block py-1.5 underline underline-offset-2 hover:text-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500";

export default function WeddingsPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Весільні подорожі", PATH)} />
      <PageHero
        eyebrow="Весільні подорожі"
        title="Подорож, з якої починається ваша родина"
        lead="Організуємо весільну подорож у будь-яку країну світу: від церемонії на березі моря до медового місяця, який захочеться згадувати все життя."
      />

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <Reveal className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-panel bg-navy-100 shadow-panel lg:max-w-none">
            <Image
              src={weddingCover.src}
              alt={weddingCover.alt}
              fill
              priority
              sizes="(min-width: 1024px) 420px, (min-width: 448px) 448px, 100vw"
              className="object-cover"
            />
          </Reveal>
          <Reveal>
            <p className="eyebrow text-gold-700">Для молодят</p>
            <h2 className="mt-3 font-display text-4xl font-semibold text-navy-800">
              Ви плануєте свято, ми — подорож
            </h2>
            <div className="mt-5 space-y-4 text-lg text-slate-700">
              <p>
                Весілля — це вже чимало турбот. Подорож візьмемо на себе:
                підберемо країну й готель, організуємо церемонію, знайдемо
                фотографа і продумаємо дрібниці.
              </p>
              <p>
                Вам залишиться тільки сказати «так» і насолоджуватися часом
                удвох.
              </p>
              <p>
                Мрієте про острів для медового місяця? Подивіться, яким буває{" "}
                <Link
                  href="/countries/mauritius"
                  className="font-semibold text-navy-600 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-800"
                >
                  відпочинок на Маврикії
                </Link>
                : тихі лагуни, гори й кольорові піски.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href={mainPhone.href} className="btn btn-primary">
                Зателефонувати
              </a>
              <a href="#services" className="btn btn-outline">
                Що ми організуємо
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        id="services"
        aria-labelledby="services-title"
        className="scroll-mt-24 bg-cream-100"
      >
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <Reveal>
            <p className="eyebrow text-gold-700">Що ми організуємо</p>
            <h2
              id="services-title"
              className="mt-3 font-display text-4xl font-semibold text-navy-800"
            >
              Усе для вашої весільної подорожі
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {weddingServices.map((service, index) => (
              <Reveal
                as="li"
                key={service.title}
                delay={(index % 4) * 80}
                className="card border-t-4 border-gold-500 p-7"
              >
                <h3 className="font-display text-2xl font-semibold text-navy-800">
                  {service.title}
                </h3>
                <p className="mt-3 text-slate-600">{service.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="gallery-title"
        className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20"
      >
        <Reveal>
          <p className="eyebrow text-gold-700">Натхнення</p>
          <h2
            id="gallery-title"
            className="mt-3 font-display text-4xl font-semibold text-navy-800"
          >
            Якою може бути ваша подорож
          </h2>
        </Reveal>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {weddingGallery.map((photo, index) => (
            <Reveal as="li" key={photo.src} delay={index * 80}>
              <figure className="card overflow-hidden">
                <div className="relative aspect-[4/3] bg-navy-100">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-6 py-4 font-display text-xl font-semibold text-navy-800">
                  {photo.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="steps-title"
        className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20"
      >
        <Reveal>
          <p className="eyebrow text-gold-700">Як це працює</p>
          <h2
            id="steps-title"
            className="mt-3 font-display text-4xl font-semibold text-navy-800"
          >
            Три кроки до подорожі мрії
          </h2>
        </Reveal>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {weddingSteps.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 80} className="card p-7">
              <span
                aria-hidden
                className="font-display text-5xl font-semibold text-gold-700"
              >
                {index + 1}
              </span>
              <h3 className="mt-2 font-display text-2xl font-semibold text-navy-800">
                {step.title}
              </h3>
              <p className="mt-2 text-slate-600">{step.text}</p>
            </Reveal>
          ))}
        </ol>

        <div className="mt-10 text-sm text-slate-600">
          <p id="photo-credits">Фото з Unsplash:</p>
          <ul aria-labelledby="photo-credits" className="flex flex-wrap gap-x-5">
            {[weddingCover, ...weddingGallery].map((photo) => (
              <li key={photo.src}>
                <a
                  className={creditLink}
                  href={photo.credit.sourceUrl}
                  rel="noopener nofollow"
                >
                  {photo.caption} — {photo.credit.author}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageTransition>
  );
}

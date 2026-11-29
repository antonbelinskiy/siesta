import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { site } from "@/config/site";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";

const PATH = "/reviews";

export const metadata = pageMetadata({
  title: "Відгуки туристів — туристична агенція «Сієста», Хмельницький",
  description:
    "Відгуки про туристичну агенцію «Сієста» у Хмельницькому: 98% туристів рекомендують нас у Facebook.",
  path: PATH,
});

// Real reviews only. Add new ones here as they are collected, with a source.
const reviews = [
  {
    author: "Вікторія Кретова",
    date: "16 березня 2021",
    source: "Facebook",
    text: "Чудова агенція, чудові менеджери, які підбирають найкращі тури, радять готелі, враховують ваш бюджет, підтримують та допомагають 24/7. Вже 15 років вся наша родина відпочиває лише з Сієстою! Успіхів вам і дякуємо, що ви є! Окрема подяка Ірині, власниці Сієсти, за професіоналізм, позитив та допомогу у всьому!",
  },
];

export default function ReviewsPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Відгуки", PATH)} />
      <PageHero
        eyebrow="Відгуки"
        title="Що кажуть наші туристи"
        lead="98% туристів, які залишили відгук у Facebook, рекомендують «Сієсту»."
      />

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <ul className="space-y-8">
          {reviews.map((review) => (
            <Reveal as="li" key={review.author + review.date}>
              <figure className="card border-l-4 border-gold-500 p-7 sm:p-10">
                <blockquote className="font-display text-2xl leading-snug text-navy-800 sm:text-3xl">
                  <p>«{review.text}»</p>
                </blockquote>
                <figcaption className="mt-6 text-slate-600">
                  <span className="font-bold text-navy-800">
                    {review.author}
                  </span>
                  {" · "}
                  {review.date}
                  {" · "}
                  {review.source}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap gap-4">
          <a
            href={site.facebookReviews}
            rel="noopener"
            className="btn btn-secondary"
          >
            Усі відгуки у Facebook
          </a>
          <a
            href={site.instagram}
            rel="noopener"
            className="btn btn-outline"
          >
            Відгуки в Instagram
          </a>
        </div>
      </section>

      <CtaBand />
    </PageTransition>
  );
}

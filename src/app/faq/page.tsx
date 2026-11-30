import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";
import { faq } from "@/content/faq";
import { breadcrumbJsonLd, faqJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";

const PATH = "/faq";

export const metadata = pageMetadata({
  title: "Питання та відповіді — туристична агенція «Сієста», Хмельницький",
  description:
    "Як оформити тур онлайн, коли ми на зв’язку, де офіс, гарячі тури, страхування та раннє бронювання. Відповіді туристичної агенції «Сієста» з Хмельницького.",
  path: PATH,
});

export default function FaqPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Питання та відповіді", PATH)} />
      <JsonLd data={faqJsonLd(faq)} />
      <PageHero
        eyebrow="Питання та відповіді"
        title="Часті запитання"
        lead="Коротко про те, як ми працюємо. Не знайшли відповіді — зателефонуйте, ми на зв’язку 24/7."
      />

      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <ul className="space-y-4">
          {faq.map((item, index) => (
            <Reveal as="li" key={item.question} delay={(index % 4) * 60}>
              <details className="card group p-0 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-card p-6 font-display text-2xl font-semibold text-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 sm:px-8">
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

      <CtaBand />
    </PageTransition>
  );
}

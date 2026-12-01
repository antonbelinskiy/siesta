import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { CountryCard } from "@/components/countries/CountryCard";
import { countries } from "@/content/countries";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";

const PATH = "/countries";

export const metadata = pageMetadata({
  title: "Напрямки: країни й острови для відпочинку — «Сієста», Хмельницький",
  description:
    "Туреччина, Єгипет, Болгарія, Греція, Мальдіви, Домінікана, Занзібар, Маврикій, Шрі-Ланка, Хайнань і Фукуок: цікаві факти, сильні сторони відпочинку та найкращий сезон.",
  path: PATH,
});

export default function CountriesPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Напрямки", PATH)} />
      <PageHero
        eyebrow="Напрямки"
        title="Країни й острови, які обирають найчастіше"
        lead="Про кожну зібрали найцікавіше: факти, сильні сторони відпочинку та найкращий сезон."
      />

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((country, index) => (
            <Reveal as="li" key={country.slug} delay={(index % 3) * 80}>
              {/* The first row is on screen at once on desktop; on a phone
                  only the first card is, and one extra photo is cheap. */}
              <CountryCard country={country} eager={index < 2} />
            </Reveal>
          ))}
        </ul>
      </section>

      <CtaBand />
    </PageTransition>
  );
}

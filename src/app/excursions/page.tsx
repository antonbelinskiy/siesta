import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { PageTransition } from "@/components/PageTransition";
import { ExcursionTours } from "@/components/ittour/ExcursionTours";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";

const PATH = "/excursions";

export const metadata = pageMetadata({
  title: "Екскурсійні тури — «Сієста», Хмельницький",
  description:
    "Автобусні та авіа екскурсійні тури від туристичної агенції «Сієста» у Хмельницькому. Ціни оновлюються автоматично.",
  path: PATH,
});

/** IT-Tour excursion-tours showcase on its own page. */
export default function ExcursionsPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Екскурсійні тури", PATH)} />
      <PageHero
        eyebrow="Екскурсійні тури"
        title="Подорожі, де кожен день — нове місто"
        lead="Автобусні та авіа екскурсійні тури. Ціни оновлюються автоматично; оберіть тур — і ми все оформимо."
      />

      <section
        aria-label="Екскурсійні тури"
        className="mx-auto max-w-6xl px-3 py-14 sm:px-8"
      >
        <ExcursionTours />
      </section>

      <CtaBand />
    </PageTransition>
  );
}

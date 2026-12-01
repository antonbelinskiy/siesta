import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { PageTransition } from "@/components/PageTransition";
import { TourShowcases } from "@/components/ittour/TourShowcases";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";

const PATH = "/tours";

export const metadata = pageMetadata({
  title: "Гарячі тури — «Сієста», Хмельницький",
  description:
    "Гарячі тури з вильотом найближчими днями від туристичної агенції «Сієста» у Хмельницькому. Ціни оновлюються автоматично.",
  path: PATH,
});

/** IT-Tour showcases: hot deals (excursion tours have their own page). */
export default function ToursPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Гарячі тури", PATH)} />
      <PageHero
        eyebrow="Гарячі тури"
        title="Тури за найкращими цінами зараз"
        lead="Вильоти найближчими днями. Ціни оновлюються автоматично; оберіть тур — і ми все оформимо."
      />

      <section
        aria-label="Добірки турів"
        className="mx-auto max-w-6xl px-3 py-14 sm:px-8"
      >
        <TourShowcases />
      </section>

      <CtaBand />
    </PageTransition>
  );
}

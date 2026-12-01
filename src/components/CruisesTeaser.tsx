import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import { site } from "@/config/site";
import { cruiseCover, cruisePerks } from "@/content/cruises";

const [mainPhone] = site.phones;

/** Home page section about cruises, right under the tour search. */
export function CruisesTeaser() {
  return (
    <section
      id="cruises"
      aria-labelledby="cruises-title"
      className="scroll-mt-24"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-panel bg-navy-100 shadow-panel lg:max-w-none">
            <Image
              src={cruiseCover.src}
              alt={cruiseCover.alt}
              fill
              sizes="(min-width: 1024px) 420px, (min-width: 448px) 448px, 100vw"
              className="object-cover object-[center_65%]"
            />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="eyebrow text-gold-700">Круїзи</p>
          <h2
            id="cruises-title"
            className="mt-3 font-display text-4xl font-semibold text-navy-800"
          >
            Подорож, де кожен ранок — новий берег
          </h2>
          <p className="mt-3 max-w-xl text-slate-600">
            Підберемо круїз під ваші дати й бюджет: маршрут, лайнер і каюту.
            Залиште заявку або зателефонуйте — розповімо про варіанти.
          </p>
          <ul className="mt-6 grid gap-3">
            {cruisePerks.map((perk) => (
              <li key={perk} className="flex items-center gap-3 text-navy-800">
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full bg-gold-500"
                />
                {perk}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-4">
            {/* Scrolls to the lead form above the footer (LeadSection in the layout). */}
            <a href="#zayavka" className="btn btn-secondary">
              Підібрати круїз
            </a>
            <a href={mainPhone.href} className="btn btn-outline">
              Зателефонувати
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

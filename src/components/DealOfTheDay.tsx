import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import { site } from "@/config/site";
import { dealOfTheDay as deal } from "@/content/dealOfTheDay";

const phone = (() => {
  const found = site.phones.find((item) => item.href === deal.phoneHref);
  if (!found) throw new Error("Deal of the day phone is not in site.phones");
  return found;
})();

/** Home page "Пропозиція дня", right under the tour search. Texts in content/dealOfTheDay.ts. */
export function DealOfTheDay() {
  return (
    <section
      id="deal"
      aria-labelledby="deal-title"
      className="mx-auto max-w-6xl scroll-mt-24 px-3 pt-20 sm:px-8"
    >
      <Reveal className="px-2 sm:px-0">
        <p className="eyebrow text-gold-700">Пропозиція дня</p>
        <h2
          id="deal-title"
          className="mt-3 font-display text-4xl font-semibold text-navy-800"
        >
          {deal.country}, {deal.resort}
        </h2>
      </Reveal>

      <Reveal
        delay={80}
        className="mt-8 overflow-hidden rounded-panel bg-white shadow-panel ring-1 ring-navy-900/5"
      >
        <div className="grid lg:grid-cols-[1fr_1.1fr]">
          <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-full">
            <Image
              src={deal.photo.src}
              alt={deal.photo.alt}
              fill
              sizes="(min-width: 1152px) 520px, (min-width: 1024px) 46vw, 100vw"
              className="object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-coral px-4 py-1.5 font-label text-sm font-semibold text-white shadow-card">
              Пропозиція дня
            </span>
          </div>

          <div className="p-6 sm:p-9">
            <p className="text-sm font-semibold text-gold-700">
              {deal.country} · {deal.resort}
            </p>
            <h3 className="mt-2 font-display text-3xl font-semibold leading-tight text-navy-800 sm:text-4xl">
              {deal.hotel}{" "}
              <span className="whitespace-nowrap text-2xl text-gold-700 sm:text-3xl">
                {deal.stars}
                <span aria-hidden>★</span>
                <span className="sr-only"> зірки</span>
              </span>
            </h3>
            <p className="mt-3 text-slate-600">{deal.lead}</p>

            <dl className="mt-6 grid gap-3 sm:grid-cols-3">
              {deal.details.map((item) => (
                <div
                  key={item.label}
                  className="rounded-card bg-cream-100 px-4 py-3"
                >
                  <dt className="eyebrow text-gold-700">{item.label}</dt>
                  <dd className="mt-1 font-semibold text-navy-800">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-cream-200 pt-6">
              {deal.prices.map((price) => (
                <div key={price.for}>
                  <dt className="text-sm text-slate-600">{price.for}</dt>
                  <dd className="font-display text-4xl font-semibold text-coral sm:text-5xl">
                    {price.amount}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 text-slate-600">
              Бронювання та консультація:{" "}
              <a
                href={phone.href}
                className="whitespace-nowrap font-semibold text-navy-600 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-800"
              >
                {phone.label}
              </a>
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              <a href={phone.href} className="btn btn-primary">
                Забронювати
              </a>
              {/* Scrolls to the lead form above the footer (LeadSection in the layout). */}
              <a href="#zayavka" className="btn btn-outline">
                Залишити заявку
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-cream-200 bg-cream-50 p-6 sm:p-9">
          <h4 className="font-display text-2xl font-semibold text-navy-800">
            Чому варто звернути увагу
          </h4>
          <ul className="mt-5 grid gap-3 md:grid-cols-2 md:gap-x-10">
            {deal.perks.map((perk) => (
              <li key={perk} className="flex gap-3 text-ink">
                <span
                  aria-hidden
                  className="mt-2.5 size-2 shrink-0 rounded-full bg-gold-500"
                />
                {perk}
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-slate-600">{deal.outro}</p>
        </div>
      </Reveal>
    </section>
  );
}

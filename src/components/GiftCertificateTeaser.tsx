import Link from "next/link";
import { LogoHorizontal } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";
const perks = [
  "Номінал на будь-яку суму",
  "До будь-якого свята",
  "Без терміну дії",
];

// Where the gold sparkles twinkle on the drawn certificate.
const sparkles = [
  { className: "right-[14%] top-[18%]", delay: "0s" },
  { className: "right-[30%] top-[46%]", delay: "1.1s" },
  { className: "bottom-[24%] left-[10%]", delay: "2.2s" },
];

/** Home page section about gift certificates. */
export function GiftCertificateTeaser() {
  return (
    <section
      id="certificate"
      aria-labelledby="certificate-title"
      className="scroll-mt-24"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-4 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="eyebrow text-gold-700">Подарунковий сертифікат</p>
          <h2
            id="certificate-title"
            className="mt-3 font-display text-4xl font-semibold text-navy-800"
          >
            Подаруйте подорож
          </h2>
          <p className="mt-3 max-w-xl text-slate-600">
            У нас можна придбати подарунковий сертифікат на будь-яку суму — до
            дня народження, весілля, ювілею чи будь-якого іншого свята.
            Сертифікат не має терміну дії, тож ваші близькі вирушать у
            мандрівку тоді, коли їм зручно.
          </p>
          <ul className="mt-6 grid gap-3">
            {perks.map((perk) => (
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
              Замовити сертифікат
            </a>
            <Link href="/contacts" className="btn btn-outline">
              Контакти
            </Link>
          </div>
        </Reveal>

        {/* A drawn certificate; decorative. */}
        <Reveal delay={120}>
          <div
            aria-hidden
            className="gift-card relative isolate mx-auto aspect-[16/10] w-full max-w-md rotate-[-2deg] overflow-hidden rounded-panel bg-navy-900 p-2 shadow-panel"
          >
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(110%_120%_at_100%_0%,var(--color-navy-700)_0%,var(--color-navy-800)_45%,var(--color-navy-900)_100%)]" />
            <div className="absolute -right-16 -top-16 -z-10 size-56 rounded-full bg-gold-500/20 blur-3xl" />
            <span className="gift-shine" />
            {sparkles.map((sparkle) => (
              <span
                key={sparkle.className}
                className={`gift-sparkle ${sparkle.className}`}
                style={{ animationDelay: sparkle.delay }}
              />
            ))}
            <div className="flex h-full flex-col justify-between rounded-card border border-gold-500/60 p-5 sm:p-7">
              <LogoHorizontal className="h-7 w-auto self-start text-gold-300 sm:h-8" />
              <div>
                <p className="eyebrow text-gold-300">Подарунковий</p>
                <p className="mt-1 font-display text-4xl font-semibold leading-none text-gold-200 sm:text-5xl">
                  сертифікат
                </p>
              </div>
              <div className="flex items-end justify-between gap-4 text-sm text-navy-200">
                <span>На подорож мрії</span>
                <span className="h-px flex-1 bg-gold-500/50" />
                <span>Без терміну дії</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

import { LeadForm } from "@/components/LeadForm";
import { Reveal } from "@/components/Reveal";
import { site } from "@/config/site";
import { countries } from "@/content/countries";

// On a country page the form already says where to: "/countries/mauritius" → "Маврикій".
const destinations = Object.fromEntries(countries.map((c) => [`/countries/${c.slug}`, c.name]));

/**
 * "Підберемо тур за вас": the lead form with a short intro, above the footer of
 * every page (app/layout.tsx). Anchor: #zayavka.
 * Production shows it only once the lead settings are in Vercel (see
 * src/leads/actions.ts), so visitors never get a form that cannot send.
 * Vercel applies new env values on the next deploy.
 */
export function LeadSection() {
  const { VERCEL_ENV, DATABASE_URL, TELEGRAM_BOT_TOKEN, LEADS_CHAT_IDS } = process.env;
  if (VERCEL_ENV === "production" && !(DATABASE_URL && TELEGRAM_BOT_TOKEN && LEADS_CHAT_IDS)) return null;
  return (
    <section id="zayavka" aria-labelledby="lead-title" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8">
      <Reveal className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:items-start">
        <div>
          <p className="eyebrow text-gold-700">Заявка</p>
          <h2 id="lead-title" className="mt-3 font-display text-4xl font-semibold text-navy-800 sm:text-5xl">
            Підберемо тур за вас
          </h2>
          <p className="mt-4 text-lg text-slate-700">
            Залиште контакти: ми зателефонуємо й підберемо варіанти під ваші дати та бюджет.
          </p>
          <p className="mt-4 text-slate-600">
            Або телефонуйте:{" "}
            <a
              href={site.phones[0].href}
              className="font-semibold text-navy-800 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-600"
            >
              {site.phones[0].label}
            </a>
            , ми на зв&rsquo;язку 24/7.
          </p>
        </div>
        <LeadForm destinations={destinations} />
      </Reveal>
    </section>
  );
}

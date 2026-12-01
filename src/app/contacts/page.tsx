import { LeadSection } from "@/components/LeadSection";
import { PageHero } from "@/components/PageHero";
import { site } from "@/config/site";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";
import { PageTransition } from "@/components/PageTransition";

const PATH = "/contacts";

export const metadata = pageMetadata({
  title: "Контакти — туристична агенція «Сієста», Хмельницький",
  description:
    "Контакти туристичної агенції «Сієста»: Хмельницький, вул. Свободи, 18/2, офіс 68. Телефони (067) 731-08-28, (067) 767-15-08. На зв’язку 24/7.",
  path: PATH,
});

const mapQuery = encodeURIComponent(site.mapQuery);
const mapEmbed = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

const card = "card p-7";
const label =
  "eyebrow text-gold-700";
const link =
  "underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-600";

export default function ContactsPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Контакти", PATH)} />
      <PageHero
        eyebrow="Контакти"
        title="Зв’яжіться з нами"
        lead="Телефонуйте, пишіть або заходьте до офісу. Тур можна підібрати й оформити онлайн з будь-якого міста."
      />

      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-16 sm:px-8 lg:grid-cols-2">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className={card}>
            <h2 className={label}>Телефони</h2>
            <ul className="mt-4 space-y-2 text-xl font-semibold text-navy-800">
              {site.phones.map((phone) => (
                <li key={phone.href}>
                  <a className={link} href={phone.href}>
                    {phone.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-slate-600">На зв’язку 24/7</p>
          </div>

          <div className={card}>
            <h2 className={label}>Адреса</h2>
            <address className="mt-4 text-xl font-semibold not-italic text-navy-800">
              {site.address}
            </address>
            <p className="mt-4">
              <a className={link} href={mapLink} rel="noopener">
                Прокласти маршрут
              </a>
            </p>
          </div>

          <div className={card}>
            <h2 className={label}>Пошта</h2>
            <p className="mt-4 font-semibold text-navy-800">
              <a className={`${link} break-words`} href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </div>

          <div className={card}>
            <h2 className={label}>Соцмережі</h2>
            <ul className="mt-4 space-y-2 text-lg font-semibold text-navy-800">
              <li>
                <a className={link} href={site.instagram} rel="noopener">
                  Instagram
                </a>
              </li>
              <li>
                <a className={link} href={site.facebook} rel="noopener">
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="min-h-[24rem] overflow-hidden rounded-card ring-1 ring-navy-900/10">
          <iframe
            title="Офіс агенції «Сієста» на мапі"
            src={mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="size-full min-h-[24rem] border-0"
          />
        </div>
      </section>

      <div className="bg-cream-100">
        <LeadSection page={PATH} />
      </div>
    </PageTransition>
  );
}

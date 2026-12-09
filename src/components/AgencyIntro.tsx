import Link from "next/link";
import { GoogleRating } from "@/components/GoogleRating";
import { Reveal } from "@/components/Reveal";
import { site } from "@/config/site";

const textLink =
  "font-semibold text-navy-600 underline decoration-gold-500 decoration-2 underline-offset-4 hover:text-navy-800";

const more = [
  { label: "Про нас", href: "/about" },
  { label: "Відгуки туристів", href: "/reviews" },
  { label: "Контакти та мапа", href: "/contacts" },
];

/**
 * Home page section that says in plain words who we are and where: a travel
 * agency in Khmelnytskyi, with the office address and phones. Facts only from
 * docs/company-info.md.
 */
export function AgencyIntro() {
  return (
    <section aria-labelledby="agency-title">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-16">
        <Reveal>
          <p className="eyebrow text-gold-700">Про агенцію</p>
          <h2
            id="agency-title"
            className="mt-3 font-display text-4xl font-semibold text-navy-800"
          >
            Ваша туристична агенція у Хмельницькому
          </h2>
          <div className="mt-5 space-y-4 text-lg text-slate-700">
            <p>
              «Сієста» — туристична агенція у Хмельницькому, у туризмі з{" "}
              {site.since} року. Допомагаємо обрати й забронювати подорож під
              ваші побажання, дати та бюджет.
            </p>
            <p>
              Підбираємо{" "}
              <Link href="/tours" className={textLink}>
                гарячі тури
              </Link>
              ,{" "}
              <Link href="/excursions" className={textLink}>
                екскурсійні тури
              </Link>
              , круїзи та{" "}
              <Link href="/weddings" className={textLink}>
                весільні подорожі
              </Link>
              , оформлюємо туристичне страхування. Залишаємося на зв’язку
              24/7, поки ви відпочиваєте.
            </p>
            <p>
              Завітайте до офісу або звертайтеся онлайн з будь-якого міста
              України.
            </p>
          </div>
          <ul className="mt-7 flex flex-wrap gap-3">
            {more.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="btn btn-outline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={80}>
          <div className="card border-t-4 border-gold-500 p-7">
            <dl className="space-y-5">
              <div>
                <dt className="eyebrow text-gold-700">Офіс</dt>
                <dd className="mt-2 text-slate-700">
                  м. {site.city}, {site.street}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-gold-700">Телефони</dt>
                <dd className="mt-1">
                  <ul>
                    {site.phones.map((phone) => (
                      <li key={phone.href}>
                        <a
                          href={phone.href}
                          className="inline-flex min-h-11 items-center font-semibold text-navy-800 hover:text-navy-600"
                        >
                          {phone.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-gold-700">На зв’язку</dt>
                <dd className="mt-2 text-slate-700">Щодня, цілодобово</dd>
              </div>
            </dl>
            <GoogleRating className="mt-6" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

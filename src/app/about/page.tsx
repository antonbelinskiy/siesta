import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { site } from "@/config/site";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";

const PATH = "/about";

export const metadata = pageMetadata({
  title: "Про нас — туристична агенція «Сієста», Хмельницький",
  description:
    "Туристична агенція «Сієста» у Хмельницькому працює з 2003 року: тури в усі країни світу, екскурсійні тури, чартери та туристичне страхування.",
  path: PATH,
});

const facts = [
  { value: String(site.since), label: "рік, з якого ми в туризмі" },
  { value: "24/7", label: "на зв’язку з туристами" },
  { value: "98%", label: "рекомендують нас у Facebook (26 відгуків)" },
];

const services = [
  {
    title: "Пакетні тури",
    text: "Переліт, готель, трансфер і страховка в одному бронюванні. Шукайте онлайн або довірте підбір нам.",
  },
  {
    title: "Екскурсійні тури",
    text: "Автобусні та авіатури з готовою програмою і супроводом.",
  },
  {
    title: "Авіа та автобусні чартери",
    text: "Квитки на чартерні рейси окремо від туру.",
  },
  {
    title: "Туристичне страхування",
    text: "Оформимо страховий поліс для подорожі за кордон.",
  },
  {
    title: "Раннє бронювання",
    text: "Допоможемо забронювати відпочинок заздалегідь, поки є вибір готелів і кращі ціни.",
  },
  {
    title: "Онлайн з будь-якого міста",
    text: "Підберемо та оформимо тур дистанційно — приїжджати до офісу не обов’язково.",
  },
];

export default function AboutPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Про нас", PATH)} />
      <PageHero
        eyebrow="Про нас"
        title={`Організовуємо подорожі з ${site.since} року`}
        lead="«Сієста» — туристична агенція у Хмельницькому. Підбираємо тури в усі країни світу та залишаємося на зв’язку, поки ви відпочиваєте."
      />

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <dl className="grid gap-6 sm:grid-cols-3">
          {facts.map((fact, index) => (
            <Reveal
              key={fact.label}
              delay={index * 80}
              className="card flex flex-col p-7"
            >
              <dt className="order-2 mt-2 text-slate-600">{fact.label}</dt>
              <dd className="font-display text-6xl font-semibold text-navy-800">
                {fact.value}
              </dd>
            </Reveal>
          ))}
        </dl>

        <Reveal className="mt-16 grid gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 className="font-display text-4xl font-semibold text-navy-800">
            Хто ми
          </h2>
          <div className="space-y-5 text-lg text-slate-700">
            <p>
              Агенцію заснувала Ірина Белінська. З {site.since} року ми
              допомагаємо мешканцям Хмельницького та інших міст України
              знаходити відпочинок, який підходить саме їм: за датами, бюджетом
              і побажаннями до готелю.
            </p>
            <p>
              Ми не зникаємо після оплати туру. Наші менеджери на зв’язку
              цілодобово — до вильоту, під час відпочинку і після повернення.
            </p>
          </div>
        </Reveal>
      </section>

      <section
        aria-labelledby="services-title"
        className="mx-auto max-w-6xl px-5 pb-20 sm:px-8"
      >
        <Reveal>
          <p className="eyebrow text-gold-700">
            Послуги
          </p>
          <h2
            id="services-title"
            className="mt-3 font-display text-4xl font-semibold text-navy-800"
          >
            Чим ми можемо допомогти
          </h2>
        </Reveal>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal
              as="li"
              key={service.title}
              delay={(index % 3) * 80}
              className="card border-t-4 border-gold-500 p-7"
            >
              <h3 className="font-display text-2xl font-semibold text-navy-800">
                {service.title}
              </h3>
              <p className="mt-3 text-slate-600">{service.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <CtaBand />
    </PageTransition>
  );
}

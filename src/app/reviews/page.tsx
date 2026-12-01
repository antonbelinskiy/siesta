import { CtaBand } from "@/components/CtaBand";
import { GoogleRating } from "@/components/GoogleRating";
import { PageHero } from "@/components/PageHero";
import { site } from "@/config/site";
import { breadcrumbJsonLd, JsonLd } from "../_seo/JsonLd";
import { pageMetadata } from "../_seo/metadata";
import { PageTransition } from "@/components/PageTransition";
import { Reveal } from "@/components/Reveal";
import { type Review, ReviewsSlider } from "@/components/ReviewsSlider";

const PATH = "/reviews";

export const metadata = pageMetadata({
  title: "Відгуки туристів — туристична агенція «Сієста», Хмельницький",
  description:
    "Відгуки про туристичну агенцію «Сієста» у Хмельницькому: 98% туристів рекомендують нас у Facebook.",
  path: PATH,
});

// Real reviews only. Add new ones here as they are collected, with a source.
const reviews: Review[] = [
  {
    author: "Вікторія Кретова",
    date: "16 березня 2021",
    source: "Facebook",
    text: "Чудова агенція, чудові менеджери, які підбирають найкращі тури, радять готелі, враховують ваш бюджет, підтримують та допомагають 24/7. Вже 15 років вся наша родина відпочиває лише з Сієстою! Успіхів вам і дякуємо, що ви є! Окрема подяка Ірині, власниці Сієсти, за професіоналізм, позитив та допомогу у всьому!",
  },
  {
    author: "Анжела Гуменна",
    date: "5 жовтня 2019",
    source: "Facebook",
    text: "Привіт всім! Хочу поділитись своїми враженнями щодо послуг турагентства Сієста. Відвідавши кілька агентств, в тому числі і Сієсту, саме в турагентстві Сієста мене приємно вразили сервісом, швидкістю надання інформації з приводу характеристик готелів. Турагент Діана дуже вдало підібрала дати вильоту, оформила якісно всі необхідні документи, ніяких проблемних моментів не виникло. Відпочинок був незабутнім, хочу подякувати за всі поради, які отримала в турагентстві, вони стали в пригоді. Мої подальші подорожі буду планувати тільки з Сієстою.",
  },
  {
    author: "Ірина Алексейчук",
    date: "20 жовтня 2018",
    source: "Facebook",
    text: "Перший раз їхали за кордон відпочивати, і «Сієста» — перше турагентство, в яке звернулись. Гарний підхід до клієнта, приємний персонал. Відпочинком дуже задоволені. Дякуєм!",
  },
  {
    author: "Олена Устименко",
    date: "19 липня 2018",
    source: "Facebook",
    text: "Найкраще турагентство! Дуже гарний колектив та сервіс! Користуємося послугами агентства вже не один рік і завжди задоволені! Так тримати! Дякуємо! Як завжди все супер!",
  },
  {
    author: "Надія Липинська",
    date: "12 липня 2018",
    source: "Facebook",
    text: "Все дуже добре, дівчата молодці, дуже вдячна!",
  },
  {
    author: "Ірина Гралюк",
    date: "31 травня 2018",
    source: "Facebook",
    text: "Користувалися послугою турагентства другий раз, і знову задоволені. Сієста працює оперативно і якісно, ніяких нарікань! Так тримати!",
  },
  {
    author: "Юлія Спиридонова",
    date: "22 січня 2018",
    source: "Facebook",
    text: "Безсумнівно найкраща турагенція, ніколи не було проблем, навпаки — все відмінно і на найвищому рівні.",
  },
];

export default function ReviewsPage() {
  return (
    <PageTransition>
      <JsonLd data={breadcrumbJsonLd("Відгуки", PATH)} />
      <PageHero
        eyebrow="Відгуки"
        title="Що кажуть наші туристи"
        lead="98% туристів, які залишили відгук у Facebook, рекомендують «Сієсту»."
      />

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <GoogleRating className="mb-10" />
        <Reveal>
          <ReviewsSlider reviews={reviews} />
        </Reveal>

        <div className="mt-12 flex flex-wrap gap-4">
          <a
            href={site.facebookReviews}
            rel="noopener"
            className="btn btn-secondary"
          >
            Усі відгуки у Facebook
          </a>
          <a
            href={site.instagram}
            rel="noopener"
            className="btn btn-outline"
          >
            Відгуки в Instagram
          </a>
        </div>
      </section>

      <CtaBand />
    </PageTransition>
  );
}

import { site } from "@/config/site";
import { countries } from "./countries";

// Questions on /faq. Answers state only what the agency has said publicly
// (docs/company-info.md) or what the site itself does. Plain text: the same
// strings go into the FAQPage structured data.
const phones = site.phones.map((phone) => phone.label).join(", ");
const popular = countries.map((country) => country.name).join(", ");

export const faq = [
  {
    question: "Чи можна оформити тур, не приїжджаючи в офіс?",
    answer:
      "Так. Підберемо та оформимо тур онлайн з будь-якого міста України: телефоном, поштою або через Instagram. Приїжджати до офісу не обов’язково.",
  },
  {
    question: "Коли з вами можна зв’язатися?",
    answer: `Ми на зв’язку 24/7, щодня: до вильоту, під час відпочинку і після повернення. Телефони: ${phones}.`,
  },
  {
    question: "Де знаходиться ваш офіс?",
    answer: `У Хмельницькому: ${site.street}.`,
  },
  {
    question: "Куди можна поїхати з вами?",
    answer: `У будь-яку країну світу. Найпопулярніші напрямки: ${popular}.`,
  },
  {
    question: "Як знайти тур на сайті?",
    answer:
      "Скористайтеся пошуком на головній сторінці: оберіть країну, дати вильоту та кількість туристів. Ціни надходять від туроператорів і оновлюються автоматично. Або зателефонуйте — менеджер підбере тур під ваш бюджет.",
  },
  {
    question: "Що таке гарячі тури?",
    answer:
      "Тури з вильотом найближчими днями за найкращими цінами на цей момент. Добірка на сторінці «Гарячі тури» оновлюється автоматично.",
  },
  {
    question: "Чи оформлюєте туристичне страхування?",
    answer: "Так, оформимо страховий поліс для подорожі за кордон.",
  },
  {
    question: "Чи можна купити квитки без туру?",
    answer: "Так, продаємо квитки на авіа та автобусні чартерні рейси окремо від туру.",
  },
  {
    question: "Чи варто бронювати тур заздалегідь?",
    answer:
      "Раннє бронювання дає більший вибір готелів і кращі ціни. Допоможемо спланувати відпочинок наперед.",
  },
  {
    question: "Як давно ви працюєте?",
    answer: `З ${site.since} року. Агенцію заснувала ${site.founder.name}.`,
  },
  {
    question: "Ви пов’язані з «Сієстою» в Києві?",
    answer: `Ні. «${site.name}» — окрема туристична агенція з Хмельницького (${site.street}). Наші сторінки: сайт siestakhm.com, Instagram @siestaturagenstvo і Facebook siestakhm.`,
  },
] as const;

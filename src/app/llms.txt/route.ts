import { site } from "@/config/site";
import { countries } from "@/content/countries";
import { faq } from "@/content/faq";
import { services } from "@/content/services";

// /llms.txt (llmstxt.org): a plain summary of the agency for AI assistants
// and their crawlers, with links to the pages worth reading. Built from the
// same config and content as the pages, so it never drifts from them.
// Nothing here reads the request, so Next prerenders it at build time.
export function GET() {
  const page = (path: string) => `${site.url}${path}`;

  const text = `# Туристична агенція «${site.name}», ${site.city}

> «${site.name}» (SIESTA TRAVEL) — туристична агенція в місті ${site.city}, Україна. Працює з ${site.since} року, засновниця — ${site.founder.name}. Тури в усі країни світу, екскурсійні тури, чартерні квитки, туристичне страхування. Оформлення онлайн з будь-якого міста України, на зв’язку 24/7.

Не плутати з агенціями з такою ж назвою в Києві та інших містах: це окрема компанія з Хмельницького.

## Контакти

- Адреса: ${site.address}
- Телефони: ${site.phones.map((phone) => phone.label).join(", ")} (24/7)
- Пошта: ${site.email}
- Instagram: ${site.instagram}
- Facebook: ${site.facebook}

## Послуги

${services.map((service) => `- ${service.title}: ${service.text}`).join("\n")}

## Сторінки

- [Головна з пошуком турів](${page("/")}): пошук і бронювання турів онлайн, ціни від туроператорів
- [Гарячі тури](${page("/tours")}): вильоти найближчими днями, ціни оновлюються автоматично
- [Екскурсійні тури](${page("/excursions")}): автобусні та авіа екскурсійні тури, ціни оновлюються автоматично
- [Весільні подорожі](${page("/weddings")}): весільні подорожі в будь-яку країну світу, тур для молодят, церемонія за кордоном, фото- та відеозйомка
- [Про агенцію](${page("/about")})
- [Питання та відповіді](${page("/faq")})
- [Відгуки туристів](${page("/reviews")})
- [Контакти](${page("/contacts")})

## Напрямки

${countries.map((country) => `- [${country.name}](${page(`/countries/${country.slug}`)}): ${country.hook}`).join("\n")}

## Часті запитання

${faq.map((item) => `- ${item.question} ${item.answer}`).join("\n")}
`;

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

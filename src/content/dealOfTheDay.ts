// "Пропозиція дня": one tour offer on the home page, right under the tour search.
//
// Every fact here (hotel, date, nights, meals, flight, price, perks) is from
// Iryna's message of 2026-12-06. When she sends a new offer, replace the texts
// and the photo; do not add facts she has not given.

export const dealOfTheDay = {
  country: "Хорватія",
  resort: "Умаг",
  hotel: "Garden Istra Plava Laguna",
  stars: 4,
  lead: "Чудовий варіант для сімейного відпочинку біля Адріатичного моря.",
  details: [
    { label: "Виліт", value: "13.06, 7 ночей" },
    { label: "Переліт", value: "Прямий рейс із Кишинева" },
    { label: "Харчування", value: "HB — сніданки та вечері" },
  ],
  price: {
    amount: "140 755 грн",
    for: "2 дорослих + 2 дітей",
  },
  perks: [
    "Піщаний пляж із пологим заходом у море та безкоштовними шезлонгами",
    "Кришталево чиста вода та атмосфера Адріатики",
    "Аквазона для дітей і дорослих",
    "Два міні-клуби та багато активностей для дітей різного віку",
    "Дітям до 12 років — безкоштовні обіди, напої протягом дня та морозиво",
    "Повна реновація у 2026 році: оновлені номери та сучасний вигляд",
    "Переважно європейська аудиторія — спокійна атмосфера відпочинку",
  ],
  outro:
    "Хорватія — це європейський вайб, чисте море, красива природа та відпочинок без зайвої метушні.",
  /** Booking phone from Iryna's message; must be one of site.phones. */
  phoneHref: "tel:+380677671508",
  photo: {
    /** Path under /public. A sea view in Umag, not the hotel itself. */
    src: "/images/deal-of-the-day/umag-sunset.jpg",
    alt: "Захід сонця над Адріатичним морем в Умагу, рибальський човен біля берега",
    width: 2400,
    height: 1590,
    credit: {
      author: "Lothar Boris Piltz",
      sourceUrl:
        "https://unsplash.com/photos/vibrant-sunset-over-calm-ocean-with-a-lone-fishing-boat-8gEfeb0EVRA",
      license: "Unsplash License",
    },
  },
};

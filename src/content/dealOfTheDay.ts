// "Пропозиція дня": one tour offer on the home page, right under the tour search.
//
// Every fact here (hotel, date, nights, meals, flight, prices, perks) is from
// Iryna's message of 2026-12-17. When she sends a new offer, replace the texts
// and the photo; do not add facts she has not given.

export const dealOfTheDay = {
  country: "Хорватія",
  resort: "Істрія",
  hotel: "Maistra Select Family Hotel Amarin",
  stars: 4,
  lead: "Сімейний відпочинок, де щасливі всі: для дітей — море розваг, а для батьків — нарешті час на себе.",
  details: [
    { label: "Виліт", value: "13.06.2027, 7 ночей" },
    { label: "Переліт", value: "Прямий чартер із Кишинева" },
    { label: "Харчування", value: "Full Board — сніданки, обіди та вечері" },
  ],
  prices: [
    { amount: "164 000 грн", for: "2 дорослих" },
    { amount: "184 000 грн", for: "2 дорослих + дитина" },
  ],
  perks: [
    "Перша лінія серед мальовничих сосен",
    "Дитячі клуби для віку від 0 до 17 років",
    "LEGO-робототехніка, STEM, дрони та творчі заняття",
    "Спорт, активності та плавання",
    "Басейни для всієї родини",
    "SPA та wellness для батьків",
    "Поруч неймовірно красивий Ровінь",
  ],
  outro:
    "Поки діти захоплені активностями та розвагами з аніматорами, батьки можуть спокійно насолодитися SPA, пляжем або ранковою кавою без поспіху. Хорватія, яку захочеться згадувати ще довго!",
  /** Booking phone from Iryna's message; must be one of site.phones. */
  phoneHref: "tel:+380677671508",
  photo: {
    /**
     * Path under /public. The hotel beach under pine trees: Iryna sent this
     * photo in Telegram on 2026-12-17 as a photo of the hotel. It is not from
     * a stock site; source and licence are hers to confirm, so no credit.
     * This is her enlarged (likely AI-enhanced) version of that photo.
     */
    src: "/images/deal-of-the-day/amarin-pine-beach-hq.jpg",
    alt: "Пляж готелю Amarin під соснами: шезлонги, парасольки й прозоре море",
    width: 1556,
    height: 1011,
  },
};

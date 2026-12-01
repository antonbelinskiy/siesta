export const site = {
  name: "Сієста",
  tagline: "Туристична агенція",
  url: "https://siestakhm.com",
  since: 2003,
  slogan: "Твоя подорож починається тут",
  description:
    "Туристична агенція «Сієста», Хмельницький. Тури в усі країни світу, туристичне страхування. Досвід у туризмі з 2003 року.",
  city: "Хмельницький",
  street: "вул. Свободи, 18/2, офіс 68",
  postalCode: "29000",
  address: "вул. Свободи, 18/2, офіс 68, Хмельницький",
  mapQuery: "вулиця Свободи, 18/2, Хмельницький",
  // Building 18/2 on OpenStreetMap (way 711236293).
  geo: { latitude: 49.43264, longitude: 26.99619 },
  founder: {
    name: "Ірина Белінська",
    instagram: "https://www.instagram.com/belinskaya_iryna/",
  },
  email: "siesta.tour@gmail.com",
  phones: [
    { label: "(067) 731-08-28", href: "tel:+380677310828" },
    { label: "(067) 767-15-08", href: "tel:+380677671508" },
  ],
  instagram: "https://www.instagram.com/siestaturagenstvo/",
  facebook: "https://www.facebook.com/siestakhm/",
  facebookReviews: "https://www.facebook.com/siestakhm/reviews",
} as const;

export type NavItem = {
  label: string;
  href: string;
  /** Sub-items shown as a dropdown in the header. */
  children?: { label: string; href: string }[];
};

export const nav: NavItem[] = [
  { label: "Пошук турів", href: "/#search" },
  { label: "Гарячі тури", href: "/tours" },
  { label: "Екскурсійні тури", href: "/excursions" },
  { label: "Весільні подорожі", href: "/weddings" },
  { label: "Напрямки", href: "/countries" },
  { label: "Про нас", href: "/about" },
  { label: "Відгуки", href: "/reviews" },
  { label: "Контакти", href: "/contacts" },
];

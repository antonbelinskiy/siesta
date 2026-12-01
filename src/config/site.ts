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
  // Google profile rating, copied by hand (components/GoogleRating.tsx).
  // Update the numbers and the date when they change noticeably. The link is a
  // Maps search for the office until the profile's own share link is set here.
  googleReviews: {
    rating: 4.7,
    count: 33,
    checked: "2026-12-01",
    url: "https://www.google.com/maps/search/?api=1&query=%D0%A1%D1%96%D1%94%D1%81%D1%82%D0%B0%20%D0%B2%D1%83%D0%BB%D0%B8%D1%86%D1%8F%20%D0%A1%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%B8%2018%2F2%20%D0%A5%D0%BC%D0%B5%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8C%D0%BA%D0%B8%D0%B9",
  },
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

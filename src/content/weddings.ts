// Wedding trips: the /weddings page and the section on the home page.
//
// What the agency offers comes from Iryna (December 2026): wedding trips to any
// country, tours for newlyweds, an official ceremony abroad, photo and video
// shoots. No prices or rules for marriages abroad here: they differ by country.
//
// Photos come from Unsplash under the Unsplash License, 2400px on the long side.

export type WeddingPhoto = {
  /** Path under /public. */
  src: string;
  alt: string;
  /** Short label shown under the picture. */
  caption: string;
  width: number;
  height: number;
  credit: { author: string; sourceUrl: string; license: string };
};

const UNSPLASH = "Unsplash License";

function photo(
  file: string,
  width: number,
  height: number,
  caption: string,
  alt: string,
  author: string,
  id: string,
): WeddingPhoto {
  return {
    src: `/images/weddings/${file}.jpg`,
    alt,
    caption,
    width,
    height,
    credit: {
      author,
      sourceUrl: `https://unsplash.com/photos/${id}`,
      license: UNSPLASH,
    },
  };
}

/** The main picture: on the home page section and next to the page intro. */
export const weddingCover = photo(
  "couple-beach",
  1600,
  2400,
  "Церемонія на березі моря",
  "Наречені тримаються за руки під час церемонії на піщаному березі моря",
  "Asdrubal luna",
  "evMXfNP1ZZ8",
);

export const weddingGallery: WeddingPhoto[] = [
  photo(
    "aisle",
    2400,
    1600,
    "Весілля біля моря",
    "Усміхнені наречені йдуть між гостями після церемонії на пляжі",
    "Asdrubal luna",
    "n5xGMMSqLVQ",
  ),
  photo(
    "bungalows",
    2400,
    1600,
    "Медовий місяць",
    "Бунгало над бірюзовою водою біля тропічного острова",
    "Rafael Peier",
    "QqRVriaMqoQ",
  ),
  photo(
    "couple-walk",
    2400,
    1600,
    "Фотосесія для двох",
    "Закохана пара йде, тримаючись за руки, уздовж тропічного пляжу",
    "Ol Cee",
    "hidhW0D9brM",
  ),
];

export const weddingServices = [
  {
    title: "Будь-яка країна світу",
    text: "Організуємо весільну подорож туди, куди мрієте: від теплого моря до далеких островів чи старовинних міст.",
  },
  {
    title: "Тур для молодят",
    text: "Підберемо країну, готель і дати під ваші побажання та бюджет. Переліт, трансфер і страховка — в одному бронюванні.",
  },
  {
    title: "Офіційна церемонія",
    text: "Допоможемо організувати церемонію за кордоном: на березі моря, у саду чи в мальовничому місті.",
  },
  {
    title: "Фото- та відеозйомка",
    text: "Замовимо фотографа й відеографа, щоб найщасливіші миті залишилися з вами назавжди.",
  },
] as const;

export const weddingSteps = [
  {
    title: "Розкажіть про вашу мрію",
    text: "Дата, бюджет, море чи місто, церемонія чи тільки медовий місяць.",
  },
  {
    title: "Отримайте варіанти",
    text: "Запропонуємо кілька подорожей і допоможемо обрати ту саму.",
  },
  {
    title: "Святкуйте",
    text: "Ми все оформимо й залишимося на зв’язку 24/7, поки ви в подорожі.",
  },
] as const;

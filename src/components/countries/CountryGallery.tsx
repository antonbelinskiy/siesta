import Image from "next/image";
import type { Country, CountryImage } from "@/content/countries";

// The vertical padding makes each link tall enough to tap comfortably.
const creditLink =
  "inline-block py-1.5 underline underline-offset-2 hover:text-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500";

/** Three more photos of the country, with the photographers credited below. */
export function CountryGallery({ country }: { country: Country }) {
  const credited: CountryImage[] = [country.hero, ...country.gallery];

  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {country.gallery.map((photo) => (
          <li key={photo.src}>
            <figure className="card overflow-hidden">
              <div className="relative aspect-[4/3] bg-navy-100">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="px-6 py-4 font-display text-xl font-semibold text-navy-800">
                {photo.caption}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="mt-6 text-sm text-slate-600">
        <p id="photo-credits">Фото з Unsplash:</p>
        <ul
          aria-labelledby="photo-credits"
          className="flex flex-wrap gap-x-5"
        >
          {credited.map((photo) => (
            <li key={photo.src}>
              <a
                className={creditLink}
                href={photo.credit.sourceUrl}
                rel="noopener nofollow"
              >
                {photo.caption} — {photo.credit.author}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

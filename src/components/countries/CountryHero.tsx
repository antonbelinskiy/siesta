import Image from "next/image";
import { ViewTransition } from "react";
import type { Country } from "@/content/countries";

/** Full-width photo header of a country page. */
export function CountryHero({ country }: { country: Country }) {
  return (
    // Pairs with the photo on the country card, see CountryCard.tsx. The
    // whole header grows out of the card, title and shading included: with
    // only the photo named, the title and shading would pop in on top of it
    // once the photo had landed.
    <ViewTransition
      name={`country-photo-${country.slug}`}
      share="photo-morph"
      default="none"
    >
      <section className="relative isolate overflow-hidden bg-navy-900 text-cream-50">
        <Image
          src={country.hero.src}
          alt={country.hero.alt}
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover"
        />
        {/* Darkens the photo where the text sits so it stays readable. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-t from-navy-950/95 via-navy-950/65 to-navy-950/30"
        />
        <div className="mx-auto flex min-h-[26rem] max-w-6xl flex-col justify-end px-5 pb-12 pt-32 sm:min-h-[32rem] sm:px-8 sm:pb-16">
          <p className="eyebrow text-gold-300">Напрямки</p>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] text-gold-200 sm:text-7xl">
            Тури {country.nameTo}
          </h1>
          <p className="mt-5 max-w-2xl text-xl text-cream-50">
            {country.hook}
          </p>
        </div>
      </section>
    </ViewTransition>
  );
}

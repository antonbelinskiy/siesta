import Image from "next/image";
import { ViewTransition } from "react";
import Link from "next/link";
import type { Country } from "@/content/countries";

type Props = {
  country: Country;
  /** Load the photo right away. Set it for cards visible without scrolling. */
  eager?: boolean;
  /** Heading level of the country name: h2 on the list page, h3 under a
      section heading. */
  as?: "h2" | "h3";
};

/** Photo card for the destinations grid. The whole card is one link. */
export function CountryCard({
  country,
  eager = false,
  as: Heading = "h2",
}: Props) {
  return (
    <article className="card card-link group relative flex h-full flex-col overflow-hidden focus-within:ring-2 focus-within:ring-navy-500">
      {/* Same name as the photo on the country page: on navigation the
          picture grows from the card into the page header. The name sits on
          the frame, not on the image: a named element is animated without
          its ancestors' clipping, so the image itself, enlarged on hover,
          would jump out of the card. The frame rounds its own top corners
          for the same reason. */}
      <ViewTransition
        name={`country-photo-${country.slug}`}
        share="photo-morph"
        default="none"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-card bg-navy-100">
          <Image
            src={country.hero.src}
            alt={country.hero.alt}
            fill
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
      </ViewTransition>
      <div className="flex flex-1 flex-col p-6">
        <Heading className="font-display text-3xl font-semibold text-navy-800">
          {/* The ::after layer stretches the link over the whole card. */}
          <Link
            href={`/countries/${country.slug}`}
            className="outline-none after:absolute after:inset-0"
          >
            {country.name}
          </Link>
        </Heading>
        <p className="mt-2 text-slate-600">{country.hook}</p>
      </div>
    </article>
  );
}

import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { getCountry } from "@/content/countries";

// Destination photos for the collage; purely decorative.
const collage = ["egypt", "maldives", "turkey"].map((slug) => {
  const country = getCountry(slug);
  if (!country) throw new Error(`Unknown country: ${slug}`);
  return country.hero.src;
});

/** Home page band that leads to the live hot-tour showcase on /tours. */
export function HotToursTeaser() {
  return (
    <section
      aria-labelledby="hot-title"
      className="mx-auto max-w-6xl px-3 py-20 sm:px-8"
    >
      <Reveal className="group relative isolate overflow-hidden rounded-panel bg-navy-900 text-cream-50 shadow-panel">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(90%_120%_at_0%_100%,var(--color-navy-700)_0%,var(--color-navy-800)_40%,var(--color-navy-900)_100%)]"
        />
        <div
          aria-hidden
          className="absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-gold-500/15 blur-3xl"
        />

        <div className="grid items-center gap-10 p-7 sm:p-12 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div>
            <p className="eyebrow text-gold-300">Гарячі тури</p>
            <h2
              id="hot-title"
              className="mt-4 font-display text-4xl font-semibold leading-[1.05] text-gold-200 sm:text-5xl"
            >
              Відпочинок, на який ще можна встигнути
            </h2>
            <p className="mt-5 max-w-md text-lg text-navy-200">
              Тури з вильотом найближчими днями за найкращими цінами зараз,
              а ще екскурсійні тури з готовою програмою.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/tours" className="btn btn-primary">
                Дивитися гарячі тури
              </Link>
              <a href="#search" className="btn btn-ghost">
                Знайти свій тур
              </a>
            </div>
          </div>

          {/* One tall photo and two stacked. */}
          <div
            aria-hidden
            className="grid h-72 grid-cols-[1.3fr_1fr] grid-rows-2 gap-3 sm:h-96"
          >
            {collage.map((src, index) => (
              <div
                key={src}
                className={`relative overflow-hidden rounded-card ring-1 ring-white/10 ${
                  index === 0 ? "row-span-2" : ""
                }`}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 300px, 50vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

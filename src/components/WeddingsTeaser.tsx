import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { weddingCover, weddingServices } from "@/content/weddings";

/** Home page section that leads to /weddings. */
export function WeddingsTeaser() {
  return (
    <section aria-labelledby="weddings-title">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <Reveal className="lg:order-2">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-panel bg-navy-100 shadow-panel lg:max-w-none">
            <Image
              src={weddingCover.src}
              alt={weddingCover.alt}
              fill
              sizes="(min-width: 1024px) 420px, (min-width: 448px) 448px, 100vw"
              className="object-cover"
            />
          </div>
        </Reveal>
        <Reveal>
          <p className="eyebrow text-gold-700">Весільні подорожі</p>
          <h2
            id="weddings-title"
            className="mt-3 font-display text-4xl font-semibold text-navy-800"
          >
            Медовий місяць і церемонія мрії
          </h2>
          <p className="mt-3 max-w-xl text-slate-600">
            Організуємо весільну подорож у будь-яку країну світу. Ви
            святкуєте — ми дбаємо про все інше.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {weddingServices.map((service) => (
              <li
                key={service.title}
                className="flex items-center gap-3 text-navy-800"
              >
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full bg-gold-500"
                />
                {service.title}
              </li>
            ))}
          </ul>
          <Link href="/weddings" className="btn btn-secondary mt-8">
            Детальніше
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

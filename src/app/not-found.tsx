import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Сторінку не знайдено",
};

export default function NotFound() {
  return (
    <PageTransition>
      <PageHero
        eyebrow="Помилка 404"
        title="Сторінку не знайдено"
        lead="Можливо, адресу змінено або сторінку видалено."
      />
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap gap-4">
          <Link
            href="/"
            className="btn btn-secondary"
          >
            На головну
          </Link>
          <Link
            href="/contacts"
            className="btn btn-outline"
          >
            Контакти
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

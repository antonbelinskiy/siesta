"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Review = {
  author: string;
  date: string;
  source: string;
  text: string;
};

/**
 * Reviews as a swipeable row of cards. Built on CSS scroll snap, so it
 * swipes on phones and scrolls without the script; the arrows and dots
 * only move the row.
 */
export function ReviewsSlider({ reviews }: { reviews: Review[] }) {
  const track = useRef<HTMLUListElement | null>(null);
  const [active, setActive] = useState(0);

  const slides = () =>
    Array.from(track.current?.children ?? []) as HTMLElement[];

  const update = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const items = Array.from(element.children) as HTMLElement[];
    const atEnd =
      element.scrollLeft + element.clientWidth >= element.scrollWidth - 4;
    if (atEnd) {
      setActive(items.length - 1);
      return;
    }
    const start = element.getBoundingClientRect().left;
    let nearest = 0;
    let best = Infinity;
    items.forEach((item, index) => {
      const distance = Math.abs(item.getBoundingClientRect().left - start);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    setActive(nearest);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [update]);

  const goTo = (index: number) => {
    const element = track.current;
    const target = slides()[index];
    if (!element || !target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({
      left:
        target.getBoundingClientRect().left -
        element.getBoundingClientRect().left +
        element.scrollLeft,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const last = reviews.length - 1;

  return (
    <div
      role="region"
      aria-roledescription="карусель"
      aria-label="Відгуки туристів"
    >
      <ul
        ref={track}
        className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pt-2 pb-6 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((review, index) => (
          <li
            key={review.author + review.date}
            role="group"
            aria-roledescription="відгук"
            aria-label={`${index + 1} з ${reviews.length}`}
            className="w-[88%] shrink-0 snap-start sm:w-[80%]"
          >
            <figure className="card flex h-full flex-col border-t-4 border-gold-500 p-7 sm:p-10">
              <span
                aria-hidden="true"
                className="font-display text-6xl leading-none text-gold-500"
              >
                “
              </span>
              <blockquote className="mt-2 flex-1 font-display text-xl leading-snug text-navy-800 sm:text-2xl">
                <p>{review.text}</p>
              </blockquote>
              <figcaption className="mt-6 border-t border-navy-900/10 pt-5 text-slate-600">
                <span className="block font-bold text-navy-800">
                  {review.author}
                </span>
                {review.date}
                {" · "}
                {review.source}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => goTo(Math.max(active - 1, 0))}
          disabled={active === 0}
          aria-label="Попередній відгук"
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-navy-800/30 text-navy-800 transition-colors hover:border-navy-800 hover:bg-navy-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500 disabled:pointer-events-none disabled:opacity-35"
        >
          <Arrow direction="left" />
        </button>

        <div className="flex flex-wrap justify-center">
          {reviews.map((review, index) => (
            <button
              key={review.author + review.date}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Відгук ${index + 1}: ${review.author}`}
              aria-current={index === active ? "true" : undefined}
              className="group flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-navy-500"
            >
              <span
                className={`block h-2.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                  index === active
                    ? "w-7 bg-gold-500"
                    : "w-2.5 bg-navy-800/20 group-hover:bg-navy-800/45"
                }`}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(Math.min(active + 1, last))}
          disabled={active === last}
          aria-label="Наступний відгук"
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-navy-800/30 text-navy-800 transition-colors hover:border-navy-800 hover:bg-navy-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500 disabled:pointer-events-none disabled:opacity-35"
        >
          <Arrow direction="right" />
        </button>
      </div>
    </div>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "left" ? (
        <path d="M15 18l-6-6 6-6" />
      ) : (
        <path d="M9 6l6 6-6 6" />
      )}
    </svg>
  );
}

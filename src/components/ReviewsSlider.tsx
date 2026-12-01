"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Review = {
  author: string;
  date: string;
  source: string;
  text: string;
};

/**
 * Reviews as a swipeable row of whole cards: one per view on phones, two
 * from tablets up. Built on CSS scroll snap, so it swipes on phones and
 * scrolls without the script; the arrows and dots only move the row.
 *
 * The track bleeds into the section padding so card shadows are not cut,
 * and the gap equals that padding, so the next card starts exactly at the
 * visible edge instead of peeking in as a cut-off sliver.
 */
export function ReviewsSlider({ reviews }: { reviews: Review[] }) {
  const track = useRef<HTMLUListElement | null>(null);
  const [active, setActive] = useState(0);
  const [perView, setPerView] = useState(1);

  // Snap positions: with two cards per view the last card is reached one
  // step earlier.
  const positions = Math.max(reviews.length - perView + 1, 1);
  const last = positions - 1;

  const update = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const items = Array.from(element.children) as HTMLElement[];
    if (items.length === 0) return;

    const step =
      items.length > 1
        ? items[1].offsetLeft - items[0].offsetLeft
        : items[0].offsetWidth;
    const padding = parseFloat(getComputedStyle(element).paddingLeft) || 0;
    const gap = step - items[0].offsetWidth;
    const content = element.clientWidth - padding * 2;
    const visible = Math.max(1, Math.round((content + gap) / step) || 1);
    setPerView(visible);

    const maxIndex = Math.max(items.length - visible, 0);
    const atEnd =
      element.scrollLeft + element.clientWidth >= element.scrollWidth - 4;
    const index = atEnd
      ? maxIndex
      : Math.min(Math.round(element.scrollLeft / step), maxIndex);
    setActive(index);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let frame = requestAnimationFrame(update);
    const onChange = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    element.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, [update]);

  const goTo = (index: number) => {
    const element = track.current;
    const items = element
      ? (Array.from(element.children) as HTMLElement[])
      : [];
    const target = items[index];
    if (!element || !target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({
      left: target.offsetLeft - items[0].offsetLeft,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <div
      role="region"
      aria-roledescription="карусель"
      aria-label="Відгуки туристів"
    >
      <ul
        ref={track}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-3 pb-10 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:gap-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((review, index) => (
          <li
            key={review.author + review.date}
            role="group"
            aria-roledescription="відгук"
            aria-label={`${index + 1} з ${reviews.length}`}
            className="w-full shrink-0 snap-start md:w-[calc((100%-2rem)/2)]"
          >
            <figure className="card flex h-full flex-col overflow-hidden border-t-4 border-gold-500 p-7 sm:p-9">
              <span
                aria-hidden="true"
                className="font-display text-6xl leading-none text-gold-500"
              >
                “
              </span>
              <blockquote className="mt-1 flex-1 font-display text-xl leading-snug text-navy-800 sm:text-2xl">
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

      <div className="-mt-2 flex items-center justify-between gap-2">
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
          {Array.from({ length: positions }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Відгук ${index + 1}: ${reviews[index].author}`}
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
          disabled={active >= last}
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

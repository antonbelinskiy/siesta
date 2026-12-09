"use client";

import { useRef, useState, type ReactNode } from "react";

export type HeroSlide = {
  /** Short name for the dot button and screen readers. */
  label: string;
  /** Full-bleed backdrop: photo, gradients. Decorative. */
  background: ReactNode;
  content: ReactNode;
};

/**
 * The navy band at the top of the home page, as a set of slides that fade
 * into one another. Slides change by themselves: the gold line in the active
 * dot fills up, and when it is full the next slide comes in (motion.css,
 * `.hero-progress`). Hovering or focusing the band pauses it; using the
 * arrows, dots or a swipe stops it for good. Under reduced motion the line
 * does not run, so slides only change by hand.
 *
 * All slides share one grid cell, so the band is as tall as the tallest
 * slide and does not jump when they change.
 */
export function HeroSlider({
  heading,
  slides,
}: {
  /** The page's `<h1>`: stays above the slides, so it is seen whichever slide is on. */
  heading?: ReactNode;
  slides: HeroSlide[];
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const touchStart = useRef<number | null>(null);
  const count = slides.length;

  const show = (index: number) => {
    setStopped(true);
    setActive((index + count) % count);
  };

  return (
    <section
      aria-roledescription="карусель"
      aria-label="Головні пропозиції"
      className="relative isolate overflow-hidden bg-navy-900 text-cream-50"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStart.current === null) return;
        const distance = event.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(distance) > 50) show(active + (distance < 0 ? 1 : -1));
      }}
    >
      {slides.map((slide, index) => (
        <div
          key={slide.label}
          aria-hidden
          data-active={index === active}
          className="hero-bg absolute inset-0 -z-10"
        >
          {slide.background}
        </div>
      ))}

      <div className="mx-auto max-w-6xl px-5 pb-44 pt-16 sm:px-8 sm:pt-24 lg:pb-52">
        {heading && <div className="mb-8 sm:mb-10">{heading}</div>}
        <div className="grid">
          {slides.map((slide, index) => (
            <div
              key={slide.label}
              role="group"
              aria-roledescription="слайд"
              aria-label={`${index + 1} з ${count}: ${slide.label}`}
              data-active={index === active}
              inert={index !== active}
              className="hero-slide [grid-area:1/1]"
            >
              {slide.content}
            </div>
          ))}
        </div>

        {count > 1 && (
          <div className="-mx-3 mt-8 flex items-center gap-1">
            <ArrowButton
              direction="left"
              onClick={() => show(active - 1)}
            />
            {slides.map((slide, index) => (
              <button
                key={slide.label}
                type="button"
                onClick={() => show(index)}
                aria-label={`Слайд ${index + 1}: ${slide.label}`}
                aria-current={index === active ? "true" : undefined}
                className="group flex h-11 min-w-11 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-gold-300"
              >
                <span
                  className={`relative block h-1 overflow-hidden rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    index === active
                      ? "w-12 bg-gold-200/25"
                      : "w-6 bg-gold-200/30 group-hover:bg-gold-200/60"
                  }`}
                >
                  {index === active && (
                    <span
                      // A new key restarts the fill for every slide.
                      key={active}
                      data-running={!stopped}
                      data-paused={paused}
                      onAnimationEnd={() => setActive((active + 1) % count)}
                      className="hero-progress absolute inset-0 rounded-full bg-gold-500"
                    />
                  )}
                </span>
              </button>
            ))}
            <ArrowButton
              direction="right"
              onClick={() => show(active + 1)}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function ArrowButton({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "left" ? "Попередній слайд" : "Наступний слайд"}
      className="flex size-11 shrink-0 items-center justify-center rounded-full text-gold-200 transition-colors hover:bg-gold-200/10 focus-visible:outline-2 focus-visible:outline-gold-300"
    >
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
    </button>
  );
}

"use client";

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";

type Props = {
  children: ReactNode;
  as?: "div" | "li" | "section";
  /** Milliseconds; staggers cards in one row. */
  delay?: number;
  className?: string;
  style?: CSSProperties;
};

// One observer for the whole page.
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        element.dataset.reveal = "shown";
        observer?.unobserve(element);
      }
    },
    // Start a little before the block reaches the bottom edge.
    { rootMargin: "0px 0px -8% 0px" },
  );
  return observer;
}

/**
 * Fades its content up once it scrolls into view (see [data-reveal] in
 * motion.css). The server renders it visible, so without the script, or
 * for crawlers, nothing is hidden. Only blocks that start below the first
 * screen are hidden; whatever is on screen when the page appears stays put,
 * since the page transition already animates it.
 */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  className,
  style,
}: Props) {
  const node = useRef<HTMLElement | null>(null);
  const setNode = useCallback((element: HTMLElement | null) => {
    node.current = element;
  }, []);

  useLayoutEffect(() => {
    const element = node.current;
    if (!element || element.dataset.reveal === "shown") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Position in the document, not in the viewport: on a page change this
    // runs before the window has scrolled back to the top.
    const top = element.getBoundingClientRect().top + window.scrollY;
    if (top < window.innerHeight) return;

    element.dataset.reveal = "hidden";
    const io = getObserver();
    io.observe(element);
    return () => io.unobserve(element);
  }, []);

  return (
    <Tag
      ref={setNode}
      className={className}
      style={
        delay ? ({ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties) : style
      }
    >
      {children}
    </Tag>
  );
}

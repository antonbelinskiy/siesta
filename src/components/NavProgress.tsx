"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { NAV_START_EVENT } from "./navProgressEvent";
import { SunLoader } from "./SunLoader";

// Never stay on screen longer than this, even if something goes wrong.
const GIVE_UP_MS = 15000;

/**
 * Shows at once that a click on a link worked, while the next page loads:
 * - a gold line at the top runs forward straight away and slows down;
 * - the current page fades under a light veil, and if the wait gets long,
 *   the sun loader appears in the middle;
 * - when the new page is there, the line runs to the end and fades out.
 * Styles: .nav-progress and .nav-veil in motion.css.
 *
 * Driven straight on the DOM, not through React state: it has to show before
 * React gets round to the navigation. The line moves by a CSS animation, so
 * it keeps going even while the phone is busy building the new page.
 */
export function NavProgress() {
  const pathname = usePathname();
  const lineRef = useRef<HTMLDivElement>(null);
  const finishRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const line = lineRef.current;
    const bar = line?.firstElementChild as HTMLElement | null;
    if (!line || !bar) return;
    const root = document.documentElement;
    let active = false;
    let timers: number[] = [];

    const clear = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    };

    const finish = () => {
      if (!active) return;
      active = false;
      clear();
      delete root.dataset.navigating;
      // Freeze the line where the animation got to, then let it run to the end.
      const reached = parseFloat(getComputedStyle(bar).scale) || 0;
      line.style.setProperty("--nav-progress", String(reached));
      line.dataset.state = "done";
      void line.offsetWidth;
      line.style.setProperty("--nav-progress", "1");
      timers.push(
        window.setTimeout(() => {
          delete line.dataset.state;
          line.style.setProperty("--nav-progress", "0");
        }, 700),
      );
    };

    const start = (event: Event) => {
      const target = new URL((event as CustomEvent<string>).detail, location.href);
      // Same page with another #anchor or filter: nothing to wait for.
      if (target.pathname === location.pathname) return;
      clear();
      active = true;
      // Restart the line from the left even if it was still on screen.
      delete line.dataset.state;
      void line.offsetWidth;
      line.dataset.state = "loading";
      root.dataset.navigating = "true";
      timers.push(window.setTimeout(finish, GIVE_UP_MS));
    };

    finishRef.current = finish;
    window.addEventListener(NAV_START_EVENT, start);
    return () => {
      window.removeEventListener(NAV_START_EVENT, start);
      clear();
      delete root.dataset.navigating;
      finishRef.current = null;
    };
  }, []);

  // A new address means the new page is on screen. A layout effect runs in
  // the same step that puts the new page in, so the veil is already gone
  // when the page transition takes its picture of the new page.
  useLayoutEffect(() => {
    finishRef.current?.();
  }, [pathname]);

  return (
    <>
      <div aria-hidden className="nav-veil">
        <SunLoader label="Завантажуємо сторінку…" />
      </div>
      <div ref={lineRef} aria-hidden className="nav-progress">
        <div className="nav-progress-bar" />
      </div>
    </>
  );
}

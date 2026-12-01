"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAV_START_EVENT } from "./navProgressEvent";

// The line creeps towards this point while the page loads, and only runs to
// the end once the new page is there.
const CREEP_TO = 0.9;
// Never stay on screen longer than this, even if something goes wrong.
const GIVE_UP_MS = 15000;

type Controller = { finish: () => void };

/**
 * Thin gold line at the very top of the screen. It appears the moment a link
 * is clicked, so visitors see that the click worked, creeps forward while the
 * next page loads, and runs to the end when the page arrives. Styles:
 * .nav-progress in motion.css.
 *
 * Driven straight on the DOM, not through React state: it has to react
 * before React gets round to the navigation.
 */
export function NavProgress() {
  const pathname = usePathname();
  const lineRef = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);

  useEffect(() => {
    const line = lineRef.current;
    if (!line) return;
    const root = document.documentElement;
    let value = 0;
    let active = false;
    let creep: number | undefined;
    let timers: number[] = [];

    const set = (next: number) => {
      value = next;
      line.style.setProperty("--nav-progress", String(next));
    };

    const clear = () => {
      window.clearInterval(creep);
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    };

    const finish = () => {
      if (!active) return;
      active = false;
      clear();
      delete root.dataset.navigating;
      set(1);
      line.dataset.state = "done";
      timers.push(
        window.setTimeout(() => {
          delete line.dataset.state;
          set(0);
        }, 600),
      );
    };

    const start = (event: Event) => {
      const target = new URL((event as CustomEvent<string>).detail, location.href);
      // Same page with another #anchor or filter: nothing to wait for.
      if (target.pathname === location.pathname) return;
      clear();
      active = true;
      root.dataset.navigating = "true";
      delete line.dataset.state;
      set(0);
      // Next frame, so the line grows from the left instead of jumping.
      requestAnimationFrame(() => {
        if (!active) return;
        line.dataset.state = "loading";
        set(0.15);
      });
      creep = window.setInterval(() => set(value + (CREEP_TO - value) * 0.12), 300);
      timers.push(window.setTimeout(finish, GIVE_UP_MS));
    };

    controller.current = { finish };
    window.addEventListener(NAV_START_EVENT, start);
    return () => {
      window.removeEventListener(NAV_START_EVENT, start);
      clear();
      delete root.dataset.navigating;
      controller.current = null;
    };
  }, []);

  // A new address means the new page is on screen.
  useEffect(() => {
    controller.current?.finish();
  }, [pathname]);

  return (
    <div ref={lineRef} aria-hidden className="nav-progress">
      <div className="nav-progress-bar" />
    </div>
  );
}

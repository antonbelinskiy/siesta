import type { CSSProperties } from "react";
import {
  LOGO_RAYS,
  LOGO_SUN,
  LOGO_VIEWBOX,
  LOGO_WAVE,
  LOGO_WORDMARK,
} from "./logoParts";

// Runs while the HTML is still being parsed, before anything is painted, so
// a repeat visit never sees the splash flash. It is a plain string: React
// does not run it again after hydration.
//
// - Once per browser tab: page changes and reloads in the same tab skip it.
// - Leaves when the page is ready (HTML parsed, fonts loaded), but not before
//   the logo has drawn itself (MIN_MS), and never later than MAX_MS.
const SCRIPT = `(function () {
  var MIN_MS = 1000, MAX_MS = 2500, KEY = "siesta-splash";
  var splash = document.getElementById("splash");
  if (!splash) return;
  try {
    if (sessionStorage.getItem(KEY)) { splash.setAttribute("data-state", "off"); return; }
    sessionStorage.setItem(KEY, "1");
  } catch (error) {}
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var start = Date.now();
  var ready = new Promise(function (resolve) {
    if (document.readyState !== "loading") resolve();
    else document.addEventListener("DOMContentLoaded", resolve);
  }).then(function () { return document.fonts && document.fonts.ready; });
  var late = new Promise(function (resolve) { setTimeout(resolve, MAX_MS); });
  Promise.race([ready, late]).then(function () {
    var wait = still ? 0 : Math.max(0, MIN_MS - (Date.now() - start));
    setTimeout(function () {
      splash.setAttribute("data-state", "out");
      setTimeout(function () { splash.setAttribute("data-state", "off"); }, 700);
    }, wait);
  });
})();`;

/**
 * Brand splash for the first page of a visit: the logo draws itself on
 * navy, then the screen fades away. Animations: .splash* in motion.css.
 *
 * Decorative only (aria-hidden). Without JavaScript it never shows.
 */
export function Splash() {
  return (
    <>
      <div
        id="splash"
        aria-hidden
        className="splash"
        // The script above sets data-state before React hydrates.
        suppressHydrationWarning
      >
        <svg viewBox={LOGO_VIEWBOX} fill="currentColor" className="splash-logo">
          {LOGO_RAYS.map((d, index) => (
            <path
              key={d}
              d={d}
              className="splash-ray"
              style={{ "--i": index } as CSSProperties}
            />
          ))}
          <path d={LOGO_SUN} className="splash-sun" />
          <path d={LOGO_WAVE} className="splash-wave" />
          <path d={LOGO_WORDMARK} className="splash-word" />
        </svg>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <noscript>
        <style>{"#splash{display:none}"}</style>
      </noscript>
    </>
  );
}

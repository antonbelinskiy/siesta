import { ITTOUR_SHOWCASE_ID } from "@/config/ittour";
import type { ModuleScript } from "./useIttourModule";

/**
 * Script for one of IT-Tour's `showcase_search.jsx` showcases.
 *
 * These showcases only start from `window.onload`. React adds the script
 * after the page has loaded, so that event never comes and the module stays
 * hidden. `startFn` is the global the script hooks to `onload`; it is called
 * by hand when the page has already finished loading.
 */
export function showcaseScript(query: string, startFn: string): ModuleScript {
  return {
    src: `https://www.ittour.com.ua/showcase_search.jsx?id=${ITTOUR_SHOWCASE_ID}&${query}`,
    onLoad() {
      if (document.readyState !== "complete") return;
      const start = (window as unknown as Record<string, unknown>)[startFn];
      if (typeof start === "function") start();
    },
  };
}

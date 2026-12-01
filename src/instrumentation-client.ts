import { NAV_START_EVENT } from "./components/navProgressEvent";

/**
 * Runs in the browser before the site starts. Next calls
 * `onRouterTransitionStart` the moment a link is clicked (or back/forward is
 * pressed), long before the new page arrives. We pass that on as a window
 * event so the loading line at the top (components/NavProgress.tsx) can
 * show straight away.
 */
export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent(NAV_START_EVENT, { detail: url }));
}

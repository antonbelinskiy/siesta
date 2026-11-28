"use client";

import { ITTOUR_SHOWCASE_ID, ITTOUR_SHOWCASE_TYPE } from "@/config/ittour";
import { type ModuleScript, useIttourModule } from "./useIttourModule";

// IT-Tour's showcase script writes into the element with this exact id.
const HOST_ID = "showcase_hotprice_v3_showcase_module";

// The showcase script defines this global and hooks it to `window.onload`.
const START_FN = "showcase_hotprice_v3_showcase_load_css";

/**
 * The showcase only starts from `window.onload`. React adds the script after
 * the page has loaded, so that event never comes and the module stays hidden.
 * Start it by hand in that case.
 */
function startIfPageAlreadyLoaded() {
  if (document.readyState !== "complete") return;
  const start = (window as unknown as Record<string, unknown>)[START_FN];
  if (typeof start === "function") start();
}

const SCRIPT: ModuleScript = {
  src: `https://www.ittour.com.ua/showcase_search.jsx?id=${ITTOUR_SHOWCASE_ID}&type=${ITTOUR_SHOWCASE_TYPE}&num=1`,
  onLoad: startIfPageAlreadyLoaded,
};

/** IT-Tour "вітрина турів Hot Price v3": a grid of current hot deals. */
export function HotTours() {
  const slot = useIttourModule(HOST_ID, SCRIPT);
  return <div ref={slot} className="ittour-showcase" />;
}

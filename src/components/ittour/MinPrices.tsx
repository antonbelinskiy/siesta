"use client";

import { ITTOUR_SHOWCASE_ID } from "@/config/ittour";
import { IttourSlot } from "./IttourSlot";
import type { ModuleScript } from "./useIttourModule";

// IT-Tour's widget looks these two ids up by name; they cannot be changed.
const HOST_ID = "itTourPriceWidgetWrapper";

const SCRIPT: ModuleScript = {
  id: "itTourPriceWidgetScript",
  src: `https://www.ittour.com.ua/classes/handlers/ittour_external_modules/ittour_modules/min_price_v3/min_price/js/widget.js?token=${ITTOUR_SHOWCASE_ID}`,
  // Same settings as the embed code from the cabinet, except `lang`: the
  // cabinet's code says "ru", the site is Ukrainian ("uk").
  attributes: {
    enableBuy: "false",
    priceButton: "true",
    widgetZIndex: "10",
    activeTab: "tour",
    lang: "uk",
    currency_uah: "0",
  },
};

/** IT-Tour "вітрина мінімальних цін v3": lowest prices by country. */
export function MinPrices() {
  return (
    <IttourSlot
      hostId={HOST_ID}
      script={SCRIPT}
      className="ittour-showcase"
      loadingLabel="Завантажуємо мінімальні ціни…"
    />
  );
}

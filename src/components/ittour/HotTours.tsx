"use client";

import { ITTOUR_SHOWCASE_HOT_PRICE } from "@/config/ittour";
import { IttourSlot } from "./IttourSlot";
import { showcaseScript } from "./showcaseScript";

// IT-Tour's script writes into the element with this exact id.
const HOST_ID = "showcase_hotprice_v3_showcase_module";

const SCRIPT = showcaseScript(
  `type=${ITTOUR_SHOWCASE_HOT_PRICE}&num=1`,
  "showcase_hotprice_v3_showcase_load_css",
);

/** IT-Tour "вітрина турів Hot Price v3": a grid of current hot deals. */
export function HotTours() {
  return (
    <IttourSlot
      hostId={HOST_ID}
      script={SCRIPT}
      className="ittour-showcase"
      loadingLabel="Завантажуємо гарячі тури…"
    />
  );
}

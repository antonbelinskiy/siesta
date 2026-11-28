"use client";

import { ITTOUR_SEARCH_ID } from "@/config/ittour";
import { type ModuleScript, useIttourModule } from "./useIttourModule";

// IT-Tour's loader looks these two ids up by name; they cannot be changed.
const HOST_ID = "itTourWidgetWrapper";

const SCRIPT: ModuleScript = {
  id: "itTourWidgetScriptJsx",
  // The loader cuts the agency id out of this exact "id=…&ver=3" shape.
  src: `https://www.ittour.com.ua/tour_search.jsx?id=${ITTOUR_SEARCH_ID}&ver=3`,
  attributes: {
    tourTab: "1",
    euroTab: "1",
    guidedTab: "1",
    ticketsTab: "1",
  },
};

/** IT-Tour "адаптивний модуль пошуку v3": tour search and booking. */
export function TourSearch() {
  const slot = useIttourModule(HOST_ID, SCRIPT);
  return <div ref={slot} className="ittour-search" />;
}

// IT-Tour module IDs from the agency cabinet (ittour.com.ua → Модулі).
// They are public embed IDs, not secrets. IT-Tour only serves the modules to
// the domain saved in the cabinet, plus localhost.
export const ITTOUR_SEARCH_ID = "527904D1110G9256667498O2";

// One id serves all three showcases below.
export const ITTOUR_SHOWCASE_ID = "880517D65G3591410N805520";

// `type` values of showcase_search.jsx.
export const ITTOUR_SHOWCASE_HOT_PRICE = "110"; // "Hot Price v3"
export const ITTOUR_SHOWCASE_EXCURSIONS = "108"; // "Екскурсійні тури v2"

// The "Мін. ціни v3" showcase is wired up (components/ittour/MinPrices.tsx)
// but IT-Tour's API answers "Service is not activated" (error 105) for this
// agency, so the module renders empty. Its tab stays hidden until the service
// is activated on IT-Tour's side; then set this to true.
export const ITTOUR_MIN_PRICES_ACTIVE = false;

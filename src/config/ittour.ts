// IT-Tour module IDs from the agency cabinet (ittour.com.ua → Модулі).
// They are public embed IDs, not secrets. IT-Tour only serves the modules to
// the domain saved in the cabinet, plus localhost.
export const ITTOUR_SEARCH_ID = "527904D1110G9256667498O2";

// One id serves all three showcases below.
export const ITTOUR_SHOWCASE_ID = "880517D65G3591410N805520";

// `type` values of showcase_search.jsx.
export const ITTOUR_SHOWCASE_HOT_PRICE = "110"; // "Hot Price v3"
export const ITTOUR_SHOWCASE_EXCURSIONS = "108"; // "Екскурсійні тури v2"

// "Мін. ціни v3" (components/ittour/MinPrices.tsx) has its own token.
export const ITTOUR_MIN_PRICES_TOKEN = "611545D6743G28575N19577";

// IT-Tour's API answers "Service is not activated" (403, error 105) for this
// token as well as for the showcase id above, so the module renders empty.
// The "Мінімальні ціни" tab on /tours stays hidden until IT-Tour activates
// the service for the agency; then set this to true.
export const ITTOUR_MIN_PRICES_ACTIVE = false;

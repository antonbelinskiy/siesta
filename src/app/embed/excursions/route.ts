import {
  ITTOUR_SHOWCASE_EXCURSIONS,
  ITTOUR_SHOWCASE_ID,
} from "@/config/ittour";

// A bare HTML page that holds only IT-Tour's excursion-tours showcase. The
// /excursions page shows it in an <iframe> (components/ittour/ExcursionTours.tsx).
//
// Why a separate document: this showcase and the hot-tours showcase each load
// their own jQuery into the same global, `jqHT`. On one page the second to load
// replaces the first's, and the first can no longer open tour details. In its
// own document the excursion showcase cannot touch the rest of the site, and
// its page-scroll lock stays inside the frame as well.

const SCRIPT_SRC = `https://www.ittour.com.ua/showcase_search.jsx?id=${ITTOUR_SHOWCASE_ID}&type=${ITTOUR_SHOWCASE_EXCURSIONS}`;

// Messages this page sends to the page that embeds it. Keep in sync with
// ExcursionTours.tsx.
const MESSAGE_SOURCE = "siesta-excursions";

// Brand colours, copied from the theme in app/globals.css: a route handler
// cannot read the site's CSS variables.
const NAVY_800 = "#082c54";
const NAVY_900 = "#061f3d";
const GOLD_500 = "#c4953b";
const GOLD_400 = "#d2ac5c";

const html = `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Екскурсійні тури</title>
<style>
  html, body { margin: 0; background: transparent; }
  /* The /excursions page has its own heading; the module's title is set in the cabinet. */
  #showcase_hiketour_v2_showcase_module .itt_hs_name { display: none !important; }
  /* Filter bar, scrollbar thumb and details button are light blue by default. */
  #showcase_hiketour_v2_showcase_module .ittHS_HT_wrap.itt_bg_color,
  #showcase_hiketour_v2_showcase_module .nicescrollht-cursors {
    background-color: ${NAVY_800} !important;
  }
  #showcase_hiketour_v2_showcase_module a.itt_hs_detail {
    background-color: ${GOLD_500} !important;
    color: ${NAVY_900} !important;
  }
  #showcase_hiketour_v2_showcase_module a.itt_hs_detail:hover {
    background-color: ${GOLD_400} !important;
  }
</style>
</head>
<body>
<div id="showcase_hiketour_v2_showcase_module"></div>
<script src="${SCRIPT_SRC}"></script>
<script>
(function () {
  var host = document.getElementById("showcase_hiketour_v2_showcase_module");

  function tell(type, data) {
    var message = { source: "${MESSAGE_SOURCE}", type: type };
    for (var key in data) message[key] = data[key];
    window.parent.postMessage(message, window.location.origin);
  }

  // Let the embedding page size the frame to the module.
  function reportHeight() {
    tell("height", { height: Math.ceil(host.getBoundingClientRect().height) });
  }
  new ResizeObserver(reportHeight).observe(host);

  // When a tour is clicked the module locks scrolling and shows a loader, and
  // only its own success handler undoes that. In November 2026 IT-Tour's
  // server answered every tour-details request of this showcase with a broken
  // response, so the pop-up never opened. If it is not up after a few seconds,
  // undo the lock and let the embedding page tell the visitor what to do.
  var timer;
  host.addEventListener("click", function (event) {
    if (!event.target.closest || !event.target.closest(".itt_hs_item_ht a")) return;
    tell("details-requested");
    clearTimeout(timer);
    timer = setTimeout(function () {
      var popup = document.getElementById("ittHSinfo_ht");
      if (popup && getComputedStyle(popup).display !== "none") return;
      document.body.classList.remove("itt_hs_body_hidden");
      if (typeof window.yesScrollContent === "function") window.yesScrollContent();
      var loaders = document.querySelectorAll(".itt_hike_page_loader");
      for (var i = 0; i < loaders.length; i++) loaders[i].style.display = "none";
      tell("details-failed");
    }, 8000);
  });
})();
</script>
</body>
</html>`;

export function GET() {
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

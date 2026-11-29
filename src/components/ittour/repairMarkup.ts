/**
 * Repairs the HTML that IT-Tour's scripts inject, for search engines and
 * screen readers. Nothing here changes how the modules look or behave: only
 * ARIA attributes are added, and one `tabindex` value is normalised.
 *
 * What IT-Tour gets wrong, and the fix:
 * - Its buttons are `<a>` tags with no href, `href="#"` or
 *   `href="javascript:void(0)"`. Crawlers treat every `<a>` as a link and report
 *   these as links that lead nowhere (Lighthouse "Links are not crawlable").
 *   They get `role="button"`, or `role="tab"` inside the tab strip, which is
 *   what they are. The href is left alone so IT-Tour's styles keep matching.
 * - Its form fields have a visible caption or a placeholder but no
 *   programmatic label. They get an `aria-label` copied from that text.
 * - Its scroll areas use `tabindex="1"`, `"2"`…, which pulls keyboard focus
 *   out of page order. They get `tabindex="0"`.
 *
 * IT-Tour re-renders its markup whenever the user searches or filters, so the
 * repair runs again after every change inside the modules.
 */

// The module hosts, plus the pop-ups the modules append to <body>.
const ROOTS = [
  "#itTourWidgetWrapper",
  "#itTourWidgetPopup",
  "#showcase_hotprice_v3_showcase_module",
  "#ittHSinfo",
  "#itTourPriceWidgetWrapper",
  "#itTourPriceWidgetPopup",
];

const NOT_A_LINK = /^(#|javascript:)/i;

function repairAnchors(root: Element) {
  for (const anchor of root.querySelectorAll("a:not([role])")) {
    const href = anchor.getAttribute("href")?.trim() ?? "";
    if (href !== "" && !NOT_A_LINK.test(href)) continue; // a real link
    const inTabStrip = anchor.parentElement?.getAttribute("role") === "tablist";
    anchor.setAttribute("role", inTabStrip ? "tab" : "button");
  }
}

function repairFields(root: Element) {
  const fields = root.querySelectorAll<HTMLElement>(
    "input:not([type=hidden]):not([aria-label]):not([aria-labelledby]), select:not([aria-label]):not([aria-labelledby])",
  );
  for (const field of fields) {
    const hasLabel =
      field.closest("label") !== null ||
      (field.id !== "" &&
        root.querySelector(`label[for="${CSS.escape(field.id)}"]`) !== null);
    if (hasLabel) continue;
    // The search form captions its fields; the pop-up forms only use
    // placeholders.
    const caption =
      field.closest(".fd-item")?.querySelector(".fd-label")?.textContent ??
      field.getAttribute("placeholder") ??
      "";
    const label = caption.replace(/\s+/g, " ").trim();
    if (label) field.setAttribute("aria-label", label);
  }
}

function repairTabOrder(root: Element) {
  for (const el of root.querySelectorAll("[tabindex]")) {
    if (Number(el.getAttribute("tabindex")) > 0) el.setAttribute("tabindex", "0");
  }
}

function repair() {
  for (const selector of ROOTS) {
    const root = document.querySelector(selector);
    if (!root) continue;
    repairAnchors(root);
    repairFields(root);
    repairTabOrder(root);
  }
}

let watching = false;

/**
 * Starts watching the page for IT-Tour markup. Safe to call many times; one
 * observer serves every module for the life of the tab.
 */
export function watchIttourMarkup() {
  if (watching) return;
  watching = true;

  // The observer hands over all changes from one burst of DOM work in a single
  // call, so the repair runs once per burst. It is called directly, not through
  // requestAnimationFrame: that never fires in a tab opened in the background.
  //
  // `tabindex` is watched because IT-Tour's scroll plug-in sets it after the
  // nodes are added. The repair only writes values it then skips, so its own
  // changes cannot keep the observer going.
  new MutationObserver(repair).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["tabindex"],
  });
  repair();
}

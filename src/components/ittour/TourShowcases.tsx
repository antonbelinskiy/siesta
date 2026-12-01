"use client";

import { type ComponentType, type KeyboardEvent, useRef, useState } from "react";
import { ITTOUR_MIN_PRICES_ACTIVE } from "@/config/ittour";
import { HotTours } from "./HotTours";
import { MinPrices } from "./MinPrices";

type Tab = {
  id: string;
  label: string;
  Module: ComponentType;
};

const ALL_TABS: Tab[] = [
  { id: "hot", label: "Гарячі тури", Module: HotTours },
  { id: "min-prices", label: "Мінімальні ціни", Module: MinPrices },
  // Excursion tours have their own page, /excursions.
];

const TABS = ALL_TABS.filter(
  (tab) => tab.id !== "min-prices" || ITTOUR_MIN_PRICES_ACTIVE,
);

const tabId = (id: string) => `showcase-tab-${id}`;
const panelId = (id: string) => `showcase-panel-${id}`;

/**
 * The IT-Tour showcases behind tabs.
 *
 * A showcase is loaded the first time its tab is opened and then kept, so the
 * page does not pay for every third-party module up front and a tab keeps
 * its filters when the visitor comes back to it.
 */
export function TourShowcases() {
  const [active, setActive] = useState(TABS[0].id);
  const [opened, setOpened] = useState([TABS[0].id]);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const select = (id: string) => {
    setActive(id);
    setOpened((ids) => (ids.includes(id) ? ids : [...ids, id]));
  };

  // Arrow keys move between tabs, as screen-reader users expect of a tab list.
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length];
    select(next.id);
    tabRefs.current[next.id]?.focus();
  };

  // A single showcase needs no tabs.
  if (TABS.length === 1) {
    const [{ Module }] = TABS;
    return <Module />;
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Добірки турів"
        className="flex flex-wrap gap-3"
      >
        {TABS.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={tabId(tab.id)}
              aria-selected={selected}
              aria-controls={panelId(tab.id)}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`min-h-11 rounded-button border-2 px-5 font-label text-sm font-bold tracking-[0.04em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500 ${
                selected
                  ? "border-navy-800 bg-navy-800 text-cream-50"
                  : "border-navy-800/25 text-navy-800 hover:border-navy-800"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {TABS.map(({ id, Module }) => (
        <div
          key={id}
          role="tabpanel"
          id={panelId(id)}
          aria-labelledby={tabId(id)}
          hidden={id !== active}
          className="mt-8"
        >
          {opened.includes(id) ? <Module /> : null}
        </div>
      ))}
    </div>
  );
}

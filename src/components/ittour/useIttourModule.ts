"use client";

import { useLayoutEffect, useRef } from "react";
import { watchIttourMarkup } from "./repairMarkup";

export type ModuleScript = {
  id?: string;
  src: string;
  attributes?: Record<string, string>;
  onLoad?: () => void;
};

const PARKING_ID = "ittour-parking";
const hosts = new Map<string, HTMLElement>();

function parkingLot() {
  let lot = document.getElementById(PARKING_ID);
  if (!lot) {
    lot = document.createElement("div");
    lot.id = PARKING_ID;
    lot.hidden = true;
    document.body.appendChild(lot);
  }
  return lot;
}

function loadScript(script: ModuleScript) {
  const el = document.createElement("script");
  if (script.id) el.id = script.id;
  for (const [name, value] of Object.entries(script.attributes ?? {})) {
    el.setAttribute(name, value);
  }
  if (script.onLoad) el.addEventListener("load", script.onLoad);
  el.src = script.src;
  document.body.appendChild(el);
}

/**
 * Mounts an IT-Tour module into the element the returned ref is attached to.
 *
 * IT-Tour's scripts fill a div with a fixed id and keep listening on the
 * document for as long as the tab lives. If React removed that div on
 * navigation, the module would keep running against missing elements and throw
 * on every click, and coming back would load a second copy of it.
 *
 * So the div ("host") is created once per tab, outside React, and the script
 * is loaded once. While the page is shown the host sits in the slot; when the
 * page is hidden or unmounted the host is parked in a hidden container instead
 * of being destroyed, and moved back the next time the slot appears.
 */
export function useIttourModule(hostId: string, script: ModuleScript) {
  const slot = useRef<HTMLDivElement>(null);

  // Layout effect: the host must be parked before React removes the slot.
  useLayoutEffect(() => {
    const slotEl = slot.current;
    if (!slotEl) return;

    let host = hosts.get(hostId) ?? document.getElementById(hostId);
    const isNew = !host;
    if (!host) {
      host = document.createElement("div");
      host.id = hostId;
    }
    hosts.set(hostId, host);

    slotEl.appendChild(host);
    watchIttourMarkup();
    if (isNew) loadScript(script);

    return () => {
      parkingLot().appendChild(host);
    };
  }, [hostId, script]);

  return slot;
}

"use client";

import { useEffect, useState } from "react";
import { SunLoader } from "@/components/SunLoader";
import { type ModuleScript, useIttourModule } from "./useIttourModule";

type Props = {
  hostId: string;
  script: ModuleScript;
  /** Reserves the module's height so the page does not jump when it loads. */
  className: string;
  loadingLabel: string;
};

// A module that has drawn itself is at least this tall. Before that its host
// is empty or hidden by IT-Tour's own script.
const READY_HEIGHT = 60;

/** A place for one IT-Tour module, with a loader until the module appears. */
export function IttourSlot({ hostId, script, className, loadingLabel }: Props) {
  const slot = useIttourModule(hostId, script);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = slot.current?.firstElementChild;
    if (!host) return;
    // Fires once straight away, so a module reused from an earlier visit is
    // marked ready at once.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.height >= READY_HEIGHT) setReady(true);
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [slot]);

  return (
    <div className={`relative ${className}`}>
      {ready ? null : (
        <SunLoader label={loadingLabel} className="absolute inset-0" />
      )}
      <div ref={slot} />
    </div>
  );
}

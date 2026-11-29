"use client";

import { useEffect, useRef, useState } from "react";
import { SunLoader } from "@/components/SunLoader";
import { site } from "@/config/site";

// The showcase lives in its own bare page so it cannot clash with the other
// IT-Tour modules; app/embed/excursions/route.ts explains why.
const EMBED_URL = "/embed/excursions";
// Must match MESSAGE_SOURCE in that route.
const MESSAGE_SOURCE = "siesta-excursions";

const INITIAL_HEIGHT = 700;
// The module reports a height above this once it has drawn itself.
const READY_HEIGHT = 60;
const [mainPhone] = site.phones;

type EmbedMessage = {
  source?: string;
  type?: "height" | "details-requested" | "details-failed";
  height?: number;
};

/** IT-Tour "вітрина екскурсійних турів v2": bus and air excursion tours. */
export function ExcursionTours() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(INITIAL_HEIGHT);
  const [ready, setReady] = useState(false);
  const [detailsFailed, setDetailsFailed] = useState(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent<EmbedMessage>) => {
      // Only our own embedded page may drive this component.
      if (event.origin !== window.location.origin) return;
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.source !== MESSAGE_SOURCE) return;

      switch (event.data.type) {
        case "height":
          if ((event.data.height ?? 0) >= READY_HEIGHT) {
            setHeight(event.data.height as number);
            setReady(true);
          }
          break;
        case "details-requested":
          setDetailsFailed(false);
          // The tour pop-up fills the frame: bring the whole frame on screen.
          frame.current?.scrollIntoView({ block: "start" });
          break;
        case "details-failed":
          setDetailsFailed(true);
          break;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <>
      {detailsFailed ? (
        <p
          role="status"
          className="mb-5 rounded-card border border-gold-500/40 bg-gold-50 p-5 text-navy-800"
        >
          Не вдалося завантажити деталі цього туру. Зателефонуйте нам —
          розповімо про програму та вартість:{" "}
          <a
            href={mainPhone.href}
            className="font-bold underline decoration-gold-500 decoration-2 underline-offset-4"
          >
            {mainPhone.label}
          </a>
        </p>
      ) : null}
      <div className="relative">
        {ready ? null : (
          <SunLoader
            label="Завантажуємо екскурсійні тури…"
            className="absolute inset-0"
          />
        )}
        <iframe
          ref={frame}
          src={EMBED_URL}
          title="Екскурсійні тури"
          loading="lazy"
          style={{ height }}
          className="block w-full scroll-mt-24 border-0"
        />
      </div>
    </>
  );
}

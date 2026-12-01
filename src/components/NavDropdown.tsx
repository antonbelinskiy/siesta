"use client";

import Link from "next/link";
import {
  type CSSProperties,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { NavItem } from "@/config/site";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`size-4 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

type Props = {
  item: NavItem;
  active: boolean;
  pathname: string;
  /** Called after a link inside is clicked (mobile closes the whole menu). */
  onNavigate?: () => void;
  /** Row position in the mobile menu, for the staggered entrance. */
  index?: number;
};

/** Desktop: button + panel. The panel fades in and out, see .nav-panel in
    motion.css. */
export function NavDropdown({ item, active, pathname }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const openedByHover = useRef(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <li
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        openedByHover.current = true;
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        openedByHover.current = false;
        setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        data-active={active}
        onClick={() => {
          // A click right after hover-opening should keep the panel open.
          if (openedByHover.current) {
            openedByHover.current = false;
            setOpen(true);
            return;
          }
          setOpen((value) => !value);
        }}
        className={`nav-link inline-flex items-center gap-1 py-2 transition-colors hover:text-gold-300 ${focusRing} ${
          active ? "text-gold-300" : ""
        }`}
      >
        {item.label}
        <Chevron open={open} />
      </button>
      {/* pt-2 keeps the hover area continuous between button and panel */}
      <div
        id={panelId}
        data-open={open}
        // Closed, it cannot be tapped or tabbed to, see .nav-panel.
        inert={!open}
        className="nav-panel absolute left-0 top-full z-50 pt-2"
      >
        <ul className="min-w-56 rounded-card border border-gold-200/30 bg-navy-900 p-2 shadow-panel">
          {item.children?.map((child) => {
            const current = pathname === child.href;
            return (
              <li key={child.href}>
                <Link
                  href={child.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`block rounded-button px-3 py-2 transition-colors hover:bg-white/5 hover:text-gold-300 ${focusRing} ${
                    current ? "text-gold-300" : ""
                  }`}
                >
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

/** Mobile: expandable row inside the burger menu. */
export function MobileNavDropdown({
  item,
  active,
  pathname,
  onNavigate,
  index = 0,
}: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <li className="menu-item" style={{ "--i": index } as CSSProperties}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={`flex w-full items-center justify-between py-3 text-lg font-semibold ${focusRing} ${
          active ? "text-gold-300" : ""
        }`}
      >
        {item.label}
        <Chevron open={open} />
      </button>
      {/* Grows open instead of appearing at once, see .disclosure. */}
      <div id={panelId} data-open={open} inert={!open} className="disclosure">
        <div>
          <ul className="border-l border-gold-200/20 pb-2 pl-4">
            {item.children?.map((child) => (
              <li key={child.href}>
                <Link
                  href={child.href}
                  aria-current={pathname === child.href ? "page" : undefined}
                  onClick={() => {
                    // Folded again the next time the menu opens.
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className={`block py-2.5 text-base ${focusRing} ${
                    pathname === child.href ? "text-gold-300" : ""
                  }`}
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

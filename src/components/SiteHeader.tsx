"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoHorizontal } from "@/components/Logo";
import { MobileNavDropdown, NavDropdown } from "@/components/NavDropdown";
import { type NavItem, site } from "@/config/site";

const MENU_ID = "site-menu";
const [mainPhone] = site.phones;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300";

/** A section's menu item stays lit on its sub-pages, e.g. /countries/turkey. */
function isActive(href: string, pathname: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ nav }: { nav: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      // Named so page transitions animate the content under it, not the header.
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 text-cream-50 backdrop-blur">
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          onClick={close}
          className={`text-gold-200 ${focusRing}`}
        >
          <LogoHorizontal className="h-10 w-auto" />
          <span className="sr-only">
            {site.name} — {site.tagline.toLowerCase()}
          </span>
        </Link>

        <nav aria-label="Головне меню" className="hidden lg:block">
          <ul className="flex items-center gap-7 font-label text-sm font-semibold">
            {nav.map((item) => {
              const active = isActive(item.href, pathname);
              if (item.children) {
                return (
                  <NavDropdown
                    key={item.href}
                    item={item}
                    active={active}
                    pathname={pathname}
                  />
                );
              }
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`border-b-2 py-2 transition-colors hover:text-gold-300 ${focusRing} ${
                      active
                        ? "border-gold-500 text-gold-300"
                        : "border-transparent"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={mainPhone.href}
            className={`hidden rounded-button border border-gold-200/55 px-4 py-2 font-label text-sm font-bold tracking-[0.04em] text-gold-200 transition hover:border-gold-500 hover:bg-gold-500 hover:text-navy-900 sm:block ${focusRing}`}
          >
            {mainPhone.label}
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={MENU_ID}
            onClick={() => setOpen((value) => !value)}
            className={`flex size-11 items-center justify-center rounded-button border border-gold-200/30 lg:hidden ${focusRing}`}
          >
            <span className="sr-only">
              {open ? "Закрити меню" : "Відкрити меню"}
            </span>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav
        id={MENU_ID}
        aria-label="Мобільне меню"
        hidden={!open}
        className="border-t border-white/10 bg-navy-900 lg:hidden"
      >
        <ul className="mx-auto max-w-6xl px-5 py-3 sm:px-8">
          {nav.map((item) => {
            const active = isActive(item.href, pathname);
            if (item.children) {
              return (
                <MobileNavDropdown
                  key={item.href}
                  item={item}
                  active={active}
                  pathname={pathname}
                  onNavigate={close}
                />
              );
            }
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={`block py-3 text-lg font-semibold ${focusRing} ${
                    active ? "text-gold-300" : ""
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li className="mt-2 border-t border-white/10 pt-4 pb-2 sm:hidden">
            <a
              href={mainPhone.href}
              className={`block text-lg font-semibold text-gold-300 ${focusRing}`}
            >
              {mainPhone.label}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}

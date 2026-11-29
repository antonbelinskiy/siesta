import { type ReactNode, ViewTransition } from "react";

/**
 * Wraps a page's content so it animates on navigation: the old page fades
 * out, the new one fades in and rises a little. The animations themselves are
 * the `page-enter` / `page-exit` rules in globals.css.
 *
 * It has to sit in each page, not in the layout: the layout stays mounted
 * across navigations, so nothing in it ever "enters" or "exits".
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

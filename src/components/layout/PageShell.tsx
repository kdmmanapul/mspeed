import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page's content so route changes animate (see "Page transitions" in
 * globals.css). It lives in each page rather than the layout because layouts
 * persist across navigations and would never enter or exit.
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
    </ViewTransition>
  );
}

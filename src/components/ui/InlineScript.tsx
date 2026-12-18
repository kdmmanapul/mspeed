"use client";

/**
 * Runs a script while the HTML is parsed, before first paint. The type flips on
 * the client so React does not warn about (or re-run) script tags it renders.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

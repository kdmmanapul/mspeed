"use client";

import { useEffect } from "react";

/**
 * Last-resort screen for a failure in the root layout itself. It replaces the
 * whole document, so it carries its own minimal styles instead of the site's.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en-PH">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0d1e3f",
          color: "#f7f8fa",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
        }}
      >
        <title>Something went wrong | MSpeed</title>
        <main style={{ padding: "2rem", maxWidth: "34rem" }}>
          <p style={{ font: "500 0.7rem/1.2 ui-monospace, monospace", letterSpacing: "0.16em", textTransform: "uppercase", color: "#7ea6f5" }}>MSpeed</p>
          <h1 style={{ fontSize: "clamp(2rem, 7vw, 3.5rem)", lineHeight: 0.95, textTransform: "uppercase", margin: "1.5rem 0" }}>The site could not load.</h1>
          <p style={{ lineHeight: 1.55, color: "#cfd8e8" }}>Please try again. If the problem continues, call the studio on 0917 583 0942.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: "2rem", height: "3.25rem", padding: "0 1.5rem", border: 0, background: "#326bdf", color: "#fff", font: "600 0.8rem/1 inherit", letterSpacing: "0.06em", textTransform: "uppercase", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}

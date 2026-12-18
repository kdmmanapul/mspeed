"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

let active: Lenis | null = null;

/** The active Lenis instance, or null when smooth scrolling is off. */
export const getLenis = () => active;

/** Pauses or resumes page scrolling (used by overlays such as the menu). */
export function lockScroll(locked: boolean) {
  if (active) {
    if (locked) active.stop();
    else active.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Returns to the top of the page when the route changes (not on first load). */
function ScrollReset() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    active?.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}

/**
 * Smooth, inertial scrolling for the marketing pages, driven by the GSAP ticker
 * so ScrollTrigger and Lenis stay on the same frame. Skipped entirely when the
 * visitor prefers reduced motion; touch devices keep their native scroll.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.1, anchors: true, autoRaf: false });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    active = lenis;

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      active = null;
    };
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <ScrollReset />
      </Suspense>
      {children}
    </>
  );
}

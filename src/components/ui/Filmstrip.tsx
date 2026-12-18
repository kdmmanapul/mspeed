"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

interface FilmstripProps {
  children: ReactNode;
  /** Names the scrolling region for assistive technology. */
  label: string;
  className?: string;
}

/**
 * A horizontal strip that scrolls natively (touch, trackpad, keyboard) with
 * snap points, plus buttons and a progress line. No scroll hijacking.
 */
export function Filmstrip({ children, label, className }: FilmstripProps) {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const visible = el.scrollWidth > 0 ? el.clientWidth / el.scrollWidth : 1;
      const progress = max > 0 ? el.scrollLeft / max : 0;
      if (bar.current) {
        bar.current.style.width = `${Math.min(1, visible) * 100}%`;
        bar.current.style.left = `${progress * (1 - Math.min(1, visible)) * 100}%`;
      }
      const next = { start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 };
      setEdge((current) => (current.start === next.start && current.end === next.end ? current : next));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.82, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className={className}>
      <div
        ref={track}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="filmstrip flex snap-x snap-mandatory gap-[clamp(1rem,2vw,2rem)] overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2"
      >
        {children}
      </div>

      <div className="shell mt-8 flex items-center gap-6">
        <div className="relative h-px flex-1 bg-ink/15" aria-hidden="true">
          <span ref={bar} className="absolute top-0 h-px bg-ink transition-[left] duration-300 ease-out" style={{ width: "30%", left: 0 }} />
        </div>
        <div className="flex gap-2">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              onClick={() => move(direction)}
              disabled={direction === -1 ? edge.start : edge.end}
              aria-label={direction === -1 ? "Previous projects" : "More projects"}
              className="grid size-12 place-items-center border border-ink/25 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-white disabled:border-ink/10 disabled:text-ink/25 disabled:hover:bg-transparent"
            >
              <ArrowRight size={16} className={cn(direction === -1 && "rotate-180")} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

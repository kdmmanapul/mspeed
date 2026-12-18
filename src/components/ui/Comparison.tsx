"use client";

import Image from "next/image";
import { useId, useState, type CSSProperties } from "react";
import type { Picture } from "@/content/media";
import { cn } from "@/lib/cn";

interface ComparisonProps {
  /** Shown on the left of the divider. */
  before: Picture;
  /** Shown on the right of the divider. */
  after: Picture;
  beforeLabel: string;
  afterLabel: string;
  /** What the slider compares, for assistive technology. */
  label: string;
  sizes: string;
  className?: string;
}

/**
 * Two registered pictures with a draggable divider. A native range input does
 * the work, so it is keyboard and touch operable without extra code. Only use
 * it for a true pair: two pictures of the same subject from the same position.
 */
export function Comparison({ before, after, beforeLabel, afterLabel, label, sizes, className }: ComparisonProps) {
  const [split, setSplit] = useState(50);
  const id = useId();

  return (
    <div className={cn("relative select-none overflow-hidden bg-ink", className)} style={{ "--split": `${split}%` } as CSSProperties}>
      <Image src={after.src} alt={after.alt} fill sizes={sizes} placeholder="blur" className="object-cover" />
      <div className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--split))_0_0)]">
        <Image src={before.src} alt={before.alt} fill sizes={sizes} placeholder="blur" className="object-cover" />
      </div>

      <span className="eyebrow pointer-events-none absolute left-3 top-3 bg-ink/75 px-2.5 py-2 text-white sm:left-4 sm:top-4">{beforeLabel}</span>
      <span className="eyebrow pointer-events-none absolute right-3 top-3 bg-white/90 px-2.5 py-2 text-ink sm:right-4 sm:top-4">{afterLabel}</span>

      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[var(--split)] w-px -translate-x-1/2 bg-white">
        <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center bg-white text-ink shadow-[0_0_0_1px_rgb(7_15_32/0.12)]">
          <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 1 1 5l4 4M13 1l4 4-4 4" />
          </svg>
        </span>
      </div>

      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={split}
        onChange={(event) => setSplit(Number(event.target.value))}
        aria-valuetext={`${split}% ${beforeLabel}, ${100 - split}% ${afterLabel}`}
        className="comparison-range absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-100"
      />
    </div>
  );
}

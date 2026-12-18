"use client";

import Image from "next/image";
import studioBay from "@/assets/images/studio/studio-bay.jpg";
import { Hexagon } from "@/components/ui/Icons";
import { summarize, summaryLines } from "../lib/summary";
import { useStudio, useVehicle } from "../store/studio-store";

export type FallbackReason = "unsupported" | "lost" | "error";

const COPY: Record<FallbackReason, { title: string; body: string }> = {
  unsupported: {
    title: "3D preview unavailable",
    body: "This browser or device cannot run the 3D view. You can still build a specification with the controls and send it to MSpeed.",
  },
  lost: {
    title: "The 3D view stopped",
    body: "The graphics driver reset, which can happen when a device is low on memory. Your design is safe. Reload the view to continue.",
  },
  error: {
    title: "The 3D view could not load",
    body: "The vehicle model did not load. Check your connection and try again. Your design is kept, and the controls still work.",
  },
};

/** Stands in for the canvas when WebGL is missing or fails: the configurator remains usable as a spec builder. */
export function StudioFallback({ reason, onRetry }: { reason: FallbackReason; onRetry: () => void }) {
  const vehicle = useVehicle();
  const config = useStudio((state) => state.config);
  const lines = summaryLines(summarize(config, vehicle));
  const copy = COPY[reason];

  return (
    <div className="absolute inset-0 z-[6] overflow-y-auto bg-ink text-white">
      {/* A still from the studio, so the page is not an empty panel. It shows the default car, not the current design. */}
      <Image src={studioBay} alt="" fill sizes="(min-width: 64rem) 70vw, 100vw" placeholder="blur" className="object-cover object-[62%_50%] opacity-80" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-ink)_12%,rgb(7_15_32/0.72)_45%,rgb(7_15_32/0.12))]" aria-hidden="true" />
      <div className="hex-field absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative flex min-h-full flex-col justify-center gap-4 p-5 sm:gap-6 sm:p-10 lg:max-w-[40rem] lg:p-14">
        <p className="eyebrow flex items-center gap-2.5 text-sky">
          <Hexagon size={14} />
          Specification mode
        </p>
        <h2 className="display text-[clamp(1.8rem,4.2vw,3.2rem)]">{copy.title}</h2>
        <p className="max-w-[44ch] text-[0.95rem] text-frost">{copy.body}</p>

        <div className="flex items-center gap-4 border-y border-white/10 py-4">
          <span aria-hidden="true" className="size-12 shrink-0 rounded-full border border-white/20" style={{ backgroundColor: config.paint.color }} />
          <ul className="space-y-1 text-[0.88rem] text-pearl">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        {reason !== "unsupported" ? (
          <button
            type="button"
            onClick={onRetry}
            className="eyebrow self-start border border-white/30 px-4 py-3 text-white transition-colors hover:border-white hover:bg-white hover:text-ink"
          >
            Reload the 3D view
          </button>
        ) : null}
      </div>
      <p className="eyebrow absolute bottom-4 right-4 hidden text-white/50 sm:block">Example render, default design</p>
    </div>
  );
}

"use client";

import { Hexagon } from "@/components/ui/Icons";
import { useStudio, useVehicle } from "../store/studio-store";

/** Shown over the viewport until the vehicle is on the turntable. */
export function StudioLoader() {
  const progress = useStudio((state) => state.progress);
  const vehicle = useVehicle();
  return (
    <div className="absolute inset-0 z-[5] grid place-items-center bg-ink" role="status" aria-live="polite">
      <div className="hex-field absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative w-[min(22rem,78%)]">
        <div className="flex items-end justify-between">
          <p className="eyebrow flex items-center gap-2.5 text-frost">
            <Hexagon size={14} className="text-sky" />
            Preparing the bay
          </p>
          <p className="font-mono text-[2.5rem] leading-none tabular-nums text-white" aria-hidden="true">
            {String(Math.min(99, progress)).padStart(2, "0")}
          </p>
        </div>
        <div className="relative mt-4 h-px overflow-hidden bg-white/15">
          <span className="absolute inset-y-0 left-0 bg-sky transition-[width] duration-500 ease-expo" style={{ width: `${Math.max(4, progress)}%` }} />
          <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent" style={{ animation: "studio-sweep 1.6s linear infinite" }} />
        </div>
        <p className="mt-4 text-[0.8rem] text-steel">
          Loading {vehicle.name}, about {vehicle.sizeMb} MB.
        </p>
        <span className="sr-only">Loading the 3D studio</span>
      </div>
    </div>
  );
}

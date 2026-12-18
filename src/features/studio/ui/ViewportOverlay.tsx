"use client";

import type { ReactNode } from "react";
import { Plus } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { PREVIEW_DISCLAIMER } from "../lib/device";
import { useStudio, useVehicle, type CameraNudge } from "../store/studio-store";
import { MinusIcon, RotateLeftIcon, RotateRightIcon } from "./icons";

interface OverlayProps {
  /** Whether the canvas beneath is light or dark, so the overlay stays legible. */
  tone: "dark" | "light";
  interactive: boolean;
}

function Chip({ tone, className, children }: { tone: "dark" | "light"; className?: string; children: ReactNode }) {
  return <div className={cn(tone === "dark" ? "bg-ink/70 text-white" : "bg-white/80 text-ink", className)}>{children}</div>;
}

const NUDGES: { action: CameraNudge; label: string; icon: ReactNode }[] = [
  { action: "left", label: "Rotate left", icon: <RotateLeftIcon size={15} /> },
  { action: "right", label: "Rotate right", icon: <RotateRightIcon size={15} /> },
  { action: "out", label: "Zoom out", icon: <MinusIcon size={15} /> },
  { action: "in", label: "Zoom in", icon: <Plus size={15} /> },
];

/** Everything drawn over the 3D view: mode switch, camera presets, hints and the disclaimer. */
export function ViewportOverlay({ tone, interactive }: OverlayProps) {
  const vehicle = useVehicle();
  const viewMode = useStudio((state) => state.viewMode);
  const setViewMode = useStudio((state) => state.setViewMode);
  const view = useStudio((state) => state.camera.view);
  const setView = useStudio((state) => state.setView);
  const nudgeCamera = useStudio((state) => state.nudgeCamera);
  const tab = useStudio((state) => state.tab);
  const hovered = useStudio((state) => state.hoveredPanel);
  const ppf = useStudio((state) => state.config.ppf);
  const wrap = useStudio((state) => state.config.wrap);
  const selectedDecal = useStudio((state) => state.selectedDecal);

  const dark = tone === "dark";
  const idle = dark ? "text-white/60 hover:text-white" : "text-ink/60 hover:text-ink";
  const active = dark ? "bg-white text-ink" : "bg-ink text-white";
  const hoveredPanel = hovered ? vehicle.panels.find((panel) => panel.id === hovered) : undefined;
  const filmed = ppf.enabled ? ppf.panels.length : 0;

  let hint: string | null = null;
  if (hoveredPanel && tab === "ppf") hint = `${hoveredPanel.label} · ${ppf.enabled && ppf.panels.includes(hoveredPanel.id) ? "click to remove film" : "click to add film"}`;
  else if (hoveredPanel && tab === "wrap") hint = `${hoveredPanel.label} · ${wrap.enabled && wrap.panels.includes(hoveredPanel.id) ? "click to unwrap" : "click to wrap"}`;
  else if (tab === "ppf" || tab === "wrap") hint = "Select a panel directly on the car";
  else if (tab === "graphics" && selectedDecal) hint = "Drag the decal to move it";

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <Chip tone={tone} className="pointer-events-auto flex p-0.5" >
          <div role="group" aria-label="Preview mode" className="flex">
            {(
              [
                ["final", "Final look"],
                ["coverage", "Coverage"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={cn("eyebrow h-8 px-3 transition-colors duration-300", viewMode === mode ? active : idle)}
              >
                {label}
              </button>
            ))}
          </div>
        </Chip>

        {viewMode === "coverage" ? (
          <Chip tone={tone} className="eyebrow flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2.5">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2 bg-electric" />
              Film · {filmed}
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2 bg-steel" />
              Bare · {vehicle.panels.length - filmed}
            </span>
          </Chip>
        ) : null}
      </div>

      <div>
        <div className="mb-3 flex min-h-8 justify-center" aria-live="polite">
          {hint && interactive ? (
            <Chip tone={tone} className="eyebrow px-3 py-2.5">
              {hint}
            </Chip>
          ) : null}
        </div>

        <div className="flex items-end justify-between gap-3">
          <Chip tone={tone} className="pointer-events-auto hidden p-0.5 md:block">
            <div role="group" aria-label="Camera views" className="flex">
              {vehicle.views.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={view === item.id}
                  disabled={!interactive}
                  onClick={() => setView(item.id)}
                  className={cn("eyebrow h-8 whitespace-nowrap px-3 transition-colors duration-300 disabled:opacity-40", view === item.id ? active : idle)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </Chip>

          <label className={cn("pointer-events-auto md:hidden", dark ? "bg-ink/70 text-white" : "bg-white/80 text-ink")}>
            <span className="sr-only">Camera view</span>
            <select
              value={view}
              disabled={!interactive}
              onChange={(event) => setView(event.target.value)}
              className="eyebrow h-9 cursor-pointer appearance-none bg-transparent px-3 pr-7"
              style={{
                backgroundImage:
                  "linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%)",
                backgroundPosition: "calc(100% - 14px) 55%, calc(100% - 10px) 55%",
                backgroundSize: "4px 4px, 4px 4px",
                backgroundRepeat: "no-repeat",
              }}
            >
              {vehicle.views.map((item) => (
                <option key={item.id} value={item.id} className="bg-ink text-white">
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <Chip tone={tone} className="pointer-events-auto flex p-0.5">
            {NUDGES.map((item) => (
              <button
                key={item.action}
                type="button"
                aria-label={item.label}
                title={item.label}
                disabled={!interactive}
                onClick={() => nudgeCamera(item.action)}
                className={cn("grid size-8 place-items-center transition-colors duration-300 disabled:opacity-40", idle)}
              >
                {item.icon}
              </button>
            ))}
          </Chip>
        </div>

        <p className={cn("mt-3 text-[0.68rem] leading-snug sm:text-[0.72rem]", dark ? "text-white/55" : "text-ink/60")}>{PREVIEW_DISCLAIMER}</p>
      </div>
    </div>
  );
}

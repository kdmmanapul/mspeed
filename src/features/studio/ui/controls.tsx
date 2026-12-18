"use client";

import type { CSSProperties, ReactNode } from "react";
import { Check } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import type { Hex, PanelGroup, PanelId, VehicleDefinition } from "../types";

/* ---------------------------------------------------------------- layout */

export function SectionIntro({ index, title, children }: { index: string; title: string; children?: ReactNode }) {
  return (
    <header className="border-b border-white/10 px-5 pb-6 pt-7 sm:px-7">
      <p className="eyebrow text-sky">{index}</p>
      <h2 className="display mt-3 text-[1.7rem] leading-[0.95]">{title}</h2>
      {children ? <p className="mt-3 max-w-[38ch] text-[0.9rem] leading-relaxed text-frost">{children}</p> : null}
    </header>
  );
}

export function Group({ label, action, children, className }: { label: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("border-b border-white/10 px-5 py-6 sm:px-7", className)}>
      <div className="mb-4 flex min-h-5 items-center justify-between gap-4">
        <h3 className="eyebrow text-frost">{label}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-3 px-5 py-5 text-[0.78rem] leading-relaxed text-frost sm:px-7">
      <span aria-hidden="true" className="mt-[0.45em] h-1.5 w-1.5 shrink-0 bg-lane" />
      <span>{children}</span>
    </p>
  );
}

export function TextAction({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="eyebrow text-pearl underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-sky disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/* --------------------------------------------------------------- swatches */

const LIGHT = /^#(?:[c-f][0-9a-f]){3}$/i;

interface SwatchProps {
  color: Hex;
  name: string;
  selected: boolean;
  /** Matte surfaces are drawn without the gloss highlight. */
  flat?: boolean;
  onSelect: () => void;
}

export function Swatch({ color, name, selected, flat = false, onSelect }: SwatchProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={name}
      title={name}
      onClick={onSelect}
      className={cn(
        "relative grid aspect-square w-full place-items-center rounded-full transition-transform duration-300 ease-expo",
        "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)] hover:scale-110",
        selected && "outline outline-2 outline-offset-[3px] outline-white",
      )}
      style={{
        backgroundColor: color,
        backgroundImage: flat
          ? undefined
          : "radial-gradient(circle at 32% 26%, rgb(255 255 255 / 0.5), rgb(255 255 255 / 0) 46%), radial-gradient(circle at 70% 84%, rgb(0 0 0 / 0.35), rgb(0 0 0 / 0) 60%)",
      }}
    >
      {selected ? <Check size={13} className={LIGHT.test(color) ? "text-ink" : "text-white"} strokeWidth={2.2} /> : null}
    </button>
  );
}

export function SwatchGrid({ label, children, columns = 6 }: { label: string; children: ReactNode; columns?: number }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid gap-x-3 gap-y-3.5"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------- segmented */

interface SegmentedProps<T extends string | number> {
  label: string;
  /** `null` when nothing in the group applies (a mixed selection, for instance). */
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}

export function Segmented<T extends string | number>({ label, value, options, onChange, className }: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("grid gap-px bg-white/10 p-px", className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-10 px-1 text-[0.68rem] font-semibold uppercase tracking-[0.06em] transition-colors duration-300",
              active ? "bg-pearl text-ink" : "bg-ink text-frost hover:bg-abyss hover:text-white",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- switch */

export function Switch({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-center justify-between gap-5 text-left"
    >
      <span>
        <span className="wide block text-[0.82rem] font-semibold uppercase tracking-[0.04em]">{label}</span>
        {hint ? <span className="mt-1 block text-[0.8rem] leading-snug text-frost">{hint}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-6 w-11 shrink-0 transition-colors duration-300",
          checked ? "bg-electric" : "bg-white/15 group-hover:bg-white/25",
        )}
      >
        <span
          className={cn(
            "absolute left-1 top-1 size-4 bg-white transition-transform duration-300 ease-expo",
            checked && "translate-x-5",
          )}
        />
      </span>
    </button>
  );
}

/* ----------------------------------------------------------------- slider */

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}

export function Slider({ label, value, min, max, step, onChange, format }: SliderProps) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between gap-4">
        <span className="text-[0.82rem] text-pearl">{label}</span>
        <span className="font-mono text-[0.72rem] tabular-nums text-frost">{format ? format(value) : value}</span>
      </span>
      <input
        type="range"
        className="studio-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--fill": `${fill}%` } as CSSProperties}
      />
    </label>
  );
}

/* ------------------------------------------------------------ option rows */

interface OptionRowProps {
  title: string;
  hint?: string;
  meta?: string;
  selected: boolean;
  onSelect: () => void;
}

export function OptionRow({ title, hint, meta, selected, onSelect }: OptionRowProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "group flex w-full items-start gap-4 border-t border-white/10 py-3.5 text-left transition-colors duration-300 first:border-t-0",
        selected ? "text-white" : "text-frost hover:text-white",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 grid size-4 shrink-0 place-items-center border transition-colors duration-300",
          selected ? "border-electric bg-electric" : "border-white/30 group-hover:border-white/60",
        )}
      >
        {selected ? <Check size={11} strokeWidth={2.4} /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className="wide text-[0.8rem] font-semibold uppercase tracking-[0.04em]">{title}</span>
          {meta ? <span className="font-mono text-[0.66rem] uppercase tracking-[0.1em] text-steel">{meta}</span> : null}
        </span>
        {hint ? <span className="mt-1 block text-[0.8rem] leading-snug text-frost">{hint}</span> : null}
      </span>
    </button>
  );
}

/* --------------------------------------------------------- panel checklist */

const GROUP_LABELS: Record<PanelGroup, string> = { front: "Front", side: "Sides", top: "Top", rear: "Rear" };
const GROUP_ORDER: PanelGroup[] = ["front", "side", "top", "rear"];

interface PanelChecklistProps {
  vehicle: VehicleDefinition;
  selected: PanelId[];
  onToggle: (panel: PanelId) => void;
  onHover?: (panel: PanelId | null) => void;
}

/** Every panel as a checkbox: the keyboard and screen-reader route to panel selection. */
export function PanelChecklist({ vehicle, selected, onToggle, onHover }: PanelChecklistProps) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-5">
      {GROUP_ORDER.map((group) => {
        const panels = vehicle.panels.filter((panel) => panel.group === group);
        if (panels.length === 0) return null;
        return (
          <fieldset key={group} className="min-w-0">
            <legend className="eyebrow mb-2 text-steel">{GROUP_LABELS[group]}</legend>
            <ul>
              {panels.map((panel) => {
                const checked = selected.includes(panel.id);
                return (
                  <li key={panel.id}>
                    <label
                      className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[0.8rem] leading-tight text-frost transition-colors hover:text-white has-[:checked]:text-white"
                      onPointerEnter={onHover ? () => onHover(panel.id) : undefined}
                      onPointerLeave={onHover ? () => onHover(null) : undefined}
                    >
                      <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => onToggle(panel.id)} />
                      <span
                        aria-hidden="true"
                        className="grid size-3.5 shrink-0 place-items-center border border-white/30 transition-colors peer-checked:border-electric peer-checked:bg-electric peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky"
                      >
                        {checked ? <Check size={10} strokeWidth={2.6} className="text-white" /> : null}
                      </span>
                      <span>{panel.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { useStudio, type StudioTab } from "../store/studio-store";
import { GraphicsSection } from "./sections/GraphicsSection";
import { PaintSection } from "./sections/PaintSection";
import { PpfSection } from "./sections/PpfSection";
import { SceneSection } from "./sections/SceneSection";
import { TintSection } from "./sections/TintSection";
import { WrapSection } from "./sections/WrapSection";

const TABS: { id: StudioTab; index: string; label: string }[] = [
  { id: "paint", index: "01", label: "Paint" },
  { id: "ppf", index: "02", label: "Film" },
  { id: "wrap", index: "03", label: "Wrap" },
  { id: "graphics", index: "04", label: "Graphics" },
  { id: "tint", index: "05", label: "Tint" },
  { id: "scene", index: "06", label: "Scene" },
];

const SECTIONS: Record<StudioTab, () => React.JSX.Element> = {
  paint: PaintSection,
  ppf: PpfSection,
  wrap: WrapSection,
  graphics: GraphicsSection,
  tint: TintSection,
  scene: SceneSection,
};

/** The configuration panel: one tab per layer, in the order the layers are applied to the car. */
export function ControlPanel({ onQuote }: { onQuote: () => void }) {
  const tab = useStudio((state) => state.tab);
  const setTab = useStudio((state) => state.setTab);
  const scroller = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const Section = SECTIONS[tab];

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [tab]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = TABS.findIndex((item) => item.id === tab);
    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (current - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    else return;
    event.preventDefault();
    setTab(TABS[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <aside aria-label="Configuration" className="relative z-10 flex min-h-0 flex-col border-t border-white/10 bg-ink lg:border-l lg:border-t-0">
      <div role="tablist" aria-label="Layers" onKeyDown={onKeyDown} className="flex shrink-0 border-b border-white/10">
        {TABS.map((item, index) => {
          const selected = item.id === tab;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`studio-tab-${item.id}`}
              aria-selected={selected}
              aria-controls="studio-tabpanel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(item.id)}
              className={cn(
                "relative flex h-[3.75rem] flex-auto flex-col items-start justify-center gap-1.5 px-2.5 text-left transition-colors duration-300 sm:px-3",
                selected ? "text-white" : "text-steel hover:text-frost",
              )}
            >
              <span className="font-mono text-[0.58rem] tracking-[0.12em]">{item.index}</span>
              <span className="text-[0.66rem] font-semibold uppercase tracking-[0.07em]">{item.label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-0 bottom-0 h-0.5 origin-left bg-electric transition-transform duration-500 ease-expo",
                  selected ? "scale-x-100" : "scale-x-0",
                )}
              />
            </button>
          );
        })}
      </div>

      <div
        ref={scroller}
        id="studio-tabpanel"
        role="tabpanel"
        aria-labelledby={`studio-tab-${tab}`}
        tabIndex={-1}
        className="studio-scroll min-h-0 flex-1 overflow-y-auto"
      >
        <Section />
      </div>

      <button
        type="button"
        onClick={onQuote}
        className="btn wide flex h-14 shrink-0 items-center justify-between bg-electric px-5 text-[0.74rem] font-semibold uppercase tracking-[0.06em] text-white [--btn-fill:#fff] hover:text-ink focus-visible:text-ink sm:px-7 lg:hidden"
      >
        <span>Request a quote</span>
        <ArrowUpRight size={15} className="btn-arrow" />
      </button>
    </aside>
  );
}

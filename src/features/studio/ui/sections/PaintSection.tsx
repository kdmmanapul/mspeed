"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { getPaintFinish, paintFamilies, paintFinishes, paintSwatches, type PaintSwatch } from "../../config/paints";
import { useStudio } from "../../store/studio-store";
import type { Hex } from "../../types";
import { Group, Note, SectionIntro, Segmented, Swatch, SwatchGrid } from "../controls";

type Family = PaintSwatch["family"] | "All";

export function PaintSection() {
  const paint = useStudio((state) => state.config.paint);
  const setPaint = useStudio((state) => state.setPaint);
  const setPaintFinish = useStudio((state) => state.setPaintFinish);
  const [family, setFamily] = useState<Family>("All");

  const visible = family === "All" ? paintSwatches : paintSwatches.filter((swatch) => swatch.family === family);
  const current = paintSwatches.find((swatch) => swatch.color === paint.color);
  const finish = getPaintFinish(paint.finish);

  return (
    <>
      <SectionIntro index="01 / Paint" title="Body colour">
        The base layer. Everything else in the studio sits on top of it and can be removed without changing it.
      </SectionIntro>

      <Group label="Colour">
        <div role="group" aria-label="Colour family" className="mb-5 flex flex-wrap gap-x-4 gap-y-2">
          {(["All", ...paintFamilies] as Family[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={family === item}
              onClick={() => setFamily(item)}
              className={cn(
                "eyebrow border-b pb-1 transition-colors duration-300",
                family === item ? "border-sky text-white" : "border-transparent text-steel hover:text-frost",
              )}
            >
              {item}
            </button>
          ))}
        </div>
        <SwatchGrid label="Paint colours">
          {visible.map((swatch) => (
            <Swatch
              key={swatch.id}
              color={swatch.color}
              name={`${swatch.name}, ${getPaintFinish(swatch.finish).label.toLowerCase()}`}
              flat={swatch.finish === "matte"}
              selected={paint.color === swatch.color}
              onSelect={() => setPaint(swatch.color, swatch.finish)}
            />
          ))}
        </SwatchGrid>
        <div className="mt-6 flex items-end justify-between gap-4">
          <p>
            <span className="wide block text-[1.05rem] font-semibold uppercase leading-tight tracking-[0.02em]">
              {current?.name ?? "Custom colour"}
            </span>
            <span className="eyebrow mt-1.5 block text-frost">
              {paint.color} · {finish.label}
            </span>
          </p>
          <label className="eyebrow flex shrink-0 cursor-pointer items-center gap-2.5 text-frost transition-colors hover:text-white">
            <span>Custom</span>
            <input
              type="color"
              value={paint.color}
              onChange={(event) => setPaint(event.target.value as Hex)}
              className="studio-color"
              aria-label="Pick a custom paint colour"
            />
          </label>
        </div>
      </Group>

      <Group label="Finish">
        <Segmented
          label="Paint finish"
          value={paint.finish}
          options={paintFinishes.map((item) => ({ value: item.id, label: item.label }))}
          onChange={setPaintFinish}
        />
        <p className="mt-3 text-[0.82rem] text-frost">{finish.hint}</p>
      </Group>

      <Note>
        Colours are a way to describe a look, not factory paint codes. A screen cannot match real paint: MSpeed confirms what is achievable on
        your car.
      </Note>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Close, Plus } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import {
  MAX_DECALS,
  MAX_UPLOAD_BYTES,
  UPLOAD_TYPES,
  decalPresets,
  graphicColours,
  stripePresets,
  type DecalPreset,
} from "../../config/graphics";
import { displayFontFamily } from "../../lib/device";
import { useStudio, useVehicle } from "../../store/studio-store";
import type { DecalZone } from "../../types";
import { Group, Note, SectionIntro, Segmented, Slider, Swatch, SwatchGrid } from "../controls";
import { UploadIcon } from "../icons";

const ZONES: DecalZone[] = ["hood", "roof", "left", "right", "rear"];

function DecalThumb({ preset }: { preset: DecalPreset }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = () => {
      const height = 72;
      const width = Math.round(height * Math.min(preset.aspect, 2.6));
      canvas.width = width;
      canvas.height = height;
      // Wide artwork is scaled to fit the thumbnail's width.
      const scale = Math.min(1, width / (height * preset.aspect));
      const artW = height * preset.aspect * scale;
      const artH = height * scale;
      ctx.translate((width - artW) / 2, (height - artH) / 2);
      preset.draw(ctx, artW, artH, displayFontFamily());
    };
    draw();
    document.fonts.ready.then(draw).catch(() => undefined);
  }, [preset]);
  return <canvas ref={ref} aria-hidden="true" className="h-9 w-auto max-w-full" />;
}

const readImage = (file: File) =>
  new Promise<{ url: string; aspect: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(url);
        reject(new Error("empty"));
        return;
      }
      resolve({ url, aspect: Math.min(6, Math.max(1 / 6, image.naturalWidth / image.naturalHeight)) });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    image.src = url;
  });

export function GraphicsSection() {
  const vehicle = useVehicle();
  const stripes = useStudio((state) => state.config.stripes);
  const decals = useStudio((state) => state.config.decals);
  const selectedId = useStudio((state) => state.selectedDecal);
  const setStripes = useStudio((state) => state.setStripes);
  const addDecal = useStudio((state) => state.addDecal);
  const addUpload = useStudio((state) => state.addUpload);
  const updateDecal = useStudio((state) => state.updateDecal);
  const removeDecal = useStudio((state) => state.removeDecal);
  const selectDecal = useStudio((state) => state.selectDecal);
  const colourFilm = useStudio((state) => state.config.ppf.enabled && state.config.ppf.film === "colour" && state.config.ppf.panels.length > 0);

  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const selected = decals.find((decal) => decal.id === selectedId) ?? null;
  const full = decals.length >= MAX_DECALS;
  const zone = selected ? vehicle.decalZones[selected.zone] : null;

  const onFile = async (file: File | undefined) => {
    setUploadError(null);
    if (!file) return;
    if (!UPLOAD_TYPES.includes(file.type)) {
      setUploadError("Use a PNG, JPG, WebP or SVG image.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError("That image is over 6 MB. Try a smaller file.");
      return;
    }
    try {
      const { url, aspect } = await readImage(file);
      addUpload({ url, aspect, name: file.name.replace(/\.[^.]+$/, "").slice(0, 28) || "Your artwork" });
    } catch {
      setUploadError("That image could not be read.");
    }
  };

  return (
    <>
      <SectionIntro index="04 / Graphics" title="Stripes and decals">
        Graphics sit over paint or wrap and under clear film. Place up to {MAX_DECALS} decals and drag them on the car.
      </SectionIntro>

      <Group label="Stripes">
        <Segmented
          label="Stripe layout"
          value={stripes.preset}
          options={stripePresets.map((preset) => ({ value: preset.id, label: preset.label }))}
          onChange={(preset) => setStripes({ preset })}
        />
        <p className="mt-3 text-[0.82rem] text-frost">{stripePresets.find((preset) => preset.id === stripes.preset)?.hint}</p>
        {stripes.preset !== "none" ? (
          <div className="mt-6 space-y-6">
            <SwatchGrid label="Stripe colour" columns={7}>
              {graphicColours.map((colour) => (
                <Swatch
                  key={colour.color}
                  color={colour.color}
                  name={colour.name}
                  flat
                  selected={stripes.color === colour.color}
                  onSelect={() => setStripes({ color: colour.color })}
                />
              ))}
            </SwatchGrid>
            <Slider
              label="Width"
              value={stripes.width}
              min={0.6}
              max={1.6}
              step={0.05}
              onChange={(width) => setStripes({ width })}
              format={(value) => `${Math.round(value * 100)}%`}
            />
          </div>
        ) : null}
      </Group>

      <Group label={`Decals · ${decals.length} of ${MAX_DECALS}`}>
        {decals.length > 0 ? (
          <ul className="mb-5 border-y border-white/10">
            {decals.map((decal) => (
              <li key={decal.id} className="flex items-center border-t border-white/10 first:border-t-0">
                <button
                  type="button"
                  aria-pressed={decal.id === selectedId}
                  onClick={() => selectDecal(decal.id)}
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-3 py-3 text-left transition-colors",
                    decal.id === selectedId ? "text-white" : "text-frost hover:text-white",
                  )}
                >
                  <span aria-hidden="true" className={cn("size-1.5 shrink-0", decal.id === selectedId ? "bg-sky" : "bg-white/25")} />
                  <span className="wide truncate text-[0.8rem] font-semibold uppercase tracking-[0.04em]">{decal.label}</span>
                  <span className="eyebrow ml-auto shrink-0 text-steel">{vehicle.decalZones[decal.zone].label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeDecal(decal.id)}
                  aria-label={`Remove ${decal.label}`}
                  className="ml-2 grid size-9 shrink-0 place-items-center text-frost transition-colors hover:text-white"
                >
                  <Close size={14} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div role="group" aria-label="Add a decal" className="grid grid-cols-3 gap-px bg-white/10 p-px">
          {decalPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={full}
              onClick={() => addDecal(preset.id, selected?.zone ?? "hood")}
              className="group flex h-[5.25rem] flex-col items-center justify-center gap-2 bg-ink px-2 text-frost transition-colors hover:bg-abyss hover:text-white disabled:opacity-35"
            >
              <DecalThumb preset={preset} />
              <span className="eyebrow !text-[0.58rem]">{preset.label}</span>
            </button>
          ))}
        </div>

        <input
          ref={fileInput}
          type="file"
          accept={UPLOAD_TYPES.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void onFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={full}
          onClick={() => fileInput.current?.click()}
          className="wide mt-3 flex h-12 w-full items-center justify-between border border-dashed border-white/25 px-4 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-pearl transition-colors hover:border-sky hover:text-white disabled:opacity-35"
        >
          <span>Upload your artwork</span>
          <UploadIcon size={15} />
        </button>
        <p className="mt-3 text-[0.8rem] text-frost" role={uploadError ? "alert" : undefined}>
          {uploadError ?? (full ? `The preview holds ${MAX_DECALS} decals. Remove one to add another.` : "PNG, JPG, WebP or SVG up to 6 MB. Your image stays on this device.")}
        </p>
      </Group>

      {selected && zone ? (
        <Group label={`Adjust · ${selected.label}`}>
          <div className="space-y-6">
            <Segmented
              label="Surface"
              value={selected.zone}
              options={ZONES.map((id) => ({ value: id, label: vehicle.decalZones[id].label.replace(" side", "") }))}
              onChange={(next) => updateDecal(selected.id, { zone: next })}
            />
            <Slider
              label="Size"
              value={selected.size}
              min={0.12}
              max={1.6}
              step={0.01}
              onChange={(size) => updateDecal(selected.id, { size })}
              format={(value) => `${Math.round(value * 100)} cm`}
            />
            <Slider
              label="Across"
              value={selected.x}
              min={-zone.range.x}
              max={zone.range.x}
              step={0.005}
              onChange={(x) => updateDecal(selected.id, { x })}
              format={(value) => `${value >= 0 ? "+" : "−"}${Math.abs(Math.round(value * 100))} cm`}
            />
            <Slider
              label="Along"
              value={selected.y}
              min={-zone.range.y}
              max={zone.range.y}
              step={0.005}
              onChange={(y) => updateDecal(selected.id, { y })}
              format={(value) => `${value >= 0 ? "+" : "−"}${Math.abs(Math.round(value * 100))} cm`}
            />
            <Slider
              label="Rotation"
              value={selected.rotation}
              min={-180}
              max={180}
              step={1}
              onChange={(rotation) => updateDecal(selected.id, { rotation })}
              format={(value) => `${Math.round(value)}°`}
            />
            {selected.source !== "upload" ? (
              <SwatchGrid label="Decal colour" columns={7}>
                {graphicColours.map((colour) => (
                  <Swatch
                    key={colour.color}
                    color={colour.color}
                    name={colour.name}
                    flat
                    selected={selected.color === colour.color}
                    onSelect={() => updateDecal(selected.id, { color: colour.color })}
                  />
                ))}
              </SwatchGrid>
            ) : null}
          </div>
          <p className="mt-5 flex items-center gap-2 text-[0.8rem] text-frost">
            <Plus size={12} className="rotate-45 text-sky" />
            Drag the decal on the car to move it.
          </p>
        </Group>
      ) : null}

      <Note>
        {colourFilm
          ? "Panels under colour film hide their graphics, because the film goes on top. Switch to clear film to see them."
          : "Stripes and decals are shown as an exploration. Ask MSpeed which graphics it can produce and install."}
      </Note>
    </>
  );
}

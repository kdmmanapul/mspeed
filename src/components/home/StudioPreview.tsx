"use client";

import Image from "next/image";
import { useState } from "react";
import { studioMedia, type Picture } from "@/content/media";
import { cn } from "@/lib/cn";

interface Option {
  id: string;
  label: string;
  picture: Picture;
}

interface Group {
  id: string;
  label: string;
  note: string;
  options: Option[];
}

/** Pre-rendered frames from the studio. The same options exist, live, at /studio. */
const GROUPS: Group[] = [
  {
    id: "finish",
    label: "Finish",
    note: "One colour, five surfaces. Watch how the light changes.",
    options: [
      { id: "metallic", label: "Metallic", picture: studioMedia.finishMetallic },
      { id: "gloss", label: "Gloss", picture: studioMedia.finishGloss },
      { id: "pearl", label: "Pearl", picture: studioMedia.finishPearl },
      { id: "satin", label: "Satin", picture: studioMedia.finishSatin },
      { id: "matte", label: "Matte", picture: studioMedia.finishMatte },
    ],
  },
  {
    id: "colour",
    label: "Colour",
    note: "A small sample of the paint library.",
    options: [
      { id: "blue", label: "Royal Blue", picture: studioMedia.bay },
      { id: "white", label: "Pearl White", picture: studioMedia.paintWhite },
      { id: "silver", label: "Liquid Silver", picture: studioMedia.paintSilver },
      { id: "black", label: "Piano Black", picture: studioMedia.paintBlack },
      { id: "red", label: "Racing Red", picture: studioMedia.paintRed },
    ],
  },
  {
    id: "coverage",
    label: "Film coverage",
    note: "Blue panels carry film. Grey panels are bare.",
    options: [
      { id: "bumper", label: "Bumper set", picture: studioMedia.coverageBumper },
      { id: "front", label: "Full front", picture: studioMedia.coverageFullFront },
      { id: "track", label: "Track pack", picture: studioMedia.coverageTrack },
      { id: "body", label: "Full body", picture: studioMedia.coverageFullBody },
    ],
  },
];

const keyOf = (group: Group, option: Option) => `${group.id}:${option.id}`;
const FIRST = keyOf(GROUPS[0], GROUPS[0].options[0]);

/**
 * A taste of the configurator built from still frames: no Three.js is loaded
 * on the homepage. Frames are only requested once their option is chosen.
 */
export function StudioPreview() {
  const [groupId, setGroupId] = useState(GROUPS[0].id);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [seen, setSeen] = useState<string[]>([FIRST]);

  const group = GROUPS.find((item) => item.id === groupId) ?? GROUPS[0];
  const option = group.options.find((item) => item.id === choice[group.id]) ?? group.options[0];
  const activeKey = keyOf(group, option);

  const show = (nextGroup: Group, nextOption: Option) => {
    const key = keyOf(nextGroup, nextOption);
    setGroupId(nextGroup.id);
    setChoice((current) => ({ ...current, [nextGroup.id]: nextOption.id }));
    setSeen((current) => (current.includes(key) ? current : [...current, key]));
  };

  return (
    <div>
      <div className="ticks text-sky">
        <div className="relative aspect-[4/3] overflow-hidden bg-graphite md:aspect-[16/9]">
          {GROUPS.flatMap((item) =>
            item.options.map((entry) => {
              const key = keyOf(item, entry);
              if (!seen.includes(key)) return null;
              const current = key === activeKey;
              return (
                <Image
                  key={key}
                  src={entry.picture.src}
                  alt={current ? entry.picture.alt : ""}
                  aria-hidden={current ? undefined : true}
                  fill
                  sizes="(min-width: 120rem) 1800px, 94vw"
                  placeholder="blur"
                  className={cn(
                    "object-cover transition-[opacity,transform] duration-[900ms] ease-expo",
                    current ? "opacity-100" : "scale-[1.03] opacity-0",
                  )}
                />
              );
            }),
          )}
          <p className="eyebrow absolute bottom-3 left-3 bg-ink/75 px-2.5 py-2 text-white sm:bottom-4 sm:left-4" aria-live="polite">
            {group.label} / {option.label}
          </p>
          <p className="eyebrow absolute bottom-3 right-3 hidden bg-ink/75 px-2.5 py-2 text-frost sm:bottom-4 sm:right-4 sm:block">{option.picture.credit}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-x-10 gap-y-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start">
        <div role="group" aria-label="What to preview" className="flex flex-wrap gap-x-7 gap-y-3">
          {GROUPS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === group.id}
              onClick={() => show(item, item.options.find((entry) => entry.id === choice[item.id]) ?? item.options[0])}
              className={cn(
                "wide flex items-baseline gap-2.5 border-b pb-2 text-[0.8rem] font-semibold uppercase tracking-[0.08em] transition-colors duration-500",
                item.id === group.id ? "border-sky text-white" : "border-transparent text-frost hover:text-white",
              )}
            >
              <span className="eyebrow text-sky">0{index + 1}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div>
          <div role="group" aria-label={group.label} className="flex flex-wrap gap-2">
            {group.options.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={entry.id === option.id}
                onClick={() => show(group, entry)}
                className={cn(
                  "h-10 px-4 text-[0.82rem] font-medium transition-colors duration-300",
                  entry.id === option.id ? "bg-white text-ink" : "bg-white/[0.07] text-pearl hover:bg-white/15",
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-frost">{group.note}</p>
        </div>
      </div>
    </div>
  );
}

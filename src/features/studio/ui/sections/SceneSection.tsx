"use client";

import { environments } from "../../config/environments";
import { useStudio, useVehicle, type Quality } from "../../store/studio-store";
import { Group, Note, OptionRow, SectionIntro, Segmented } from "../controls";

const QUALITY: { value: Quality; label: string }[] = [
  { value: "high", label: "High" },
  { value: "medium", label: "Balanced" },
  { value: "low", label: "Light" },
];

export function SceneSection() {
  const vehicle = useVehicle();
  const environment = useStudio((state) => state.config.environment);
  const setEnvironment = useStudio((state) => state.setEnvironment);
  const view = useStudio((state) => state.camera.view);
  const setView = useStudio((state) => state.setView);
  const quality = useStudio((state) => state.quality);
  const setQuality = useStudio((state) => state.setQuality);

  return (
    <>
      <SectionIntro index="06 / Scene" title="Light and camera">
        A finish only shows its character under the right light. Change the room, then move around the car.
      </SectionIntro>

      <Group label="Lighting">
        {environments.map((item) => (
          <OptionRow key={item.id} title={item.label} hint={item.hint} selected={environment === item.id} onSelect={() => setEnvironment(item.id)} />
        ))}
      </Group>

      <Group label="Camera">
        <div role="group" aria-label="Camera views" className="grid grid-cols-3 gap-px bg-white/10 p-px">
          {vehicle.views.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={view === item.id}
              onClick={() => setView(item.id)}
              className={
                view === item.id
                  ? "h-10 bg-pearl text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-ink"
                  : "h-10 bg-ink text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-frost transition-colors hover:bg-abyss hover:text-white"
              }
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[0.82rem] text-frost">Drag to orbit, scroll or pinch to zoom, right-drag or two fingers to pan.</p>
      </Group>

      <Group label="Render quality">
        <Segmented label="Render quality" value={quality} options={QUALITY} onChange={setQuality} />
        <p className="mt-3 text-[0.82rem] text-frost">Set automatically for this device. Lower it if movement feels slow.</p>
      </Group>

      <Note>
        {vehicle.name} is an illustrative concept vehicle, not a production model. It is based on “{vehicle.credit.title}” by {vehicle.credit.author},
        used under {vehicle.credit.license}.
      </Note>
    </>
  );
}

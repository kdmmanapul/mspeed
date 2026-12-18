"use client";

import { tintOptions, tintZones } from "../../config/tints";
import { useStudio } from "../../store/studio-store";
import { Group, Note, SectionIntro, Segmented } from "../controls";

const options = tintOptions.map((option) => ({ value: option.level, label: option.label }));

export function TintSection() {
  const tint = useStudio((state) => state.config.tint);
  const setTint = useStudio((state) => state.setTint);
  const setAllTint = useStudio((state) => state.setAllTint);
  const uniform = tint.windshield === tint.front && tint.front === tint.rear ? tint.front : null;

  return (
    <>
      <SectionIntro index="05 / Tint" title="Ceramic window tint">
        Shades are given as visible light transmission: the lower the number, the darker the glass.
      </SectionIntro>

      {tintZones.map((zone) => (
        <Group key={zone.key} label={zone.label}>
          <Segmented label={`${zone.label} shade`} value={tint[zone.key]} options={options} onChange={(level) => setTint(zone.key, level)} />
          <p className="mt-3 text-[0.82rem] text-frost">{zone.hint}</p>
        </Group>
      ))}

      <Group label="All glass">
        <Segmented label="Shade for all glass" value={uniform} options={options} onChange={setAllTint} />
      </Group>

      <Note>
        The preview shows how dark a shade reads from outside. Heat rejection, film brand and what is permitted for your windshield are confirmed
        by MSpeed.
      </Note>
    </>
  );
}

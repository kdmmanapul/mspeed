"use client";

import { getWrapFinish, wrapColours, wrapFinishes } from "../../config/films";
import { matchPreset } from "../../lib/summary";
import { useStudio, useVehicle } from "../../store/studio-store";
import { Group, Note, OptionRow, PanelChecklist, SectionIntro, Segmented, Swatch, SwatchGrid, Switch, TextAction } from "../controls";

export function WrapSection() {
  const vehicle = useVehicle();
  const wrap = useStudio((state) => state.config.wrap);
  const setWrapEnabled = useStudio((state) => state.setWrapEnabled);
  const setWrapColour = useStudio((state) => state.setWrapColour);
  const setWrapFinish = useStudio((state) => state.setWrapFinish);
  const setWrapPanels = useStudio((state) => state.setWrapPanels);
  const toggleWrapPanel = useStudio((state) => state.toggleWrapPanel);
  const setHoveredPanel = useStudio((state) => state.setHoveredPanel);

  const preset = wrap.enabled ? matchPreset(wrap.panels, vehicle.wrapPresets) : undefined;
  const colour = wrapColours.find((item) => item.color === wrap.color && item.finish === wrap.finish);

  return (
    <>
      <SectionIntro index="03 / Wrap" title="Vinyl wrap">
        A removable colour layer over the panels you choose. The paint stays as it is underneath.
      </SectionIntro>

      <Group label="Wrap">
        <Switch label="Apply wrap" checked={wrap.enabled} onChange={setWrapEnabled} hint="Try a contrast roof, a carbon hood panel or a full colour change." />
      </Group>

      <Group label="Colour">
        <SwatchGrid label="Wrap colours" columns={7}>
          {wrapColours.map((item) => (
            <Swatch
              key={item.id}
              color={item.color}
              name={item.name}
              flat={item.finish === "matte" || item.finish === "satin"}
              selected={wrap.enabled && wrap.color === item.color && wrap.finish === item.finish}
              onSelect={() => setWrapColour(item.color, item.finish)}
            />
          ))}
        </SwatchGrid>
        <p className="mt-5">
          <span className="wide block text-[1.05rem] font-semibold uppercase leading-tight tracking-[0.02em]">{colour?.name ?? "Custom wrap"}</span>
          <span className="eyebrow mt-1.5 block text-frost">
            {wrap.color} · {getWrapFinish(wrap.finish).label}
          </span>
        </p>
      </Group>

      <Group label="Finish">
        <Segmented
          label="Wrap finish"
          value={wrap.finish}
          options={wrapFinishes.map((item) => ({ value: item.id, label: item.label }))}
          onChange={setWrapFinish}
        />
      </Group>

      <Group label="Area">
        {vehicle.wrapPresets.map((item) => (
          <OptionRow
            key={item.id}
            title={item.label}
            hint={item.summary}
            selected={preset?.id === item.id}
            onSelect={() => setWrapPanels(item.panels)}
          />
        ))}
      </Group>

      <Group
        label={`Panels · ${wrap.enabled ? wrap.panels.length : 0} of ${vehicle.panels.length}`}
        action={<TextAction onClick={() => setWrapPanels([])}>Clear</TextAction>}
      >
        <PanelChecklist vehicle={vehicle} selected={wrap.enabled ? wrap.panels : []} onToggle={toggleWrapPanel} onHover={setHoveredPanel} />
        <p className="mt-4 text-[0.8rem] text-frost">You can also click any panel on the car.</p>
      </Group>

      <Note>Wraps are shown as an exploration. Ask MSpeed whether wrap installation and a given colour are available.</Note>
    </>
  );
}

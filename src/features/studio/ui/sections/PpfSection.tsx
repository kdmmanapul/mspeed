"use client";

import { films, filmColours } from "../../config/films";
import { matchPreset } from "../../lib/summary";
import { useStudio, useVehicle } from "../../store/studio-store";
import { Group, Note, OptionRow, PanelChecklist, SectionIntro, Segmented, Swatch, SwatchGrid, Switch, TextAction } from "../controls";

export function PpfSection() {
  const vehicle = useVehicle();
  const ppf = useStudio((state) => state.config.ppf);
  const viewMode = useStudio((state) => state.viewMode);
  const setViewMode = useStudio((state) => state.setViewMode);
  const setPpfEnabled = useStudio((state) => state.setPpfEnabled);
  const setPpfFilm = useStudio((state) => state.setPpfFilm);
  const setPpfColour = useStudio((state) => state.setPpfColour);
  const setPpfPanels = useStudio((state) => state.setPpfPanels);
  const togglePpfPanel = useStudio((state) => state.togglePpfPanel);
  const setHoveredPanel = useStudio((state) => state.setHoveredPanel);

  const preset = ppf.enabled ? matchPreset(ppf.panels, vehicle.coveragePresets) : undefined;
  const film = films.find((item) => item.id === ppf.film) ?? films[0];

  return (
    <>
      <SectionIntro index="02 / Protection" title="Paint protection film">
        A clear, self-healing layer over the panels you choose. Pick a package, then add or remove panels on the car.
      </SectionIntro>

      <Group label="Film">
        <Switch label="Apply film" checked={ppf.enabled} onChange={setPpfEnabled} hint="Turning film off leaves the paint exactly as it was." />
      </Group>

      <Group label="View">
        <Segmented
          label="Preview mode"
          value={viewMode}
          options={[
            { value: "final", label: "Final look" },
            { value: "coverage", label: "Coverage map" },
          ]}
          onChange={setViewMode}
        />
        <p className="mt-3 text-[0.82rem] text-frost">
          {viewMode === "coverage"
            ? "Blue panels carry film. Grey panels are bare. The paint underneath is not changed."
            : "Clear film is close to invisible, so use the coverage map to see where it sits."}
        </p>
      </Group>

      <Group label="Film type">
        {films.map((item) => (
          <OptionRow key={item.id} title={item.label} hint={item.hint} selected={ppf.enabled && ppf.film === item.id} onSelect={() => setPpfFilm(item.id)} />
        ))}
        {ppf.film === "colour" ? (
          <div className="mt-5">
            <SwatchGrid label="Colour film" columns={7}>
              {filmColours.map((colour) => (
                <Swatch
                  key={colour.id}
                  color={colour.color}
                  name={colour.name}
                  flat={colour.finish === "satin"}
                  selected={ppf.color === colour.color && ppf.colorFinish === colour.finish}
                  onSelect={() => setPpfColour(colour.color, colour.finish)}
                />
              ))}
            </SwatchGrid>
            <p className="eyebrow mt-4 text-frost">
              {filmColours.find((colour) => colour.color === ppf.color && colour.finish === ppf.colorFinish)?.name ?? "Custom"}
            </p>
          </div>
        ) : null}
      </Group>

      <Group label="Coverage package">
        {vehicle.coveragePresets.map((item) => (
          <OptionRow
            key={item.id}
            title={item.label}
            hint={item.summary}
            meta={`${item.panels.length} panels`}
            selected={preset?.id === item.id}
            onSelect={() => setPpfPanels(item.panels)}
          />
        ))}
      </Group>

      <Group
        label={`Panels · ${ppf.enabled ? ppf.panels.length : 0} of ${vehicle.panels.length}`}
        action={<TextAction onClick={() => setPpfPanels([])}>Clear</TextAction>}
      >
        <PanelChecklist vehicle={vehicle} selected={ppf.enabled ? ppf.panels : []} onToggle={togglePpfPanel} onHover={setHoveredPanel} />
        <p className="mt-4 text-[0.8rem] text-frost">You can also click any panel on the car.</p>
      </Group>

      <Note>
        {film.id === "colour"
          ? "Colour film is shown as an exploration. Ask MSpeed which films and colours it installs."
          : "Coverage here is a guide. Edges, sensors and trim vary by vehicle, and MSpeed confirms the exact pattern for yours."}
      </Note>
    </>
  );
}

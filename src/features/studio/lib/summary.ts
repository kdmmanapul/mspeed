import { films, filmColours, getWrapFinish, wrapColours } from "../config/films";
import { stripePresets } from "../config/graphics";
import { getPaintFinish, paintSwatches } from "../config/paints";
import { getTintOption } from "../config/tints";
import type { CoveragePreset, PanelId, StudioConfig, VehicleDefinition } from "../types";

export interface ConfigSummary {
  paint: string;
  ppf: string;
  wrap: string | null;
  graphics: string | null;
  tint: string;
}

const sameSet = (a: PanelId[], b: PanelId[]) => a.length === b.length && a.every((id) => b.includes(id));

/** Names a panel selection: a package where one matches, otherwise the panels themselves. */
export function describePanels(panels: PanelId[], presets: CoveragePreset[], vehicle: VehicleDefinition): string {
  const preset = presets.find((candidate) => sameSet(candidate.panels, panels));
  if (preset) return preset.label;
  const labels = vehicle.panels.filter((panel) => panels.includes(panel.id)).map((panel) => panel.label.toLowerCase());
  if (labels.length <= 4) return labels.join(", ");
  return `${labels.length} panels (${labels.slice(0, 3).join(", ")} and ${labels.length - 3} more)`;
}

export const matchPreset = (panels: PanelId[], presets: CoveragePreset[]) => presets.find((candidate) => sameSet(candidate.panels, panels));

/** Plain-language description of a configuration, used in quotes, shares and saved previews. */
export function summarize(config: StudioConfig, vehicle: VehicleDefinition): ConfigSummary {
  const swatch = paintSwatches.find((item) => item.color === config.paint.color);
  const paint = `${swatch?.name ?? config.paint.color.toUpperCase()}, ${getPaintFinish(config.paint.finish).label.toLowerCase()}`;

  let ppf = "None selected";
  if (config.ppf.enabled && config.ppf.panels.length > 0) {
    const coverage = describePanels(config.ppf.panels, vehicle.coveragePresets, vehicle);
    if (config.ppf.film === "colour") {
      const colour = filmColours.find((item) => item.color === config.ppf.color && item.finish === config.ppf.colorFinish);
      ppf = `Colour film in ${colour?.name ?? `${config.ppf.color.toUpperCase()} ${config.ppf.colorFinish}`}: ${coverage}`;
    } else {
      ppf = `${films.find((film) => film.id === config.ppf.film)?.label ?? "Clear"} film: ${coverage}`;
    }
  }

  let wrap: string | null = null;
  if (config.wrap.enabled && config.wrap.panels.length > 0) {
    const colour = wrapColours.find((item) => item.color === config.wrap.color && item.finish === config.wrap.finish);
    const name = colour?.name ?? `${config.wrap.color.toUpperCase()} ${getWrapFinish(config.wrap.finish).label.toLowerCase()}`;
    wrap = `${name}: ${describePanels(config.wrap.panels, vehicle.wrapPresets, vehicle)}`;
  }

  const parts: string[] = [];
  if (config.stripes.preset !== "none") {
    parts.push(`${stripePresets.find((preset) => preset.id === config.stripes.preset)?.label ?? "Custom"} stripes`);
  }
  if (config.decals.length > 0) {
    parts.push(
      config.decals
        .map((decal) => `${decal.source === "upload" ? "own artwork" : decal.label} on the ${vehicle.decalZones[decal.zone].label.toLowerCase()}`)
        .join(", "),
    );
  }
  const graphics = parts.length > 0 ? parts.join("; ") : null;

  const { windshield, front, rear } = config.tint;
  const tint =
    windshield === 0 && front === 0 && rear === 0
      ? "None selected"
      : `Windshield ${getTintOption(windshield).label.toLowerCase()}, front ${getTintOption(front).label.toLowerCase()}, rear ${getTintOption(rear).label.toLowerCase()}`;

  return { paint, ppf, wrap, graphics, tint };
}

/** The summary as labelled lines, for messages and captions. */
export function summaryLines(summary: ConfigSummary): string[] {
  return [
    `Paint: ${summary.paint}`,
    `Paint protection film: ${summary.ppf}`,
    summary.wrap ? `Vinyl wrap: ${summary.wrap}` : null,
    summary.graphics ? `Graphics: ${summary.graphics}` : null,
    `Window tint: ${summary.tint}`,
  ].filter((line): line is string => line !== null);
}

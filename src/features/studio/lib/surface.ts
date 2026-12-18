import { getWrapFinish } from "../config/films";
import { getPaintFinish } from "../config/paints";
import type { PanelDefinition, StudioConfig, SurfaceSpec, VehicleDefinition } from "../types";

export interface PanelAppearance {
  surface: SurfaceSpec;
  /** Vinyl covers this panel. */
  wrapped: boolean;
  /** Protection film covers this panel. */
  protected: boolean;
}

/**
 * Resolves what one panel looks like by stacking the layers in order:
 * base (paint or accent trim) → wrap → protection film.
 *
 * It is a pure function of the configuration, so removing a layer can never
 * leave anything behind on the layer beneath it.
 */
export function resolvePanel(config: StudioConfig, vehicle: VehicleDefinition, panel: PanelDefinition): PanelAppearance {
  // 1. Base: body paint, or the vehicle's fixed accent trim.
  let surface: SurfaceSpec =
    panel.base === "paint"
      ? { color: config.paint.color, pattern: "none", ...getPaintFinish(config.paint.finish).surface }
      : { ...vehicle.accent };

  // 2. Vinyl wrap replaces the visible colour and finish.
  const wrapped = config.wrap.enabled && config.wrap.panels.includes(panel.id);
  if (wrapped) {
    surface = { color: config.wrap.color, ...getWrapFinish(config.wrap.finish).surface };
  }

  // 3. Protection film sits on top of whatever is there.
  const isProtected = config.ppf.enabled && config.ppf.panels.includes(panel.id);
  if (isProtected) {
    if (config.ppf.film === "clear-gloss") {
      // Optically clear: colour is untouched, the top surface becomes glossy.
      surface = { ...surface, clearcoat: 1, clearcoatRoughness: 0.022 };
    } else if (config.ppf.film === "clear-matte") {
      // Clear but diffusing: colour is untouched, reflections soften to satin.
      surface = {
        ...surface,
        roughness: Math.max(surface.roughness, 0.5),
        clearcoat: 1,
        clearcoatRoughness: 0.52,
        flake: surface.flake * 0.45,
        sheen: Math.max(surface.sheen, 0.25),
      };
    } else {
      // Colour film: the film itself carries the colour.
      const satin = config.ppf.colorFinish === "satin";
      surface = {
        color: config.ppf.color,
        metalness: satin ? 0.2 : 0.02,
        roughness: satin ? 0.46 : 0.36,
        clearcoat: satin ? 0.6 : 1,
        clearcoatRoughness: satin ? 0.45 : 0.03,
        flake: 0,
        iridescence: 0,
        sheen: satin ? 0.25 : 0,
        pattern: "none",
      };
    }
  }

  return { surface, wrapped, protected: isProtected };
}

/** Whether a panel can carry stripes: they follow paint or wrap, never accent trim. */
export const stripeZone = (panel: PanelDefinition): 0 | 1 | 2 => (panel.stripes === "centre" ? 1 : panel.stripes === "side" ? 2 : 0);

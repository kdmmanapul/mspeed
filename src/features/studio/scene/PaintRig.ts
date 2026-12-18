import * as THREE from "three";
import { getTintOption } from "../config/tints";
import { resolvePanel, stripeZone } from "../lib/surface";
import type { DecalLayer, GlassZone, PanelId, StudioConfig, SurfaceSpec, VehicleDefinition } from "../types";
import {
  DECAL_SLOTS,
  blankTexture,
  createBodyMaterial,
  createGlassMaterial,
  createPanelUniforms,
  createSharedUniforms,
  type BodyMaterial,
  type PanelBodyUniforms,
  type SharedBodyUniforms,
} from "./bodyMaterial";

const STRIPE_MODES = { none: 0, dual: 1, single: 2, offset: 3, side: 4 } as const;

interface Numbers {
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  flake: number;
  iridescence: number;
  sheen: number;
  carbon: number;
  brushed: number;
  graphics: number;
  protected: number;
  hover: number;
}

const NUMBER_KEYS: (keyof Numbers)[] = [
  "metalness",
  "roughness",
  "clearcoat",
  "clearcoatRoughness",
  "flake",
  "iridescence",
  "sheen",
  "carbon",
  "brushed",
  "graphics",
  "protected",
  "hover",
];

interface PanelEntry {
  material: BodyMaterial;
  uniforms: PanelBodyUniforms;
  color: THREE.Color;
  targetColor: THREE.Color;
  current: Numbers;
  target: Numbers;
  /** Whether this panel's meshes carry the UVs the flake map needs. */
  flakes: boolean;
}

interface GlassEntry {
  material: THREE.MeshPhysicalMaterial;
  current: number;
  target: number;
}

export interface RigInput {
  config: StudioConfig;
  coverage: boolean;
  hovered: PanelId | null;
}

const toNumbers = (surface: SurfaceSpec): Omit<Numbers, "graphics" | "protected" | "hover"> => ({
  metalness: surface.metalness,
  roughness: surface.roughness,
  clearcoat: surface.clearcoat,
  clearcoatRoughness: surface.clearcoatRoughness,
  flake: surface.flake,
  iridescence: surface.iridescence,
  sheen: surface.sheen,
  carbon: surface.pattern === "carbon" ? 1 : 0,
  brushed: surface.pattern === "brushed" ? 1 : 0,
});

const scratch = {
  right: new THREE.Vector3(),
  up: new THREE.Vector3(),
  normal: new THREE.Vector3(),
  origin: new THREE.Vector3(),
  r: new THREE.Vector3(),
  u: new THREE.Vector3(),
  white: new THREE.Color("#ffffff"),
  ink: new THREE.Color(),
};

/**
 * Owns every configurable material on the vehicle.
 *
 * The studio store describes what the car should look like; the rig turns that
 * into material targets and eases the live values toward them, so a colour or
 * film change reads as a quick respray rather than a hard cut.
 */
export class PaintRig {
  readonly shared: SharedBodyUniforms = createSharedUniforms();
  readonly accent: THREE.MeshPhysicalMaterial;
  private readonly panels = new Map<PanelId, PanelEntry>();
  private readonly glass = new Map<GlassZone, GlassEntry>();
  private readonly stripeTarget = new THREE.Color("#f5f6f8");
  private coverage = 0;
  private coverageTarget = 0;
  private settled = false;

  constructor(
    private readonly vehicle: VehicleDefinition,
    flakeMap: THREE.Texture | null,
  ) {
    for (const panel of vehicle.panels) {
      const uniforms = createPanelUniforms(stripeZone(panel));
      const flakes = panel.base === "paint" && flakeMap !== null;
      const material = createBodyMaterial(this.shared, uniforms, flakes ? flakeMap : null);
      material.name = `panel:${panel.id}`;
      const zero: Numbers = {
        metalness: 0,
        roughness: 0.5,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        flake: 0,
        iridescence: 0,
        sheen: 0,
        carbon: 0,
        brushed: 0,
        graphics: 1,
        protected: 0,
        hover: 0,
      };
      this.panels.set(panel.id, {
        material,
        uniforms,
        color: new THREE.Color(),
        targetColor: new THREE.Color(),
        current: { ...zero },
        target: { ...zero },
        flakes,
      });
    }

    const accent = vehicle.accent;
    this.accent = new THREE.MeshPhysicalMaterial({
      name: "accent",
      color: accent.color,
      metalness: accent.metalness,
      roughness: accent.roughness,
      clearcoat: accent.clearcoat,
      clearcoatRoughness: accent.clearcoatRoughness,
      side: THREE.DoubleSide,
      fog: false,
    });

    for (const zone of ["windshield", "front", "rear_quarter", "rear"] as GlassZone[]) {
      const material = createGlassMaterial();
      material.name = `glass:${zone}`;
      this.glass.set(zone, { material, current: 0.16, target: 0.16 });
    }
  }

  panelMaterial(id: PanelId): THREE.Material | undefined {
    return this.panels.get(id)?.material;
  }

  glassMaterial(zone: GlassZone): THREE.Material | undefined {
    return this.glass.get(zone)?.material;
  }

  /** Points every material at the look described by the configuration. */
  apply({ config, coverage, hovered }: RigInput, immediate = false) {
    for (const panel of this.vehicle.panels) {
      const entry = this.panels.get(panel.id);
      if (!entry) continue;
      const appearance = resolvePanel(config, this.vehicle, panel);
      entry.targetColor.set(appearance.surface.color);
      Object.assign(entry.target, toNumbers(appearance.surface));
      // Graphics sit beneath an opaque colour film, so the film hides them.
      entry.target.graphics = appearance.protected && config.ppf.film === "colour" ? 0 : 1;
      entry.target.protected = appearance.protected ? 1 : 0;
      entry.target.hover = hovered === panel.id ? 1 : 0;
    }

    this.shared.uStripeMode.value = STRIPE_MODES[config.stripes.preset];
    this.shared.uStripeWidth.value = config.stripes.width;
    this.stripeTarget.set(config.stripes.color);
    this.coverageTarget = coverage ? 1 : 0;

    const tint = config.tint;
    const opacities: Record<GlassZone, number> = {
      windshield: getTintOption(tint.windshield).opacity,
      front: getTintOption(tint.front).opacity,
      rear_quarter: getTintOption(tint.rear).opacity,
      rear: getTintOption(tint.rear).opacity,
    };
    for (const [zone, entry] of this.glass) entry.target = opacities[zone];

    this.settled = false;
    if (immediate) this.update(1000);
  }

  /** Binds decal artwork and projection boxes to the shader's slots. */
  setDecals(decals: DecalLayer[], textures: (decal: DecalLayer) => { texture: THREE.Texture; aspect: number; tinted: boolean } | null) {
    const { right, up, normal, origin, r, u } = scratch;
    for (let slot = 0; slot < DECAL_SLOTS; slot++) {
      const map = this.shared[`uDecalMap${slot}` as "uDecalMap0"];
      const matrix = this.shared[`uDecalMatrix${slot}` as "uDecalMatrix0"];
      const ink = this.shared[`uDecalColor${slot}` as "uDecalColor0"];
      const facing = this.shared[`uDecalFacing${slot}` as "uDecalFacing0"];
      const decal = decals[slot];
      const art = decal ? textures(decal) : null;
      if (!decal || !art) {
        map.value = blankTexture();
        facing.value.w = 0;
        continue;
      }

      const zone = this.vehicle.decalZones[decal.zone];
      right.fromArray(zone.right);
      up.fromArray(zone.up);
      normal.fromArray(zone.normal);
      origin.fromArray(zone.anchor).addScaledVector(right, decal.x).addScaledVector(up, decal.y);

      // Clockwise as seen from outside the car.
      const angle = THREE.MathUtils.degToRad(decal.rotation);
      r.copy(right).multiplyScalar(Math.cos(angle)).addScaledVector(up, -Math.sin(angle));
      u.copy(right).multiplyScalar(Math.sin(angle)).addScaledVector(up, Math.cos(angle));

      const width = decal.size;
      const height = decal.size / art.aspect;
      const depth = zone.depth;
      // World → decal space, where the artwork occupies a unit cube.
      matrix.value.set(
        r.x / width, r.y / width, r.z / width, -origin.dot(r) / width,
        u.x / height, u.y / height, u.z / height, -origin.dot(u) / height,
        normal.x / depth, normal.y / depth, normal.z / depth, -origin.dot(normal) / depth,
        0, 0, 0, 1,
      );

      map.value = art.texture;
      const colour = scratch.ink.set(decal.color);
      ink.value.set(colour.r, colour.g, colour.b, art.tinted ? 1 : 0);
      facing.value.set(normal.x, normal.y, normal.z, 1);
    }
  }

  /**
   * Eases live values toward their targets.
   * @returns true while anything is still moving, so the caller keeps rendering.
   */
  update(delta: number): boolean {
    if (this.settled) return false;
    const k = 1 - Math.exp(-delta * 9);
    let moving = false;

    const coverageGap = this.coverageTarget - this.coverage;
    if (Math.abs(coverageGap) > 0.002) {
      this.coverage += coverageGap * k;
      moving = true;
    } else {
      this.coverage = this.coverageTarget;
    }
    this.shared.uCoverage.value = this.coverage;

    const stripe = this.shared.uStripeColor.value;
    if (Math.abs(stripe.r - this.stripeTarget.r) + Math.abs(stripe.g - this.stripeTarget.g) + Math.abs(stripe.b - this.stripeTarget.b) > 0.003) {
      stripe.lerp(this.stripeTarget, k);
      moving = true;
    } else {
      stripe.copy(this.stripeTarget);
    }

    // The diagram is drawn flat: flake sparkle and colour-shift are faded out with it.
    const plain = 1 - this.coverage;

    for (const entry of this.panels.values()) {
      const { current, target, material, uniforms } = entry;
      for (const key of NUMBER_KEYS) {
        const gap = target[key] - current[key];
        if (Math.abs(gap) > 0.002) {
          current[key] += gap * k;
          moving = true;
        } else {
          current[key] = target[key];
        }
      }
      const colourGap =
        Math.abs(entry.color.r - entry.targetColor.r) + Math.abs(entry.color.g - entry.targetColor.g) + Math.abs(entry.color.b - entry.targetColor.b);
      if (colourGap > 0.002) {
        entry.color.lerp(entry.targetColor, k);
        moving = true;
      } else {
        entry.color.copy(entry.targetColor);
      }

      material.color.copy(entry.color);
      material.metalness = current.metalness;
      material.roughness = current.roughness;
      // Kept fractionally above zero so the shader program never has to be rebuilt mid-transition.
      material.clearcoat = Math.max(current.clearcoat, 0.001);
      material.clearcoatRoughness = current.clearcoatRoughness;
      if (entry.flakes) material.normalScale.setScalar(current.flake * plain);
      material.iridescence = target.iridescence > 0 || current.iridescence > 0.002 ? Math.max(current.iridescence * plain, 0.0005) : 0;
      material.sheen = target.sheen > 0 || current.sheen > 0.002 ? Math.max(current.sheen * plain, 0.0005) : 0;
      material.sheenColor.copy(entry.color).lerp(scratch.white, 0.45);

      uniforms.uCarbon.value = current.carbon;
      uniforms.uBrushed.value = current.brushed;
      uniforms.uGraphics.value = current.graphics;
      uniforms.uProtected.value = current.protected;
      uniforms.uHover.value = current.hover;
    }

    for (const entry of this.glass.values()) {
      const gap = entry.target - entry.current;
      if (Math.abs(gap) > 0.002) {
        entry.current += gap * k;
        moving = true;
      } else {
        entry.current = entry.target;
      }
      entry.material.opacity = entry.current;
    }

    this.settled = !moving;
    return moving;
  }

  dispose() {
    for (const entry of this.panels.values()) entry.material.dispose();
    for (const entry of this.glass.values()) entry.material.dispose();
    this.accent.dispose();
  }
}

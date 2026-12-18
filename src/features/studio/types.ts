/**
 * Domain model for the Design Studio.
 *
 * A configuration is four independent layers stacked on the vehicle:
 *
 *   paint  → the car's own colour and finish
 *   wrap   → vinyl over selected panels
 *   graphics → stripes and decals over paint or wrap
 *   ppf    → protection film over everything, on selected panels
 *
 * Each layer is stored separately and never mutates the one below it: removing
 * film or a wrap always returns the panel to exactly what was underneath.
 */

export type PanelId = string;
export type Hex = `#${string}`;

/* ---------------------------------------------------------------- finishes */

export type PaintFinishId = "gloss" | "metallic" | "pearl" | "satin" | "matte";
export type WrapFinishId = "gloss" | "satin" | "matte" | "carbon" | "brushed";
export type FilmId = "clear-gloss" | "clear-matte" | "colour";
export type SurfacePattern = "none" | "carbon" | "brushed";

/** Physically based description of one panel's visible surface. */
export interface SurfaceSpec {
  color: Hex;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  /** Strength of the metallic-flake normal map. */
  flake: number;
  iridescence: number;
  sheen: number;
  pattern: SurfacePattern;
}

/* ------------------------------------------------------------------ layers */

export interface PaintLayer {
  color: Hex;
  finish: PaintFinishId;
}

export interface WrapLayer {
  enabled: boolean;
  color: Hex;
  finish: WrapFinishId;
  panels: PanelId[];
}

export interface PpfLayer {
  enabled: boolean;
  film: FilmId;
  /** Only used when `film` is "colour". */
  color: Hex;
  colorFinish: "gloss" | "satin";
  panels: PanelId[];
}

export type StripeId = "none" | "dual" | "single" | "offset" | "side";

export interface StripeLayer {
  preset: StripeId;
  color: Hex;
  /** 0.6 – 1.6 multiplier on the preset's stripe width. */
  width: number;
}

export type DecalZone = "hood" | "roof" | "left" | "right" | "rear";

export interface DecalLayer {
  id: string;
  /** Preset id, or "upload" for a local image held in memory only. */
  source: string;
  label: string;
  zone: DecalZone;
  /** Offset from the zone anchor in metres, along the decal's right / up axes. */
  x: number;
  y: number;
  /** Degrees, clockwise. */
  rotation: number;
  /** Width in metres. */
  size: number;
  /** Tint for single-colour presets; ignored for uploads. */
  color: Hex;
}

export type TintLevel = 0 | 70 | 50 | 35 | 20 | 5;
export type GlassZone = "windshield" | "front" | "rear_quarter" | "rear";

export interface TintLayer {
  windshield: TintLevel;
  front: TintLevel;
  rear: TintLevel;
}

export type EnvironmentId = "bay" | "softbox" | "showroom" | "open-air";

export interface StudioConfig {
  /** Schema version, for shared links that outlive a release. */
  v: 1;
  vehicle: string;
  paint: PaintLayer;
  wrap: WrapLayer;
  stripes: StripeLayer;
  decals: DecalLayer[];
  ppf: PpfLayer;
  tint: TintLayer;
  environment: EnvironmentId;
}

/* ---------------------------------------------------------------- vehicles */

export type PanelGroup = "front" | "side" | "top" | "rear";

export interface PanelDefinition {
  id: PanelId;
  label: string;
  group: PanelGroup;
  /** What sits beneath any wrap or film: body paint, or fixed accent trim. */
  base: "paint" | "accent";
  /** Whether centre stripes run across this panel. */
  stripes?: "centre" | "side";
}

export interface CoveragePreset {
  id: string;
  label: string;
  summary: string;
  panels: PanelId[];
}

export type Vec3 = [number, number, number];

export interface CameraView {
  id: string;
  label: string;
  position: Vec3;
  target: Vec3;
}

export interface DecalZoneDefinition {
  label: string;
  /** Anchor point on the body, in vehicle space (metres). */
  anchor: Vec3;
  /** Direction the surface faces; the decal is projected against it. */
  normal: Vec3;
  right: Vec3;
  up: Vec3;
  /** Half-extent the decal may travel from the anchor. */
  range: { x: number; y: number };
  /** Projection depth, generous enough to follow the surface curvature. */
  depth: number;
  view: string;
}

export interface VehicleDefinition {
  id: string;
  name: string;
  kind: string;
  modelUrl: string;
  /** Uncompressed download size in megabytes, shown while loading. */
  sizeMb: number;
  credit: { title: string; author: string; license: string; licenseUrl: string; sourceUrl: string; changes: string };
  panels: PanelDefinition[];
  coveragePresets: CoveragePreset[];
  wrapPresets: CoveragePreset[];
  views: CameraView[];
  defaultView: string;
  /** Which view best shows each panel group. */
  groupViews: Record<PanelGroup, string>;
  decalZones: Record<DecalZone, DecalZoneDefinition>;
  /** Fixed accent trim (splitter, skirts, diffuser). */
  accent: SurfaceSpec;
}

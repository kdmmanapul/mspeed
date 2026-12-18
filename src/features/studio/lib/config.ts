import { MAX_DECALS, getDecalPreset, stripePresets } from "../config/graphics";
import { environments } from "../config/environments";
import { films, wrapFinishes } from "../config/films";
import { paintFinishes } from "../config/paints";
import { tintOptions } from "../config/tints";
import type {
  DecalLayer,
  DecalZone,
  EnvironmentId,
  FilmId,
  Hex,
  PaintFinishId,
  StripeId,
  StudioConfig,
  TintLevel,
  WrapFinishId,
} from "../types";
import { defaultVehicleId, getVehicle, vehicles } from "../vehicles";

/** The configuration every session starts from: MSpeed royal blue, full-front film. */
export function createDefaultConfig(vehicleId: string = defaultVehicleId): StudioConfig {
  const vehicle = getVehicle(vehicleId);
  const fullFront = vehicle.coveragePresets.find((preset) => preset.id === "full-front") ?? vehicle.coveragePresets[0];
  return {
    v: 1,
    vehicle: vehicle.id,
    paint: { color: "#173b82", finish: "metallic" },
    wrap: { enabled: false, color: "#08090c", finish: "gloss", panels: ["roof"] },
    stripes: { preset: "none", color: "#f5f6f8", width: 1 },
    decals: [],
    ppf: { enabled: true, film: "clear-gloss", color: "#07080b", colorFinish: "gloss", panels: [...fullFront.panels] },
    tint: { windshield: 0, front: 35, rear: 20 },
    environment: "bay",
  };
}

/* ------------------------------------------------------------ validation */

const HEX = /^#[0-9a-f]{6}$/i;
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const hex = (value: unknown, fallback: Hex): Hex => (typeof value === "string" && HEX.test(value) ? (value.toLowerCase() as Hex) : fallback);
const oneOf = <T extends string | number>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;
const number = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);

const DECAL_ZONES: DecalZone[] = ["hood", "roof", "left", "right", "rear"];

/**
 * Rebuilds a configuration from untrusted input (a shared link or stored
 * design). Unknown values fall back to defaults, so a link can never put the
 * studio into a state the interface cannot express.
 */
export function sanitizeConfig(input: unknown): StudioConfig | null {
  if (!isRecord(input) || input.v !== 1) return null;
  const vehicleId = typeof input.vehicle === "string" && input.vehicle in vehicles ? input.vehicle : defaultVehicleId;
  const vehicle = getVehicle(vehicleId);
  const base = createDefaultConfig(vehicleId);
  const panelIds = new Set(vehicle.panels.map((panel) => panel.id));
  const panels = (value: unknown, fallback: string[]) =>
    Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && panelIds.has(id)))] : fallback;

  const paint = isRecord(input.paint) ? input.paint : {};
  const wrap = isRecord(input.wrap) ? input.wrap : {};
  const stripes = isRecord(input.stripes) ? input.stripes : {};
  const ppf = isRecord(input.ppf) ? input.ppf : {};
  const tint = isRecord(input.tint) ? input.tint : {};
  const tintLevels = tintOptions.map((option) => option.level);

  const decals: DecalLayer[] = (Array.isArray(input.decals) ? input.decals : [])
    .filter(isRecord)
    .filter((decal) => typeof decal.source === "string" && Boolean(getDecalPreset(decal.source)))
    .slice(0, MAX_DECALS)
    .map((decal, index) => {
      const zone = oneOf<DecalZone>(decal.zone, DECAL_ZONES, "hood");
      const range = vehicle.decalZones[zone].range;
      const preset = getDecalPreset(decal.source as string);
      return {
        id: `d${index + 1}`,
        source: decal.source as string,
        label: preset?.label ?? "Decal",
        zone,
        x: number(decal.x, -range.x, range.x, 0),
        y: number(decal.y, -range.y, range.y, 0),
        rotation: number(decal.rotation, -180, 180, 0),
        size: number(decal.size, 0.12, 1.6, 0.5),
        color: hex(decal.color, "#f5f6f8"),
      };
    });

  return {
    v: 1,
    vehicle: vehicleId,
    paint: {
      color: hex(paint.color, base.paint.color),
      finish: oneOf<PaintFinishId>(paint.finish, paintFinishes.map((f) => f.id), base.paint.finish),
    },
    wrap: {
      enabled: bool(wrap.enabled, base.wrap.enabled),
      color: hex(wrap.color, base.wrap.color),
      finish: oneOf<WrapFinishId>(wrap.finish, wrapFinishes.map((f) => f.id), base.wrap.finish),
      panels: panels(wrap.panels, base.wrap.panels),
    },
    stripes: {
      preset: oneOf<StripeId>(stripes.preset, stripePresets.map((s) => s.id), base.stripes.preset),
      color: hex(stripes.color, base.stripes.color),
      width: number(stripes.width, 0.6, 1.6, 1),
    },
    decals,
    ppf: {
      enabled: bool(ppf.enabled, base.ppf.enabled),
      film: oneOf<FilmId>(ppf.film, films.map((f) => f.id), base.ppf.film),
      color: hex(ppf.color, base.ppf.color),
      colorFinish: oneOf(ppf.colorFinish, ["gloss", "satin"] as const, base.ppf.colorFinish),
      panels: panels(ppf.panels, base.ppf.panels),
    },
    tint: {
      windshield: oneOf<TintLevel>(tint.windshield, tintLevels, base.tint.windshield),
      front: oneOf<TintLevel>(tint.front, tintLevels, base.tint.front),
      rear: oneOf<TintLevel>(tint.rear, tintLevels, base.tint.rear),
    },
    environment: oneOf<EnvironmentId>(input.environment, environments.map((e) => e.id), base.environment),
  };
}

/* ----------------------------------------------------------- share links */

const toBase64Url = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (encoded: string) => {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(encoded.length / 4) * 4, "=");
  const binary = atob(padded);
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
};

/** Serialises a configuration for a URL. Uploaded artwork is local and is left out. */
export function encodeConfig(config: StudioConfig): string {
  const shareable: StudioConfig = { ...config, decals: config.decals.filter((decal) => decal.source !== "upload") };
  return toBase64Url(JSON.stringify(shareable));
}

export function decodeConfig(encoded: string): StudioConfig | null {
  try {
    return sanitizeConfig(JSON.parse(fromBase64Url(encoded)));
  } catch {
    return null;
  }
}

export const SHARE_PARAM = "design";

export function buildShareUrl(config: StudioConfig, origin: string): string {
  return `${origin}/studio?${SHARE_PARAM}=${encodeConfig(config)}`;
}

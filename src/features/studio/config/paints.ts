import type { Hex, PaintFinishId, SurfaceSpec } from "../types";

export interface PaintSwatch {
  id: string;
  name: string;
  color: Hex;
  finish: PaintFinishId;
  family: "Blue" | "White" | "Black" | "Silver" | "Colour";
}

/**
 * Illustrative paint colours. Names are descriptive, not manufacturer codes:
 * the studio helps a customer describe a look, it does not match factory paint.
 */
export const paintSwatches: PaintSwatch[] = [
  { id: "royal-blue", name: "Royal Blue", color: "#173b82", finish: "metallic", family: "Blue" },
  { id: "electric-blue", name: "Electric Blue", color: "#1f55d6", finish: "metallic", family: "Blue" },
  { id: "deep-navy", name: "Deep Navy", color: "#0d1e3f", finish: "pearl", family: "Blue" },
  { id: "glacier", name: "Glacier Blue", color: "#9db8dc", finish: "metallic", family: "Blue" },
  { id: "pearl-white", name: "Pearl White", color: "#f2f3f5", finish: "pearl", family: "White" },
  { id: "solid-white", name: "Studio White", color: "#fafafa", finish: "gloss", family: "White" },
  { id: "ivory", name: "Ivory", color: "#e9e3d5", finish: "gloss", family: "White" },
  { id: "liquid-silver", name: "Liquid Silver", color: "#b9bec6", finish: "metallic", family: "Silver" },
  { id: "gunmetal", name: "Gunmetal", color: "#4a4f58", finish: "metallic", family: "Silver" },
  { id: "graphite", name: "Graphite", color: "#22262e", finish: "metallic", family: "Silver" },
  { id: "piano-black", name: "Piano Black", color: "#06070a", finish: "gloss", family: "Black" },
  { id: "black-pearl", name: "Black Pearl", color: "#0b0d14", finish: "pearl", family: "Black" },
  { id: "stealth-black", name: "Stealth Black", color: "#111214", finish: "matte", family: "Black" },
  { id: "racing-red", name: "Racing Red", color: "#b50f18", finish: "gloss", family: "Colour" },
  { id: "candy-red", name: "Candy Red", color: "#7d0a17", finish: "metallic", family: "Colour" },
  { id: "sunset-orange", name: "Sunset Orange", color: "#e2560f", finish: "metallic", family: "Colour" },
  { id: "lane-yellow", name: "Lane Yellow", color: "#f0c020", finish: "gloss", family: "Colour" },
  { id: "forest", name: "Forest Green", color: "#12402c", finish: "metallic", family: "Colour" },
  { id: "sage", name: "Sage", color: "#8a9a86", finish: "satin", family: "Colour" },
  { id: "sand", name: "Desert Sand", color: "#c2ae8d", finish: "satin", family: "Colour" },
];

export const paintFamilies: PaintSwatch["family"][] = ["Blue", "White", "Silver", "Black", "Colour"];

export interface FinishDefinition {
  id: PaintFinishId;
  label: string;
  hint: string;
  surface: Omit<SurfaceSpec, "color" | "pattern">;
}

/** How each finish behaves under light, expressed as PBR parameters. */
export const paintFinishes: FinishDefinition[] = [
  {
    id: "gloss",
    label: "Gloss",
    hint: "Solid colour under a deep clear coat.",
    surface: { metalness: 0.02, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.035, flake: 0, iridescence: 0, sheen: 0 },
  },
  {
    id: "metallic",
    label: "Metallic",
    hint: "Fine flake that catches the light.",
    surface: { metalness: 0.72, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03, flake: 0.16, iridescence: 0, sheen: 0 },
  },
  {
    id: "pearl",
    label: "Pearl",
    hint: "Colour that shifts across curves.",
    surface: { metalness: 0.38, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, flake: 0.09, iridescence: 0.55, sheen: 0.5 },
  },
  {
    id: "satin",
    label: "Satin",
    hint: "A soft, low-sheen surface.",
    surface: { metalness: 0.3, roughness: 0.46, clearcoat: 0.55, clearcoatRoughness: 0.42, flake: 0.05, iridescence: 0, sheen: 0.2 },
  },
  {
    id: "matte",
    label: "Matte",
    hint: "Flat, with no mirror reflection.",
    surface: { metalness: 0.08, roughness: 0.8, clearcoat: 0.12, clearcoatRoughness: 0.85, flake: 0, iridescence: 0, sheen: 0.1 },
  },
];

export const getPaintFinish = (id: PaintFinishId) => paintFinishes.find((finish) => finish.id === id) ?? paintFinishes[0];

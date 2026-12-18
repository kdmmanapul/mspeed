import type { FilmId, Hex, SurfaceSpec, WrapFinishId } from "../types";

/* ------------------------------------------------------------------- PPF */

export interface FilmDefinition {
  id: FilmId;
  label: string;
  hint: string;
}

export const films: FilmDefinition[] = [
  { id: "clear-gloss", label: "Clear gloss", hint: "Invisible. Keeps your colour and deepens the gloss." },
  { id: "clear-matte", label: "Clear matte", hint: "Keeps your colour, turns the finish satin." },
  { id: "colour", label: "Colour film", hint: "Protects and changes colour in one layer." },
];

export interface FilmColour {
  id: string;
  name: string;
  color: Hex;
  finish: "gloss" | "satin";
}

/** Illustrative colour-film options; availability is confirmed by MSpeed. */
export const filmColours: FilmColour[] = [
  { id: "film-black-gloss", name: "Gloss Black", color: "#07080b", finish: "gloss" },
  { id: "film-black-satin", name: "Satin Black", color: "#101114", finish: "satin" },
  { id: "film-grey", name: "Cement Grey", color: "#8e9399", finish: "gloss" },
  { id: "film-white", name: "Gloss White", color: "#f4f5f6", finish: "gloss" },
  { id: "film-blue", name: "Royal Blue", color: "#173b82", finish: "gloss" },
  { id: "film-green", name: "Racing Green", color: "#0f3a2a", finish: "gloss" },
  { id: "film-bronze", name: "Satin Bronze", color: "#6d5a45", finish: "satin" },
];

/* ------------------------------------------------------------------ wraps */

export interface WrapFinishDefinition {
  id: WrapFinishId;
  label: string;
  surface: Omit<SurfaceSpec, "color">;
}

export const wrapFinishes: WrapFinishDefinition[] = [
  {
    id: "gloss",
    label: "Gloss",
    surface: { metalness: 0.02, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.08, flake: 0, iridescence: 0, sheen: 0, pattern: "none" },
  },
  {
    id: "satin",
    label: "Satin",
    surface: { metalness: 0.25, roughness: 0.44, clearcoat: 0.45, clearcoatRoughness: 0.45, flake: 0, iridescence: 0, sheen: 0.25, pattern: "none" },
  },
  {
    id: "matte",
    label: "Matte",
    surface: { metalness: 0.05, roughness: 0.82, clearcoat: 0.08, clearcoatRoughness: 0.9, flake: 0, iridescence: 0, sheen: 0.1, pattern: "none" },
  },
  {
    id: "carbon",
    label: "Carbon",
    surface: { metalness: 0.35, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.1, flake: 0, iridescence: 0, sheen: 0, pattern: "carbon" },
  },
  {
    id: "brushed",
    label: "Brushed",
    surface: { metalness: 0.85, roughness: 0.4, clearcoat: 0.2, clearcoatRoughness: 0.4, flake: 0, iridescence: 0, sheen: 0, pattern: "brushed" },
  },
];

export const getWrapFinish = (id: WrapFinishId) => wrapFinishes.find((finish) => finish.id === id) ?? wrapFinishes[0];

export interface WrapColour {
  id: string;
  name: string;
  color: Hex;
  finish: WrapFinishId;
}

/** Illustrative vinyl colours; availability is confirmed by MSpeed. */
export const wrapColours: WrapColour[] = [
  { id: "wrap-black-gloss", name: "Gloss Black", color: "#08090c", finish: "gloss" },
  { id: "wrap-black-satin", name: "Satin Black", color: "#121316", finish: "satin" },
  { id: "wrap-black-matte", name: "Matte Black", color: "#161719", finish: "matte" },
  { id: "wrap-carbon", name: "Carbon Fibre", color: "#1a1c20", finish: "carbon" },
  { id: "wrap-cement", name: "Cement Grey", color: "#8c9197", finish: "gloss" },
  { id: "wrap-steel", name: "Brushed Steel", color: "#9aa0a8", finish: "brushed" },
  { id: "wrap-white", name: "Gloss White", color: "#f3f4f5", finish: "gloss" },
  { id: "wrap-blue", name: "Electric Blue", color: "#2458c9", finish: "satin" },
  { id: "wrap-lagoon", name: "Lagoon", color: "#1aa3b8", finish: "gloss" },
  { id: "wrap-yellow", name: "Lane Yellow", color: "#efbf1c", finish: "gloss" },
  { id: "wrap-red", name: "Signal Red", color: "#c1121c", finish: "gloss" },
  { id: "wrap-olive", name: "Matte Olive", color: "#4b5238", finish: "matte" },
  { id: "wrap-bronze", name: "Satin Bronze", color: "#6f5b45", finish: "satin" },
];

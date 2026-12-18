import type { EnvironmentId, Hex } from "../types";

export interface EnvironmentDefinition {
  id: EnvironmentId;
  label: string;
  hint: string;
  background: Hex;
  floor: Hex;
  /** Whether the floor mirrors the car (rendered only at higher quality). */
  reflectiveFloor: boolean;
  exposure: number;
  /** Tone of the interface chrome drawn over the canvas. */
  chrome: "dark" | "light";
}

export const environments: EnvironmentDefinition[] = [
  {
    id: "bay",
    label: "The Bay",
    hint: "Hexagonal LED ceiling over a blue epoxy floor, like the studio itself.",
    background: "#0a1122",
    floor: "#0d2660",
    reflectiveFloor: true,
    exposure: 1.0,
    chrome: "dark",
  },
  {
    id: "softbox",
    label: "Softbox",
    hint: "One large overhead light. The honest way to read a finish.",
    background: "#0b0d11",
    floor: "#101216",
    reflectiveFloor: true,
    exposure: 1.0,
    chrome: "dark",
  },
  {
    id: "showroom",
    label: "Showroom",
    hint: "Bright, even light on a white floor.",
    background: "#e9edf3",
    floor: "#e3e8ef",
    reflectiveFloor: false,
    exposure: 0.74,
    chrome: "light",
  },
  {
    id: "open-air",
    label: "Open Air",
    hint: "Natural daylight and sky reflections.",
    background: "#9fb2c9",
    floor: "#8f959c",
    reflectiveFloor: false,
    exposure: 0.9,
    chrome: "light",
  },
];

export const getEnvironment = (id: EnvironmentId) => environments.find((env) => env.id === id) ?? environments[0];

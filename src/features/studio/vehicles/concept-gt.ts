import type { VehicleDefinition } from "../types";

const FULL_FRONT = ["bumper_front", "hood", "hood_inlay", "fender_fl", "fender_fr", "mirror_l", "mirror_r"];
const PAINTED_FRONT = ["bumper_front", "hood", "fender_fl", "fender_fr", "mirror_l", "mirror_r"];
const ALL_PAINTED = [
  ...PAINTED_FRONT,
  "pillars",
  "roof",
  "door_l",
  "door_r",
  "quarter_rl",
  "quarter_rr",
  "deck",
  "bumper_rear",
];

/**
 * Concept GT: the studio's launch vehicle.
 *
 * Panel ids match the `panel` role written into the GLB by
 * scripts/build-vehicle.mjs. To add a vehicle, build its GLB with the same
 * role tags, describe it in a file like this one and register it in ./index.ts.
 * Nothing else in the studio is vehicle specific.
 *
 * Vehicle space: +Z is the nose, +X is the vehicle's left, +Y is up, metres.
 */
export const conceptGt: VehicleDefinition = {
  id: "concept-gt",
  name: "Concept GT",
  kind: "Illustrative two-door coupé",
  modelUrl: "/models/concept-gt.glb",
  sizeMb: 2.8,
  credit: {
    title: "Car Concept",
    author: "Eric Chadwick, Darmstadt Graphics Group GmbH",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    sourceUrl: "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept",
    changes:
      "Body shells divided into individual panels, materials replaced, third-party logos removed, geometry and textures compressed.",
  },
  panels: [
    { id: "bumper_front", label: "Front bumper", group: "front", base: "paint", stripes: "centre" },
    { id: "hood", label: "Hood", group: "front", base: "paint", stripes: "centre" },
    { id: "hood_inlay", label: "Hood vent panel", group: "front", base: "accent", stripes: "centre" },
    { id: "fender_fl", label: "Front fender, left", group: "front", base: "paint", stripes: "side" },
    { id: "fender_fr", label: "Front fender, right", group: "front", base: "paint", stripes: "side" },
    { id: "mirror_l", label: "Mirror cap, left", group: "side", base: "paint" },
    { id: "mirror_r", label: "Mirror cap, right", group: "side", base: "paint" },
    { id: "pillars", label: "A-pillars and roof rails", group: "top", base: "paint" },
    { id: "roof", label: "Roof", group: "top", base: "paint", stripes: "centre" },
    { id: "door_l", label: "Door, left", group: "side", base: "paint", stripes: "side" },
    { id: "door_r", label: "Door, right", group: "side", base: "paint", stripes: "side" },
    { id: "rocker_l", label: "Rocker panel, left", group: "side", base: "accent" },
    { id: "rocker_r", label: "Rocker panel, right", group: "side", base: "accent" },
    { id: "quarter_rl", label: "Rear quarter, left", group: "rear", base: "paint", stripes: "side" },
    { id: "quarter_rr", label: "Rear quarter, right", group: "rear", base: "paint", stripes: "side" },
    { id: "deck", label: "Rear deck", group: "rear", base: "paint", stripes: "centre" },
    { id: "bumper_rear", label: "Rear bumper", group: "rear", base: "paint", stripes: "centre" },
  ],
  coveragePresets: [
    {
      id: "bumper",
      label: "Bumper set",
      summary: "The first line of contact: front bumper and mirror caps.",
      panels: ["bumper_front", "mirror_l", "mirror_r"],
    },
    {
      id: "full-front",
      label: "Full front",
      summary: "Everything that faces the road: bumper, full hood, front fenders and mirrors.",
      panels: FULL_FRONT,
    },
    {
      id: "track",
      label: "Track",
      summary: "Full front plus the rocker panels and A-pillars that catch debris at speed.",
      panels: [...FULL_FRONT, "rocker_l", "rocker_r", "pillars"],
    },
    {
      id: "full-body",
      label: "Full body",
      summary: "Every painted exterior panel, plus the hood vent panel and rocker panels.",
      panels: [...ALL_PAINTED, "hood_inlay", "rocker_l", "rocker_r"],
    },
  ],
  wrapPresets: [
    { id: "full", label: "Full wrap", summary: "Every painted panel.", panels: ALL_PAINTED },
    { id: "roof", label: "Roof", summary: "Roof panel only.", panels: ["roof"] },
    { id: "roof-mirrors", label: "Roof and mirrors", summary: "A classic contrast package.", panels: ["roof", "mirror_l", "mirror_r", "pillars"] },
    { id: "hood", label: "Hood", summary: "Hood and its vent panel.", panels: ["hood", "hood_inlay"] },
    { id: "accents", label: "Accents", summary: "Vent panel, mirror caps and rocker panels.", panels: ["hood_inlay", "mirror_l", "mirror_r", "rocker_l", "rocker_r"] },
  ],
  views: [
    { id: "front-quarter", label: "Front 3/4", position: [4.1, 1.5, 5.3], target: [0, 0.46, 0.2] },
    { id: "side", label: "Profile", position: [7.2, 1.0, 0.25], target: [0, 0.46, 0.25] },
    { id: "rear-quarter", label: "Rear 3/4", position: [-4.3, 1.75, -5.0], target: [0, 0.46, 0.15] },
    { id: "front", label: "Front", position: [0, 1.05, 7.3], target: [0, 0.46, 0.2] },
    { id: "top", label: "Top", position: [0.01, 8.2, 0.3], target: [0, 0.4, 0.25] },
    { id: "detail", label: "Hood detail", position: [1.9, 1.75, 3.9], target: [0.1, 0.62, 1.6] },
  ],
  defaultView: "front-quarter",
  groupViews: { front: "front-quarter", side: "side", top: "top", rear: "rear-quarter" },
  decalZones: {
    hood: {
      label: "Hood",
      anchor: [0, 0.75, 1.72],
      normal: [0, 1, 0],
      right: [1, 0, 0],
      up: [0, 0, -1],
      range: { x: 0.6, y: 0.42 },
      depth: 0.7,
      view: "detail",
    },
    roof: {
      label: "Roof",
      anchor: [0, 1.13, -0.08],
      normal: [0, 1, 0],
      right: [1, 0, 0],
      up: [0, 0, -1],
      range: { x: 0.45, y: 0.28 },
      depth: 0.3,
      view: "top",
    },
    left: {
      label: "Left side",
      anchor: [1.1, 0.68, 0.1],
      normal: [1, 0, 0],
      right: [0, 0, -1],
      up: [0, 1, 0],
      range: { x: 1.5, y: 0.2 },
      depth: 0.7,
      view: "side",
    },
    right: {
      label: "Right side",
      anchor: [-1.1, 0.68, 0.1],
      normal: [-1, 0, 0],
      right: [0, 0, 1],
      up: [0, 1, 0],
      range: { x: 1.5, y: 0.2 },
      depth: 0.7,
      view: "side",
    },
    rear: {
      label: "Rear",
      anchor: [0, 0.6, -1.9],
      normal: [0, 0, -1],
      right: [-1, 0, 0],
      up: [0, 1, 0],
      range: { x: 0.75, y: 0.12 },
      depth: 0.6,
      view: "rear-quarter",
    },
  },
  accent: {
    color: "#0b0c10",
    metalness: 0.3,
    roughness: 0.36,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
    flake: 0,
    iridescence: 0,
    sheen: 0,
    pattern: "none",
  },
};

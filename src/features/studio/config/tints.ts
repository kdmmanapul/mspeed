import type { GlassZone, TintLayer, TintLevel } from "../types";

export interface TintOption {
  level: TintLevel;
  label: string;
  /** Rendered opacity of the glass at this shade. */
  opacity: number;
}

/** Shades are expressed as visible light transmission: lower lets less light through. */
export const tintOptions: TintOption[] = [
  { level: 0, label: "Clear", opacity: 0.16 },
  { level: 70, label: "70%", opacity: 0.36 },
  { level: 50, label: "50%", opacity: 0.54 },
  { level: 35, label: "35%", opacity: 0.69 },
  { level: 20, label: "20%", opacity: 0.83 },
  { level: 5, label: "5%", opacity: 0.94 },
];

export const getTintOption = (level: TintLevel) => tintOptions.find((option) => option.level === level) ?? tintOptions[0];

export const tintZones: { key: keyof TintLayer; label: string; glass: GlassZone[]; hint: string }[] = [
  { key: "windshield", label: "Windshield", glass: ["windshield"], hint: "Lighter shades keep night visibility." },
  { key: "front", label: "Front windows", glass: ["front"], hint: "Driver and passenger glass." },
  { key: "rear", label: "Rear glass", glass: ["rear_quarter", "rear"], hint: "Rear quarters and back window." },
];

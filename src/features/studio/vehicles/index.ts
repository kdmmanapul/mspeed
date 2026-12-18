import type { VehicleDefinition } from "../types";
import { conceptGt } from "./concept-gt";

/** Registry of configurable vehicles. Add new definitions here. */
export const vehicles: Record<string, VehicleDefinition> = {
  [conceptGt.id]: conceptGt,
};

export const defaultVehicleId = conceptGt.id;

export const getVehicle = (id: string): VehicleDefinition => vehicles[id] ?? conceptGt;

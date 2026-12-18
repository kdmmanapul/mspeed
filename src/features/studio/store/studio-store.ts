"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_DECALS, getDecalPreset } from "../config/graphics";
import { createDefaultConfig, sanitizeConfig } from "../lib/config";
import type {
  DecalLayer,
  DecalZone,
  EnvironmentId,
  FilmId,
  Hex,
  PaintFinishId,
  PanelId,
  StripeId,
  StudioConfig,
  TintLayer,
  TintLevel,
  WrapFinishId,
} from "../types";
import { getVehicle } from "../vehicles";

export type StudioTab = "paint" | "ppf" | "wrap" | "graphics" | "tint" | "scene";
export type ViewMode = "final" | "coverage";
export type Quality = "high" | "medium" | "low";
export type CameraNudge = "left" | "right" | "in" | "out";

export interface SavedDesign {
  id: string;
  name: string;
  savedAt: number;
  config: StudioConfig;
}

/** A locally uploaded image. It lives in memory for this visit only. */
export interface UploadedArtwork {
  url: string;
  name: string;
  aspect: number;
}

interface StudioState {
  config: StudioConfig;
  saved: SavedDesign[];

  /* Interface state: never persisted, never shared. */
  tab: StudioTab;
  viewMode: ViewMode;
  hoveredPanel: PanelId | null;
  selectedDecal: string | null;
  uploads: Record<string, UploadedArtwork>;
  camera: { view: string; nonce: number };
  /** One-off camera nudges from the on-screen buttons, for people not using a pointer. */
  nudge: { action: CameraNudge; nonce: number };
  quality: Quality;
  sceneReady: boolean;
  /** Asset download progress, 0 to 100. */
  progress: number;
  captureNonce: number;

  setTab: (tab: StudioTab) => void;
  setViewMode: (mode: ViewMode) => void;
  setHoveredPanel: (panel: PanelId | null) => void;
  setView: (view: string) => void;
  nudgeCamera: (action: CameraNudge) => void;
  setQuality: (quality: Quality) => void;
  setSceneReady: (ready: boolean) => void;
  requestCapture: () => void;

  setPaint: (color: Hex, finish?: PaintFinishId) => void;
  setPaintFinish: (finish: PaintFinishId) => void;

  setPpfEnabled: (enabled: boolean) => void;
  setPpfFilm: (film: FilmId) => void;
  setPpfColour: (color: Hex, finish: "gloss" | "satin") => void;
  setPpfPanels: (panels: PanelId[]) => void;
  togglePpfPanel: (panel: PanelId) => void;

  setWrapEnabled: (enabled: boolean) => void;
  setWrapColour: (color: Hex, finish?: WrapFinishId) => void;
  setWrapFinish: (finish: WrapFinishId) => void;
  setWrapPanels: (panels: PanelId[]) => void;
  toggleWrapPanel: (panel: PanelId) => void;

  setStripes: (patch: Partial<{ preset: StripeId; color: Hex; width: number }>) => void;

  addDecal: (source: string, zone?: DecalZone) => void;
  addUpload: (artwork: UploadedArtwork) => void;
  updateDecal: (id: string, patch: Partial<Omit<DecalLayer, "id" | "source">>) => void;
  removeDecal: (id: string) => void;
  selectDecal: (id: string | null) => void;

  setTint: (zone: keyof TintLayer, level: TintLevel) => void;
  setAllTint: (level: TintLevel) => void;
  setEnvironment: (environment: EnvironmentId) => void;

  loadConfig: (config: StudioConfig) => void;
  reset: () => void;
  saveDesign: (name: string) => void;
  deleteDesign: (id: string) => void;
}

const toggle = (list: PanelId[], id: PanelId) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

let decalSerial = 0;
const nextDecalId = () => `decal-${Date.now().toString(36)}-${(decalSerial++).toString(36)}`;

const releaseUploads = (uploads: Record<string, UploadedArtwork>) => {
  for (const upload of Object.values(uploads)) URL.revokeObjectURL(upload.url);
};

export const useStudio = create<StudioState>()(
  persist(
    (set, get) => ({
      config: createDefaultConfig(),
      saved: [],

      tab: "paint",
      viewMode: "final",
      hoveredPanel: null,
      selectedDecal: null,
      uploads: {},
      camera: { view: getVehicle(createDefaultConfig().vehicle).defaultView, nonce: 0 },
      nudge: { action: "left", nonce: 0 },
      quality: "high",
      sceneReady: false,
      progress: 0,
      captureNonce: 0,

      setTab: (tab) => set({ tab, hoveredPanel: null }),
      setViewMode: (viewMode) => set({ viewMode }),
      setHoveredPanel: (hoveredPanel) => {
        if (get().hoveredPanel !== hoveredPanel) set({ hoveredPanel });
      },
      setView: (view) => set((state) => ({ camera: { view, nonce: state.camera.nonce + 1 } })),
      nudgeCamera: (action) => set((state) => ({ nudge: { action, nonce: state.nudge.nonce + 1 } })),
      setQuality: (quality) => set({ quality }),
      setSceneReady: (sceneReady) => set({ sceneReady }),
      requestCapture: () => set((state) => ({ captureNonce: state.captureNonce + 1 })),

      setPaint: (color, finish) =>
        set((state) => ({ config: { ...state.config, paint: { color, finish: finish ?? state.config.paint.finish } } })),
      setPaintFinish: (finish) => set((state) => ({ config: { ...state.config, paint: { ...state.config.paint, finish } } })),

      setPpfEnabled: (enabled) => set((state) => ({ config: { ...state.config, ppf: { ...state.config.ppf, enabled } } })),
      setPpfFilm: (film) => set((state) => ({ config: { ...state.config, ppf: { ...state.config.ppf, film, enabled: true } } })),
      setPpfColour: (color, colorFinish) =>
        set((state) => ({ config: { ...state.config, ppf: { ...state.config.ppf, color, colorFinish, film: "colour", enabled: true } } })),
      setPpfPanels: (panels) =>
        set((state) => ({ config: { ...state.config, ppf: { ...state.config.ppf, panels: [...panels], enabled: true } } })),
      togglePpfPanel: (panel) =>
        set((state) => ({
          config: { ...state.config, ppf: { ...state.config.ppf, panels: toggle(state.config.ppf.panels, panel), enabled: true } },
        })),

      setWrapEnabled: (enabled) => set((state) => ({ config: { ...state.config, wrap: { ...state.config.wrap, enabled } } })),
      setWrapColour: (color, finish) =>
        set((state) => ({
          config: { ...state.config, wrap: { ...state.config.wrap, color, finish: finish ?? state.config.wrap.finish, enabled: true } },
        })),
      setWrapFinish: (finish) => set((state) => ({ config: { ...state.config, wrap: { ...state.config.wrap, finish, enabled: true } } })),
      setWrapPanels: (panels) =>
        set((state) => ({ config: { ...state.config, wrap: { ...state.config.wrap, panels: [...panels], enabled: true } } })),
      toggleWrapPanel: (panel) =>
        set((state) => ({
          config: { ...state.config, wrap: { ...state.config.wrap, panels: toggle(state.config.wrap.panels, panel), enabled: true } },
        })),

      setStripes: (patch) => set((state) => ({ config: { ...state.config, stripes: { ...state.config.stripes, ...patch } } })),

      addDecal: (source, zone = "hood") => {
        const state = get();
        const preset = getDecalPreset(source);
        if (!preset || state.config.decals.length >= MAX_DECALS) return;
        const decal: DecalLayer = {
          id: nextDecalId(),
          source,
          label: preset.label,
          zone,
          x: 0,
          y: 0,
          rotation: 0,
          size: preset.aspect > 2 ? 0.7 : 0.42,
          color: "#f5f6f8",
        };
        set({
          config: { ...state.config, decals: [...state.config.decals, decal] },
          selectedDecal: decal.id,
          camera: { view: getVehicle(state.config.vehicle).decalZones[zone].view, nonce: state.camera.nonce + 1 },
        });
      },
      addUpload: (artwork) => {
        const state = get();
        if (state.config.decals.length >= MAX_DECALS) {
          URL.revokeObjectURL(artwork.url);
          return;
        }
        const decal: DecalLayer = {
          id: nextDecalId(),
          source: "upload",
          label: artwork.name,
          zone: "hood",
          x: 0,
          y: 0,
          rotation: 0,
          size: 0.5,
          color: "#f5f6f8",
        };
        set({
          config: { ...state.config, decals: [...state.config.decals, decal] },
          uploads: { ...state.uploads, [decal.id]: artwork },
          selectedDecal: decal.id,
          camera: { view: getVehicle(state.config.vehicle).decalZones.hood.view, nonce: state.camera.nonce + 1 },
        });
      },
      updateDecal: (id, patch) =>
        set((state) => {
          const vehicle = getVehicle(state.config.vehicle);
          let camera = state.camera;
          const decals = state.config.decals.map((decal) => {
            if (decal.id !== id) return decal;
            const next = { ...decal, ...patch };
            const zone = vehicle.decalZones[next.zone];
            if (patch.zone && patch.zone !== decal.zone) {
              // A decal that changes surface starts again from that surface's centre.
              next.x = 0;
              next.y = 0;
              camera = { view: zone.view, nonce: state.camera.nonce + 1 };
            }
            next.x = clamp(next.x, -zone.range.x, zone.range.x);
            next.y = clamp(next.y, -zone.range.y, zone.range.y);
            next.size = clamp(next.size, 0.12, 1.6);
            next.rotation = clamp(next.rotation, -180, 180);
            return next;
          });
          return { config: { ...state.config, decals }, camera };
        }),
      removeDecal: (id) =>
        set((state) => {
          const uploads = { ...state.uploads };
          if (uploads[id]) {
            URL.revokeObjectURL(uploads[id].url);
            delete uploads[id];
          }
          const decals = state.config.decals.filter((decal) => decal.id !== id);
          return {
            config: { ...state.config, decals },
            uploads,
            selectedDecal: state.selectedDecal === id ? (decals[decals.length - 1]?.id ?? null) : state.selectedDecal,
          };
        }),
      selectDecal: (selectedDecal) => set({ selectedDecal }),

      setTint: (zone, level) => set((state) => ({ config: { ...state.config, tint: { ...state.config.tint, [zone]: level } } })),
      setAllTint: (level) => set((state) => ({ config: { ...state.config, tint: { windshield: level, front: level, rear: level } } })),
      setEnvironment: (environment) => set((state) => ({ config: { ...state.config, environment } })),

      loadConfig: (config) => {
        releaseUploads(get().uploads);
        set({ config: { ...config, decals: config.decals.filter((decal) => decal.source !== "upload") }, uploads: {}, selectedDecal: null });
      },
      reset: () => {
        const state = get();
        releaseUploads(state.uploads);
        const config = createDefaultConfig(state.config.vehicle);
        set({
          config,
          uploads: {},
          selectedDecal: null,
          viewMode: "final",
          camera: { view: getVehicle(config.vehicle).defaultView, nonce: state.camera.nonce + 1 },
        });
      },
      saveDesign: (name) =>
        set((state) => {
          const design: SavedDesign = {
            id: `design-${Date.now().toString(36)}`,
            name: name.trim().slice(0, 40) || "Untitled design",
            savedAt: Date.now(),
            config: { ...state.config, decals: state.config.decals.filter((decal) => decal.source !== "upload") },
          };
          return { saved: [design, ...state.saved].slice(0, 8) };
        }),
      deleteDesign: (id) => set((state) => ({ saved: state.saved.filter((design) => design.id !== id) })),
    }),
    {
      name: "mspeed.studio",
      version: 1,
      // On the server there is nothing to persist to: throwing here makes the middleware run without storage.
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") throw new Error("No storage during server rendering");
        return window.localStorage;
      }),
      // Rehydrated by the studio after mount, so server and first client render agree.
      skipHydration: true,
      partialize: (state) => ({
        config: { ...state.config, decals: state.config.decals.filter((decal) => decal.source !== "upload") },
        saved: state.saved,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as { config?: unknown; saved?: unknown };
        const config = sanitizeConfig(stored.config) ?? current.config;
        const saved = (Array.isArray(stored.saved) ? stored.saved : [])
          .map((entry): SavedDesign | null => {
            if (typeof entry !== "object" || entry === null) return null;
            const design = entry as Partial<SavedDesign>;
            const clean = sanitizeConfig(design.config);
            if (!clean || typeof design.id !== "string") return null;
            return {
              id: design.id,
              name: typeof design.name === "string" ? design.name.slice(0, 40) : "Untitled design",
              savedAt: typeof design.savedAt === "number" ? design.savedAt : 0,
              config: clean,
            };
          })
          .filter((entry): entry is SavedDesign => entry !== null)
          .slice(0, 8);
        return { ...current, config, saved };
      },
    },
  ),
);

/** The vehicle currently on the turntable. */
export const useVehicle = () => getVehicle(useStudio((state) => state.config.vehicle));

import type { Quality } from "../store/studio-store";

/** A first guess at what the device can render comfortably. */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return "medium";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const handheld = window.matchMedia("(pointer: coarse)").matches && Math.min(window.screen.width, window.screen.height) < 820;
  if (handheld) return cores >= 8 && memory >= 6 ? "medium" : "low";
  return cores <= 4 || memory < 4 ? "medium" : "high";
}

/** Whether this browser can create the WebGL 2 context the studio needs. */
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** The site's display typeface, as resolved by next/font. */
export const displayFontFamily = () => {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim();
  return family || "Arial, sans-serif";
};

export const PREVIEW_DISCLAIMER = "Illustrative preview. Actual colours, materials, coverage and pricing are confirmed by MSpeed.";

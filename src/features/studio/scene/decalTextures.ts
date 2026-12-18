import * as THREE from "three";
import { getDecalPreset } from "../config/graphics";
import type { DecalLayer } from "../types";

export interface DecalArt {
  texture: THREE.Texture;
  aspect: number;
  /** Single-colour artwork is drawn in white and tinted in the shader. */
  tinted: boolean;
}

const LONG_EDGE = 1024;
/** Transparent margin around the artwork so it never touches the texture edge. */
const MARGIN = 0.04;

const finish = (texture: THREE.Texture) => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
};

const canvasFor = (aspect: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = aspect >= 1 ? LONG_EDGE : Math.round(LONG_EDGE * aspect);
  canvas.height = aspect >= 1 ? Math.round(LONG_EDGE / aspect) : LONG_EDGE;
  return canvas;
};

/**
 * Holds decal artwork as GPU textures: procedural presets are drawn once and
 * cached, uploads are rasterised from a local object URL. Nothing here ever
 * leaves the browser.
 */
export class DecalLibrary {
  private readonly presets = new Map<string, DecalArt>();
  private readonly uploads = new Map<string, DecalArt & { url: string }>();
  private fontFamily = "Arial, sans-serif";

  constructor(private readonly onChange: () => void) {}

  /** Call once the page's fonts are available, so lettering uses the brand face. */
  setFont(family: string) {
    if (family === this.fontFamily) return;
    this.fontFamily = family;
    for (const art of this.presets.values()) art.texture.dispose();
    this.presets.clear();
    this.onChange();
  }

  private preset(id: string): DecalArt | null {
    const cached = this.presets.get(id);
    if (cached) return cached;
    const definition = getDecalPreset(id);
    if (!definition) return null;
    const canvas = canvasFor(definition.aspect);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const mx = canvas.width * MARGIN;
    const my = canvas.height * MARGIN;
    ctx.translate(mx, my);
    definition.draw(ctx, canvas.width - mx * 2, canvas.height - my * 2, this.fontFamily);
    const art: DecalArt = { texture: finish(new THREE.CanvasTexture(canvas)), aspect: definition.aspect, tinted: true };
    this.presets.set(id, art);
    return art;
  }

  /** Makes sure the uploads on hand match the ones the configuration refers to. */
  syncUploads(uploads: Record<string, { url: string; aspect: number }>) {
    for (const [id, art] of this.uploads) {
      if (uploads[id]?.url !== art.url) {
        art.texture.dispose();
        this.uploads.delete(id);
      }
    }
    for (const [id, upload] of Object.entries(uploads)) {
      if (this.uploads.has(id)) continue;
      const placeholder = new THREE.Texture();
      const art = { texture: placeholder, aspect: upload.aspect, tinted: false, url: upload.url };
      this.uploads.set(id, art);
      const image = new Image();
      image.onload = () => {
        if (this.uploads.get(id) !== art) return;
        // Redrawn to a canvas: caps the size and flattens vector artwork.
        const canvas = canvasFor(upload.aspect);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const mx = canvas.width * MARGIN;
        const my = canvas.height * MARGIN;
        ctx.drawImage(image, mx, my, canvas.width - mx * 2, canvas.height - my * 2);
        art.texture = finish(new THREE.CanvasTexture(canvas));
        placeholder.dispose();
        this.onChange();
      };
      image.src = upload.url;
    }
  }

  get = (decal: DecalLayer): DecalArt | null => {
    if (decal.source === "upload") {
      const art = this.uploads.get(decal.id);
      return art && art.texture.image ? art : null;
    }
    return this.preset(decal.source);
  };

  dispose() {
    for (const art of this.presets.values()) art.texture.dispose();
    for (const art of this.uploads.values()) art.texture.dispose();
    this.presets.clear();
    this.uploads.clear();
  }
}

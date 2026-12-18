import type { Hex, StripeId } from "../types";

export interface StripePreset {
  id: StripeId;
  label: string;
  hint: string;
}

/** Stripe geometry lives in the paint shader (see scene/bodyMaterial.ts). */
export const stripePresets: StripePreset[] = [
  { id: "none", label: "None", hint: "No stripes." },
  { id: "dual", label: "Twin", hint: "Two stripes, nose to tail." },
  { id: "single", label: "Centre", hint: "One wide stripe with pinstripes." },
  { id: "offset", label: "Offset", hint: "One stripe, set off-centre." },
  { id: "side", label: "Side", hint: "A stripe along each flank." },
];

export const graphicColours: { name: string; color: Hex }[] = [
  { name: "White", color: "#f5f6f8" },
  { name: "Black", color: "#0a0b0e" },
  { name: "Electric Blue", color: "#326bdf" },
  { name: "Silver", color: "#b4bac4" },
  { name: "Lane Yellow", color: "#f2c53d" },
  { name: "Signal Red", color: "#c4141d" },
];

export interface DecalPreset {
  id: string;
  label: string;
  /** Width / height of the artwork. */
  aspect: number;
  /** Draws the artwork in white on a transparent canvas; colour is applied in the shader. */
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, fontFamily: string) => void;
}

const hexPath = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
};

/** Original artwork, drawn procedurally so there are no third-party assets. */
export const decalPresets: DecalPreset[] = [
  {
    id: "roundel",
    label: "Roundel 16",
    aspect: 1,
    draw(ctx, w, h, font) {
      const r = Math.min(w, h) / 2;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r * 0.86, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.font = `italic 800 ${r * 1.02}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("16", w / 2 - r * 0.03, h / 2 + r * 0.05);
      ctx.globalCompositeOperation = "source-over";
    },
  },
  {
    id: "wordmark",
    label: "MSpeed",
    aspect: 4.2,
    draw(ctx, w, h, font) {
      ctx.fillStyle = "#fff";
      ctx.font = `italic 800 ${h * 0.82}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("MSPEED", w / 2, h * 0.54, w * 0.96);
    },
  },
  {
    id: "chevrons",
    label: "Chevrons",
    aspect: 1.6,
    draw(ctx, w, h) {
      ctx.fillStyle = "#fff";
      const bar = w * 0.17;
      for (let i = 0; i < 3; i++) {
        const x = w * 0.06 + i * (bar * 1.55);
        ctx.globalAlpha = 1 - i * 0.26;
        ctx.beginPath();
        ctx.moveTo(x, h * 0.06);
        ctx.lineTo(x + bar, h * 0.06);
        ctx.lineTo(x + bar + w * 0.24, h * 0.5);
        ctx.lineTo(x + bar, h * 0.94);
        ctx.lineTo(x, h * 0.94);
        ctx.lineTo(x + w * 0.24, h * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  },
  {
    id: "hex",
    label: "Hex cluster",
    aspect: 1.5,
    draw(ctx, w, h) {
      const r = h * 0.3;
      const dx = r * Math.sqrt(3);
      ctx.strokeStyle = "#fff";
      ctx.fillStyle = "#fff";
      ctx.lineWidth = r * 0.13;
      ctx.lineJoin = "miter";
      const cells: [number, number, boolean][] = [
        [w / 2 - dx, h * 0.36, false],
        [w / 2, h * 0.36, true],
        [w / 2 + dx, h * 0.36, false],
        [w / 2 - dx / 2, h * 0.36 + r * 1.5, false],
        [w / 2 + dx / 2, h * 0.36 + r * 1.5, true],
      ];
      for (const [cx, cy, solid] of cells) {
        hexPath(ctx, cx, cy, r * 0.88);
        if (solid) ctx.fill();
        else ctx.stroke();
      }
    },
  },
  {
    id: "checker",
    label: "Chequer",
    aspect: 3,
    draw(ctx, w, h) {
      const rows = 3;
      const cell = h / rows;
      const cols = Math.floor(w / cell);
      ctx.fillStyle = "#fff";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if ((x + y) % 2 === 0) {
            ctx.globalAlpha = Math.min(1, 1.25 - x / cols);
            ctx.fillRect(x * cell, y * cell, cell, cell);
          }
        }
      }
      ctx.globalAlpha = 1;
    },
  },
  {
    id: "speedlines",
    label: "Speed lines",
    aspect: 3.4,
    draw(ctx, w, h) {
      ctx.fillStyle = "#fff";
      const lines = [0.16, 0.36, 0.56, 0.76];
      lines.forEach((y, i) => {
        const start = w * (0.02 + i * 0.07);
        const skew = h * 0.22;
        const thickness = h * (0.13 - i * 0.012);
        ctx.beginPath();
        ctx.moveTo(start + skew, h * y);
        ctx.lineTo(w * (0.98 - i * 0.04), h * y);
        ctx.lineTo(w * (0.98 - i * 0.04) - skew, h * y + thickness);
        ctx.lineTo(start, h * y + thickness);
        ctx.closePath();
        ctx.fill();
      });
    },
  },
];

export const getDecalPreset = (id: string) => decalPresets.find((preset) => preset.id === id);

export const MAX_DECALS = 3;
/** Uploads are read locally and never leave the browser. */
export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;
export const UPLOAD_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

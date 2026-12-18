"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { PREVIEW_DISCLAIMER, displayFontFamily } from "../lib/device";
import { summarize } from "../lib/summary";
import { useStudio } from "../store/studio-store";
import { getVehicle } from "../vehicles";

const LONG_EDGE = 2400;

/**
 * Renders the current frame at print-friendly resolution and saves it as a
 * PNG, with the configuration and the disclaimer set into the image so the
 * picture still explains itself after it has been forwarded.
 */
export function Capture() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const nonce = useStudio((state) => state.captureNonce);
  const handled = useRef(nonce);

  useEffect(() => {
    if (nonce === handled.current) return;
    handled.current = nonce;

    const ratio = gl.getPixelRatio();
    const boosted = Math.min(4, Math.max(ratio, LONG_EDGE / Math.max(size.width, size.height)));
    gl.setPixelRatio(boosted);
    gl.render(scene, camera);

    const source = gl.domElement;
    const output = document.createElement("canvas");
    output.width = source.width;
    output.height = source.height;
    const ctx = output.getContext("2d");
    if (ctx) ctx.drawImage(source, 0, 0);

    gl.setPixelRatio(ratio);
    invalidate();
    if (!ctx) return;

    const { config } = useStudio.getState();
    const summary = summarize(config, getVehicle(config.vehicle));
    const w = output.width;
    const h = output.height;
    const unit = Math.max(w, h) / 100;
    const family = displayFontFamily();

    const shade = ctx.createLinearGradient(0, h - unit * 16, 0, h);
    shade.addColorStop(0, "rgba(7,15,32,0)");
    shade.addColorStop(1, "rgba(7,15,32,0.88)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, h - unit * 16, w, unit * 16);

    const left = unit * 3;
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "alphabetic";
    ctx.font = `italic 800 ${unit * 2.1}px ${family}`;
    ctx.fillText(`${site.name.toUpperCase()} DESIGN STUDIO`, left, h - unit * 6.6);
    ctx.font = `500 ${unit * 1.25}px ${family}`;
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    const detail = [summary.paint, summary.ppf === "None selected" ? null : `PPF: ${summary.ppf}`, summary.wrap ? `Wrap: ${summary.wrap}` : null]
      .filter(Boolean)
      .join("   ·   ");
    ctx.fillText(detail, left, h - unit * 4.4, w - left * 2);
    ctx.font = `400 ${unit * 1.05}px ${family}`;
    ctx.fillStyle = "rgba(255,255,255,0.66)";
    ctx.fillText(PREVIEW_DISCLAIMER, left, h - unit * 2.5, w - left * 2);

    output.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "mspeed-design-studio.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/png");
  }, [nonce, gl, scene, camera, size, invalidate]);

  return null;
}

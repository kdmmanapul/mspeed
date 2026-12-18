"use client";

import manifest from "./image-manifest.json";

const largest: Record<string, number> = manifest.images;

/**
 * Points next/image at a file that was prepared beforehand, so the server never
 * resizes a picture (see scripts/size-images.mjs for why).
 *
 * `src` is the address Next gives an imported picture, such as
 * /_next/static/media/studio-bay.1a2b3c.jpg. The answer is /img/studio-bay-1080.webp,
 * or the picture's largest file when a wider one is asked for. A picture that
 * has not been prepared is served as it is, so nothing ever breaks: run
 * `npm run build:sizes` to prepare it.
 */
export default function preparedImage({ src, width }: { src: string; width: number }) {
  const name = src.slice(src.lastIndexOf("/") + 1).split(".")[0];
  const full = largest[name];
  return full ? `/img/${name}-${Math.min(width, full)}.webp` : src;
}

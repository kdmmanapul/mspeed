/**
 * Photo pipeline: derives the web-ready crops in src/assets/images from the
 * source photographs in assets-src/photos. next/image then serves AVIF/WebP.
 *
 * Usage: npm run build:images
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "assets-src/photos/official");
const OUT = path.join(ROOT, "src/assets/images");

const lineup = path.join(SRC, "mspeed-studio-lineup.jpg");

/** Crops avoid the logo lock-up that is baked into the middle of the source. */
const brandCrops = [
  { out: "brand/studio-lineup-wide.jpg", extract: { left: 0, top: 0, width: 4096, height: 1640 }, width: 3200 },
  { out: "brand/studio-lineup-tall.jpg", extract: { left: 1500, top: 0, width: 1500, height: 1640 }, width: 1500 },
  { out: "brand/studio-detail-splitter.jpg", extract: { left: 0, top: 2480, width: 1840, height: 1607 }, width: 1840 },
];

for (const crop of brandCrops) {
  const target = path.join(OUT, crop.out);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  await sharp(lineup).extract(crop.extract).resize({ width: crop.width }).jpeg({ quality: 88, mozjpeg: true }).toFile(target);
  console.log("wrote", crop.out);
}

for (const file of fs.readdirSync(SRC).filter((f) => f.startsWith("instagram-"))) {
  const target = path.join(OUT, "projects", file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  await sharp(path.join(SRC, file)).jpeg({ quality: 90, mozjpeg: true }).toFile(target);
  console.log("wrote", path.join("projects", file));
}

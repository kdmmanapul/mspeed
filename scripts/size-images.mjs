/**
 * Prepares every picture on the site in every width a browser may ask for.
 *
 * The Next.js image optimiser would otherwise resize pictures on the server at
 * the first request for each size. That work needs more memory than a small
 * host has (it passed 512 MB on Render), so the optimiser is switched off in
 * next.config.ts and src/lib/image-loader.ts points next/image at these files.
 *
 *   in   src/assets/images/**   (photo crops and Design Studio stills)
 *   out  public/img/<name>-<width>.webp
 *        src/lib/image-manifest.json   (the widths, and each picture's largest file)
 *
 * Run it after adding or changing a picture, and commit what it writes:
 *
 *   npm run build:sizes
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src/assets/images");
const OUT = path.join(ROOT, "public/img");
const MANIFEST = path.join(ROOT, "src/lib/image-manifest.json");

/** next/image chooses from these two lists. Small ones serve thumbnails, the rest full-width pictures. */
const IMAGE_SIZES = [256, 384];
const DEVICE_SIZES = [640, 828, 1080, 1440, 1920, 2560, 3200];
const WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES];
const LARGEST = WIDTHS[WIDTHS.length - 1];

function sources(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return /\.(jpe?g|png)$/i.test(entry.name) ? [full] : [];
  });
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const images = {};
let files = 0;
let bytes = 0;

for (const file of sources(SRC).sort()) {
  const name = path.basename(file, path.extname(file));
  // The loader finds a picture by its file name alone, so names must be unique and free of dots.
  if (name.includes(".")) throw new Error(`Rename ${file}: a picture's name cannot contain a dot.`);
  if (images[name]) throw new Error(`Two pictures are called "${name}". Rename one of them.`);

  const { width } = await sharp(file).metadata();
  const largest = Math.min(width, LARGEST);
  images[name] = largest;

  for (const size of new Set([...WIDTHS.filter((candidate) => candidate < largest), largest])) {
    const target = path.join(OUT, `${name}-${size}.webp`);
    const info = await sharp(file).resize({ width: size, withoutEnlargement: true }).webp({ quality: 82, effort: 5, smartSubsample: true }).toFile(target);
    files += 1;
    bytes += info.size;
  }
}

fs.writeFileSync(MANIFEST, JSON.stringify({ imageSizes: IMAGE_SIZES, deviceSizes: DEVICE_SIZES, images }, null, 2) + "\n");
console.log(`${Object.keys(images).length} pictures, ${files} files, ${(bytes / 1024 / 1024).toFixed(1)} MB in public/img`);

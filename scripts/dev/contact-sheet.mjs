// Development aid: tiles every image in a folder into one labelled sheet.
// usage: node scripts/dev/contact-sheet.mjs <dir> <out.jpg> [cols] [tileWidth]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [, , dir, out, cols = "6", tile = "300"] = process.argv;
const C = Number(cols);
const T = Number(tile);
const TH = Math.round(T * 0.68);
const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
const comps = [];
for (let i = 0; i < files.length; i++) {
  try {
    const img = await sharp(path.join(dir, files[i])).resize(T, TH, { fit: "cover" }).toBuffer();
    const label = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="18"><rect width="${T}" height="18" fill="#000"/><text x="4" y="13" font-family="monospace" font-size="12" fill="#fff">${files[i].replace(/&/g, "")}</text></svg>`,
    );
    const left = (i % C) * (T + 4);
    const top = Math.floor(i / C) * (TH + 22);
    comps.push({ input: img, left, top }, { input: label, left, top: top + TH });
  } catch {
    console.log("unreadable", files[i]);
  }
}
const rows = Math.ceil(files.length / C);
await sharp({ create: { width: C * (T + 4), height: rows * (TH + 22), channels: 3, background: "#222" } })
  .composite(comps)
  .jpeg({ quality: 82 })
  .toFile(out);
console.log("sheet", out, files.length);

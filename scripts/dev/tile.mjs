// Development aid: slices a tall full-page screenshot into side-by-side columns so it can be read at a glance.
// usage: node scripts/dev/tile.mjs <in.png> <out.jpg> [segmentHeight=2000] [columnWidth=620]
import sharp from "sharp";

const [, , input, output, seg = "2000", colW = "620"] = process.argv;
const meta = await sharp(input).metadata();
const H = Number(seg);
const W = Number(colW);
const scale = W / meta.width;
const count = Math.ceil(meta.height / H);
const tiles = [];
for (let i = 0; i < count; i++) {
  const height = Math.min(H, meta.height - i * H);
  const buffer = await sharp(input).extract({ left: 0, top: i * H, width: meta.width, height }).resize({ width: W }).toBuffer();
  tiles.push({ input: buffer, left: i * (W + 12), top: 0 });
}
await sharp({ create: { width: count * (W + 12) - 12, height: Math.round(H * scale), channels: 3, background: "#ff00aa" } })
  .composite(tiles)
  .jpeg({ quality: 82 })
  .toFile(output);
console.log("tiled", output, count);

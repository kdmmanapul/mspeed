import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const [, , file, outDir] = process.argv;
const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(file);
const texs = doc.getRoot().listTextures();
const usage = new Map();
for (const m of doc.getRoot().listMaterials()) {
  const slots = { base: m.getBaseColorTexture(), normal: m.getNormalTexture(), orm: m.getMetallicRoughnessTexture(), ao: m.getOcclusionTexture(), em: m.getEmissiveTexture() };
  for (const ext of m.listExtensions()) for (const k of ["getClearcoatNormalTexture", "getClearcoatTexture", "getClearcoatRoughnessTexture", "getIridescenceThicknessTexture", "getIridescenceTexture", "getTransmissionTexture"]) if (ext[k]) slots[`${ext.extensionName}.${k}`] = ext[k]();
  for (const [slot, t] of Object.entries(slots)) if (t) { const i = texs.indexOf(t); usage.set(i, [...(usage.get(i) ?? []), `${m.getName() || "(unnamed)"}:${slot}`]); }
}
const tiles = [];
for (let i = 0; i < texs.length; i++) {
  const buf = Buffer.from(texs[i].getImage());
  fs.writeFileSync(path.join(outDir, `tex${i}.png`), buf);
  console.log(i, texs[i].getSize().join("x"), (usage.get(i) ?? []).join(", "));
  tiles.push(await sharp(buf).resize(256, 256, { fit: "contain", background: "#888" }).flatten({ background: "#888" }).png().toBuffer());
}
const cols = 5, rows = Math.ceil(tiles.length / cols);
await sharp({ create: { width: cols * 260, height: rows * 260, channels: 3, background: "#333" } })
  .composite(tiles.map((input, i) => ({ input, left: (i % cols) * 260 + 2, top: Math.floor(i / cols) * 260 + 2 })))
  .png().toFile(path.join(outDir, "sheet.png"));

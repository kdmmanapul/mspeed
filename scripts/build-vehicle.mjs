/**
 * Vehicle asset pipeline: Concept GT
 * -----------------------------------------------------------------------------
 * Turns the source model (Khronos "Car Concept", CC-BY 4.0, see
 * assets-src/vehicles/concept-gt/LICENSE.md) into the optimised GLB the studio
 * loads at runtime.
 *
 *   1. Cuts the single-piece front and rear clamshells into real body panels
 *      (hood, bumpers, fenders, quarters, rear deck) with clean, clipped edges.
 *   2. Tags every mesh with a role in `extras` (→ three.js `userData`) so the
 *      configurator never depends on source mesh names.
 *   3. Removes third-party logos (plate, tyre sidewalls) that the model licence
 *      excludes, and swaps in neutral / MSpeed-owned replacements.
 *   4. Welds, prunes, converts textures to WebP and applies Meshopt compression.
 *
 * Usage:  npm run build:vehicle
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "assets-src/vehicles/concept-gt/CarConcept.glb");
const OUT = path.join(ROOT, "public/models/concept-gt.glb");

/* ------------------------------------------------------------------ helpers */

const SEMANTICS = ["POSITION", "NORMAL", "TANGENT", "TEXCOORD_0"];

/** Expands a primitive into a triangle soup of interleaved vertex rows. */
function toSoup(prim, worldMatrix) {
  const layout = [];
  let stride = 0;
  for (const semantic of SEMANTICS) {
    const accessor = prim.getAttribute(semantic);
    if (!accessor) continue;
    layout.push({ semantic, size: accessor.getElementSize(), offset: stride, accessor });
    stride += accessor.getElementSize();
  }
  const indices = prim.getIndices();
  const count = indices ? indices.getCount() : prim.getAttribute("POSITION").getCount();
  const rows = [];
  const el = [];
  for (let i = 0; i < count; i++) {
    const vi = indices ? indices.getScalar(i) : i;
    const row = new Float32Array(stride);
    for (const { size, offset, accessor } of layout) {
      accessor.getElement(vi, el);
      for (let c = 0; c < size; c++) row[offset + c] = el[c];
    }
    rows.push(row);
  }
  const tris = [];
  for (let i = 0; i < rows.length; i += 3) tris.push([rows[i], rows[i + 1], rows[i + 2]]);
  return { layout, stride, tris, worldMatrix };
}

/** World-space position of a vertex row (cut functions are authored in car space). */
function worldOf(row, m) {
  const x = row[0], y = row[1], z = row[2];
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function lerpRow(a, b, t, layout) {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * t;
  for (const { semantic, offset } of layout) {
    if (semantic !== "NORMAL" && semantic !== "TANGENT") continue;
    const len = Math.hypot(out[offset], out[offset + 1], out[offset + 2]) || 1;
    out[offset] /= len; out[offset + 1] /= len; out[offset + 2] /= len;
    if (semantic === "TANGENT") out[offset + 3] = a[offset + 3];
  }
  return out;
}

/**
 * Clips a triangle soup against the implicit surface f(p) = 0.
 * Returns [inside (f >= 0), outside (f < 0)]; triangles that straddle the
 * surface are split so the cut edge is clean rather than stair-stepped.
 */
function cut(soup, f) {
  const inside = [];
  const outside = [];
  const { layout, worldMatrix } = soup;
  for (const tri of soup.tris) {
    const d = tri.map((row) => f(worldOf(row, worldMatrix)));
    const pos = d.map((v) => v >= 0);
    const n = pos.filter(Boolean).length;
    if (n === 3) { inside.push(tri); continue; }
    if (n === 0) { outside.push(tri); continue; }
    // Rotate so that vertex 0 is the one alone on its side.
    const lone = n === 1 ? pos.indexOf(true) : pos.indexOf(false);
    const [a, b, c] = [tri[lone], tri[(lone + 1) % 3], tri[(lone + 2) % 3]];
    const [da, db, dc] = [d[lone], d[(lone + 1) % 3], d[(lone + 2) % 3]];
    const ab = lerpRow(a, b, da / (da - db), layout);
    const ac = lerpRow(a, c, da / (da - dc), layout);
    const single = [[a, ab, ac]];
    const pair = [[ab, b, c], [ab, c, ac]];
    if (n === 1) { inside.push(...single); outside.push(...pair); }
    else { outside.push(...single); inside.push(...pair); }
  }
  return [{ ...soup, tris: inside }, { ...soup, tris: outside }];
}

const merge = (...soups) => ({ ...soups[0], tris: soups.flatMap((s) => s.tris) });

/** Writes a soup back as a mesh on a new child node of `parent`. */
function emit(doc, buffer, parent, soup, name, material, extras) {
  if (soup.tris.length === 0) {
    console.warn(`  ! ${name}: empty region, skipped`);
    return null;
  }
  const vertexCount = soup.tris.length * 3;
  const prim = doc.createPrimitive().setMaterial(material);
  for (const { semantic, size, offset } of soup.layout) {
    const array = new Float32Array(vertexCount * size);
    let i = 0;
    for (const tri of soup.tris) for (const row of tri) for (let c = 0; c < size; c++) array[i++] = row[offset + c];
    const type = size === 2 ? "VEC2" : size === 3 ? "VEC3" : "VEC4";
    prim.setAttribute(semantic, doc.createAccessor().setType(type).setArray(array).setBuffer(buffer));
  }
  // Roles live on the mesh: quantisation may re-parent meshes under new nodes.
  const mesh = doc.createMesh(name).addPrimitive(prim).setExtras(extras);
  const node = doc.createNode(name).setMesh(mesh);
  parent.addChild(node);
  console.log(`  + ${name.padEnd(22)} ${String(soup.tris.length).padStart(6)} tris`);
  return node;
}

/* --------------------------------------------------------------------- main */

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

console.log(`Reading ${path.relative(ROOT, SRC)}`);
const doc = await io.read(SRC);
const root = doc.getRoot();
const buffer = root.listBuffers()[0];

const node = (name) => {
  const found = root.listNodes().find((n) => n.getName() === name);
  if (!found) throw new Error(`Source node not found: ${name}`);
  return found;
};

// Material variants are replaced by the studio's own paint system.
root.listExtensionsUsed().find((e) => e.extensionName === "KHR_materials_variants")?.dispose();

const sourcePaint = root.listMaterials().find((m) => m.getName() === "Paint 1 Carmine");
const flakeNormal = sourcePaint.getNormalTexture();
flakeNormal.setName("paint-flakes");

/** Placeholder materials: the runtime swaps these for the layered paint shader. */
const paintMaterial = doc.createMaterial("BodyPaint")
  .setBaseColorFactor([0.09, 0.23, 0.51, 1]).setMetallicFactor(0.6).setRoughnessFactor(0.3)
  .setNormalTexture(flakeNormal).setDoubleSided(true);
paintMaterial.getNormalTextureInfo().copy(sourcePaint.getNormalTextureInfo());
const accentMaterial = doc.createMaterial("BodyAccent")
  .setBaseColorFactor([0.03, 0.03, 0.035, 1]).setMetallicFactor(0.4).setRoughnessFactor(0.35).setDoubleSided(true);

const panelExtras = (panel, base = "paint") => ({ role: "panel", panel, base });
const materialFor = (base) => (base === "paint" ? paintMaterial : accentMaterial);

/** Splits `sourceName` into regions; `plan(soup)` returns [{ id, base, soup }]. */
function splitNode(sourceName, plan) {
  const source = node(sourceName);
  console.log(`Cutting ${sourceName}`);
  const prims = source.getMesh().listPrimitives();
  const soup = merge(...prims.map((p) => toSoup(p, source.getWorldMatrix())));
  for (const region of plan(soup)) {
    const base = region.base ?? "paint";
    emit(doc, buffer, source, region.soup, `panel_${region.id}_${sourceName}`, materialFor(base), panelExtras(region.id, base));
  }
  source.setMesh(null);
}

/** Attaches a role to a mesh (surfaced at runtime as `mesh.userData`). */
function tag(sourceName, extras) {
  const mesh = node(sourceName).getMesh();
  if (mesh.listPrimitives().length !== 1) throw new Error(`${sourceName}: tagged meshes must have one primitive`);
  mesh.setExtras(extras).setName(sourceName);
}

/** Tags an existing mesh node as a whole panel. */
function tagPanel(sourceName, id, base = "paint") {
  const n = node(sourceName);
  tag(sourceName, panelExtras(id, base));
  for (const prim of n.getMesh().listPrimitives()) prim.setMaterial(materialFor(base));
  n.setName(`panel_${id}_${sourceName}`);
}

const X = 0, Y = 1, Z = 2;
const leftOf = ([x]) => x; // +x is the vehicle's left-hand side

/* Front clamshell → hood, front bumper, front fenders ---------------------- */
// Hood shut-line: a V that widens from the nose towards the base of the screen.
const hoodEdge = (z) => {
  const t = Math.min(1, Math.max(0, (2.32 - z) / (2.32 - 1.25)));
  return 0.3 + (0.9 - 0.3) * t;
};
splitNode("BodyHood", (soup) => {
  const [upper, lower] = cut(soup, (p) => p[Y] - 0.585);
  const [bumper, archLower] = cut(lower, (p) => p[Z] - 1.8);
  const [hood, shoulders] = cut(upper, (p) => hoodEdge(p[Z]) - Math.abs(p[X]));
  const [fenderL, fenderR] = cut(merge(shoulders, archLower), leftOf);
  return [
    { id: "hood", soup: hood },
    { id: "bumper_front", soup: bumper },
    { id: "fender_fl", soup: fenderL },
    { id: "fender_fr", soup: fenderR },
  ];
});

/* Pillar mesh → A-pillars / roof rails + the trailing half of each fender ---- */
splitNode("BodyPillars", (soup) => {
  const [rails, lower] = cut(soup, (p) => p[Y] - 0.86);
  const [fenderL, fenderR] = cut(lower, leftOf);
  return [
    { id: "pillars", soup: rails },
    { id: "fender_fl", soup: fenderL },
    { id: "fender_fr", soup: fenderR },
  ];
});

/* Rear clamshell → rear deck, rear bumper, rear quarters -------------------- */
splitNode("BodyRearPanelsColor1", (soup) => {
  const [upper, lower] = cut(soup, (p) => p[Y] - 0.72);
  const [archLower, bumper] = cut(lower, (p) => p[Z] + 1.66);
  const [haunch, tail] = cut(upper, (p) => p[Z] + 1.56);
  const [deck, tailCorners] = cut(tail, (p) => 0.78 - Math.abs(p[X]));
  const [quarterL, quarterR] = cut(merge(haunch, tailCorners, archLower), leftOf);
  return [
    { id: "deck", soup: deck },
    { id: "bumper_rear", soup: bumper },
    { id: "quarter_rl", soup: quarterL },
    { id: "quarter_rr", soup: quarterR },
  ];
});

/* Lower accent trim → rocker panels + fixed splitter / diffuser ------------- */
{
  const source = node("BodyPanelsColor2");
  console.log("Cutting BodyPanelsColor2");
  const soup = merge(...source.getMesh().listPrimitives().map((p) => toSoup(p, source.getWorldMatrix())));
  const [front, rest] = cut(soup, (p) => p[Z] - 1.05);
  const [mid, rear] = cut(rest, (p) => p[Z] + 0.95);
  const [rockerL, rockerR] = cut(mid, leftOf);
  emit(doc, buffer, source, rockerL, "panel_rocker_l_BodyPanelsColor2", accentMaterial, panelExtras("rocker_l", "accent"));
  emit(doc, buffer, source, rockerR, "panel_rocker_r_BodyPanelsColor2", accentMaterial, panelExtras("rocker_r", "accent"));
  emit(doc, buffer, source, merge(front, rear), "trim_lower", accentMaterial, { role: "accent" });
  source.setMesh(null);
}

/* Panels that already exist as their own meshes ----------------------------- */
tagPanel("BodyDoorLColor1", "door_l");
tagPanel("BodyDoorRColor1", "door_r");
tagPanel("BodyDoorLColor2", "rocker_l", "accent");
tagPanel("BodyDoorRColor2", "rocker_r", "accent");
tagPanel("BodyDoorLMirrorColor1", "mirror_l");
tagPanel("BodyDoorRMirrorColor1", "mirror_r");
tagPanel("BodyRoofPanel", "roof");
// The louvred panel set into the hood is trim, but it can be wrapped or filmed on its own.
tagPanel("BodyHoodTopgrill", "hood_inlay", "accent");

for (const name of ["BodyDoorLMirrorColor2", "BodyDoorRMirrorColor2", "BodyDoorLHandle02", "BodyDoorRHandle02"]) {
  tag(name, { role: "accent" });
  for (const prim of node(name).getMesh().listPrimitives()) prim.setMaterial(accentMaterial);
}

/* Glass, lights ------------------------------------------------------------- */
const glassZones = {
  BodyWindshield: "windshield",
  BodyDoorLWindow: "front",
  BodyDoorRWindow: "front",
  BodyWindowsRearSides: "rear_quarter",
  BodyRearwindow: "rear",
};
for (const [name, zone] of Object.entries(glassZones)) tag(name, { role: "glass", zone });
tag("BodyHeadlights", { role: "light", light: "head" });
tag("BodyTaillights", { role: "light", light: "tail" });
tag("BodyTurnsignalsRear", { role: "light", light: "signal" });

/* Remove logos excluded from the model licence ------------------------------ */
const logoTexture = root.listMaterials().find((m) => m.getName() === "License").getBaseColorTexture();
for (const material of root.listMaterials()) {
  if (material.getEmissiveTexture() === logoTexture) {
    // The texture only lit the logos; without it the factor alone would make the whole part glow.
    material.setEmissiveTexture(null);
    material.setEmissiveFactor([0, 0, 0]);
  }
}
const plateSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="128" viewBox="0 0 512 128">
  <rect width="512" height="128" fill="#F7F8FA"/>
  <rect x="5" y="5" width="502" height="118" rx="10" fill="none" stroke="#173B82" stroke-width="5"/>
  <text x="256" y="88" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="74" letter-spacing="10" fill="#0D1E3F">MSPEED</text>
</svg>`;
logoTexture.setImage(await sharp(Buffer.from(plateSvg)).png().toBuffer()).setMimeType("image/png").setName("plate");
tag("License Plate", { role: "plate" });

const tyreSide = root.listMaterials().find((m) => m.getName() === "Tireside");
tyreSide.setBaseColorTexture(null).setNormalTexture(null).setBaseColorFactor([0.012, 0.012, 0.014, 1]).setRoughnessFactor(0.62);

/* Optimise ------------------------------------------------------------------ */
// Paint and accent panels never sample the baked AO atlas, so drop its UV set.
for (const mesh of root.listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const m = prim.getMaterial();
    if (m === paintMaterial || m === accentMaterial) prim.setAttribute("TEXCOORD_1", null);
  }
}

await doc.transform(
  prune(),
  dedup(),
  weld(),
  textureCompress({ encoder: sharp, targetFormat: "webp", quality: 88, resize: [1024, 1024] }),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
await io.write(OUT, doc);

const panels = new Map();
let triangles = 0;
for (const n of root.listNodes()) {
  const mesh = n.getMesh();
  if (!mesh) continue;
  const count = mesh.listPrimitives().reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  triangles += count;
  const extras = mesh.getExtras();
  if (extras.role === "panel") panels.set(extras.panel, (panels.get(extras.panel) ?? 0) + count);
}
console.log(`\nWrote ${path.relative(ROOT, OUT)}  ${(fs.statSync(OUT).size / 1024 / 1024).toFixed(2)} MB  ${Math.round(triangles)} triangles`);
console.log(`Panels: ${[...panels.keys()].sort().join(", ")}`);

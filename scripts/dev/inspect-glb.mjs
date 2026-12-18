// Prints the node hierarchy, materials and textures of a GLB (development aid).
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { getBounds } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";

const file = process.argv[2];
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(file);
const root = doc.getRoot();

const fmt = (v) => v.map((n) => n.toFixed(2)).join(",");
function walk(node, depth) {
  const mesh = node.getMesh();
  let info = "";
  if (mesh) {
    const prims = mesh.listPrimitives();
    const tris = prims.reduce((s, p) => s + (p.getIndices()?.getCount() ?? p.getAttribute("POSITION").getCount()) / 3, 0);
    const mats = prims.map((p) => p.getMaterial()?.getName()).join("|");
    const sem = prims[0].listSemantics().join(" ");
    const b = getBounds(node);
    info = `  [tris ${tris} | mat ${mats} | ${sem}] min(${fmt(b.min)}) max(${fmt(b.max)})`;
  }
  console.log(`${"  ".repeat(depth)}${node.getName()}${info} ${JSON.stringify(mesh?.getExtras() ?? {})}`);
  for (const c of node.listChildren()) walk(c, depth + 1);
}
for (const scene of root.listScenes()) {
  const b = getBounds(scene);
  console.log(`SCENE ${scene.getName()} min(${fmt(b.min)}) max(${fmt(b.max)})`);
  for (const n of scene.listChildren()) walk(n, 1);
}
console.log("\nMATERIALS");
for (const m of root.listMaterials()) {
  const ext = m.listExtensions().map((e) => e.extensionName).join(",");
  console.log(
    ` ${m.getName()} | base ${fmt(m.getBaseColorFactor())} | metal ${m.getMetallicFactor()} rough ${m.getRoughnessFactor()} | alpha ${m.getAlphaMode()} ds ${m.getDoubleSided()} | tex: base=${m.getBaseColorTexture()?.getName() ?? "-"} n=${m.getNormalTexture()?.getName() ?? "-"} orm=${m.getMetallicRoughnessTexture()?.getName() ?? "-"} ao=${m.getOcclusionTexture()?.getName() ?? "-"} em=${m.getEmissiveTexture()?.getName() ?? "-"} | ${ext}`
  );
}
console.log("\nTEXTURES");
for (const t of root.listTextures()) {
  console.log(` ${t.getName()} ${t.getMimeType()} ${t.getSize()?.join("x")} ${(t.getImage()?.byteLength / 1024).toFixed(0)}KB uri=${t.getURI()}`);
}
console.log("\nEXTENSIONS", root.listExtensionsUsed().map((e) => e.extensionName).join(", "));

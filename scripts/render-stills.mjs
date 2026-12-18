/**
 * Renders still images from the Design Studio.
 *
 * Every 3D picture on the site (studio teaser, finish and coverage examples,
 * the social card) is produced here from the same scene visitors use at
 * /studio, so the stills can never show something the studio cannot do.
 *
 * Needs a running site and a locally installed Chrome:
 *
 *   npm run dev            (in another terminal)
 *   npm run build:stills   (or: node scripts/render-stills.mjs --only=studio-bay)
 *
 * Options: --base=http://localhost:3000  --only=name,name  --out=dir  --raw
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const options = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((arg) => arg.startsWith("--"))
    .map((arg) => {
      const [key, value = "true"] = arg.slice(2).split("=");
      return [key, value];
    }),
);
const base = options.base ?? "http://localhost:3000";
const outDir = path.resolve(root, options.out ?? "src/assets/images/studio");
const only = options.only ? new Set(options.only.split(",")) : null;

/* Mirrors createDefaultConfig() in src/features/studio/lib/config.ts. */
const FULL_FRONT = ["bumper_front", "hood", "hood_inlay", "fender_fl", "fender_fr", "mirror_l", "mirror_r"];
const PAINTED = ["bumper_front", "hood", "fender_fl", "fender_fr", "mirror_l", "mirror_r", "pillars", "roof", "door_l", "door_r", "quarter_rl", "quarter_rr", "deck", "bumper_rear"];
const COVERAGE = {
  none: [],
  bumper: ["bumper_front", "mirror_l", "mirror_r"],
  "full-front": FULL_FRONT,
  track: [...FULL_FRONT, "rocker_l", "rocker_r", "pillars"],
  "full-body": [...PAINTED, "hood_inlay", "rocker_l", "rocker_r"],
};

const design = (patch = {}) => ({
  v: 1,
  vehicle: "concept-gt",
  paint: { color: "#173b82", finish: "metallic", ...patch.paint },
  wrap: { enabled: false, color: "#08090c", finish: "gloss", panels: ["roof"], ...patch.wrap },
  stripes: { preset: "none", color: "#f5f6f8", width: 1, ...patch.stripes },
  decals: patch.decals ?? [],
  ppf: { enabled: true, film: "clear-gloss", color: "#07080b", colorFinish: "gloss", panels: FULL_FRONT, ...patch.ppf },
  tint: { windshield: 0, front: 35, rear: 20, ...patch.tint },
  environment: patch.environment ?? "bay",
});

const WIDE = { width: 2400, height: 1350 };
const CARD = { width: 1600, height: 1200 };

/** @type {{ name: string, view?: string, mode?: "coverage", bare?: boolean, width: number, height: number, config: object, format?: "jpg" | "png" }[]} */
const shots = [
  /* Studio teaser and poster frames. */
  { name: "studio-bay", view: "front-quarter", ...WIDE, config: design() },
  { name: "studio-bay-rear", view: "rear-quarter", ...WIDE, config: design() },
  { name: "studio-profile", view: "side", ...WIDE, config: design() },

  /* Finishes, same colour and angle so only the surface changes. */
  ...["gloss", "metallic", "pearl", "satin", "matte"].map((finish) => ({
    name: `finish-${finish}`,
    view: "detail",
    ...CARD,
    config: design({ paint: { color: "#173b82", finish }, ppf: { enabled: false }, environment: "softbox" }),
  })),

  /* Paint colours. */
  ...[
    ["pearl-white", "#f2f3f5", "pearl"],
    ["piano-black", "#06070a", "gloss"],
    ["liquid-silver", "#b9bec6", "metallic"],
    ["racing-red", "#b50f18", "gloss"],
  ].map(([name, color, finish]) => ({
    name: `paint-${name}`,
    view: "front-quarter",
    ...CARD,
    config: design({ paint: { color, finish }, ppf: { enabled: false } }),
  })),

  /* Film coverage packages: the diagram, and the same car as it would look. */
  ...Object.keys(COVERAGE)
    .filter((id) => id !== "none")
    .map((id) => ({
      name: `coverage-${id}`,
      view: "front-quarter",
      mode: "coverage",
      ...CARD,
      config: design({ ppf: { panels: COVERAGE[id] }, environment: "softbox" }),
    })),
  { name: "coverage-final", view: "front-quarter", ...CARD, config: design({ environment: "softbox" }) },
  { name: "coverage-top", view: "top", mode: "coverage", ...CARD, config: design({ environment: "softbox" }) },

  /* Matte film over gloss paint: same colour, different surface. */
  { name: "film-clear-gloss", view: "detail", ...CARD, config: design({ paint: { color: "#06070a", finish: "gloss" }, ppf: { film: "clear-gloss", panels: COVERAGE["full-body"] }, environment: "softbox" }) },
  { name: "film-clear-matte", view: "detail", ...CARD, config: design({ paint: { color: "#06070a", finish: "gloss" }, ppf: { film: "clear-matte", panels: COVERAGE["full-body"] }, environment: "softbox" }) },

  /* Window tint. */
  ...[0, 35, 5].map((level) => ({
    name: `tint-${level === 0 ? "clear" : level}`,
    view: "side",
    ...CARD,
    config: design({ paint: { color: "#f2f3f5", finish: "pearl" }, tint: { windshield: 0, front: level, rear: level }, ppf: { enabled: false }, environment: "showroom" }),
  })),

  /* Wrap and graphics. */
  {
    name: "wrap-contrast",
    view: "front-quarter",
    ...CARD,
    config: design({
      paint: { color: "#f2f3f5", finish: "pearl" },
      wrap: { enabled: true, color: "#1a1c20", finish: "carbon", panels: ["roof", "mirror_l", "mirror_r", "pillars", "hood_inlay"] },
      stripes: { preset: "dual", color: "#326bdf", width: 1 },
      ppf: { enabled: false },
    }),
  },
];

const selected = only ? shots.filter((shot) => only.has(shot.name)) : shots;
if (selected.length === 0) {
  console.error("No stills match --only.");
  process.exit(1);
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"],
});

let failures = 0;
for (const shot of selected) {
  const context = await browser.newContext({ viewport: { width: shot.width / 2, height: shot.height / 2 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.on("pageerror", (error) => console.log(`  page error: ${error.message.slice(0, 300)}`));
  const params = new URLSearchParams({
    capture: "1",
    design: Buffer.from(JSON.stringify(shot.config)).toString("base64url"),
  });
  if (shot.view) params.set("view", shot.view);
  if (shot.mode) params.set("mode", shot.mode);
  if (shot.bare) params.set("bare", "1");

  try {
    await page.goto(`${base}/studio?${params}`, { waitUntil: "load", timeout: 120_000 });
    await page.waitForFunction(() => window.__done === true, null, { timeout: 120_000 });
    await page.waitForTimeout(350);
    const png = await page.screenshot({ omitBackground: Boolean(shot.bare) });
    const format = shot.format ?? (shot.bare ? "png" : "jpg");
    const file = path.join(outDir, `${shot.name}.${format}`);
    if (options.raw) await writeFile(file.replace(/\.\w+$/, ".png"), png);
    else if (format === "png") await sharp(png).png({ compressionLevel: 9 }).toFile(file);
    else await sharp(png).jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(file);
    console.log(`rendered ${path.relative(root, file)}`);
  } catch (error) {
    failures += 1;
    console.error(`FAILED ${shot.name}: ${error.message}`);
  } finally {
    await context.close();
  }
}

await browser.close();
if (failures > 0) process.exit(1);

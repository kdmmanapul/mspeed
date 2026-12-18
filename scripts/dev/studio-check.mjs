// Development aid: drives the Design Studio through its main interactions and saves screenshots.
// usage: node scripts/dev/studio-check.mjs <baseUrl> <outDir> [--mobile]
import { chromium } from "playwright-core";

const [base, out] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const mobile = process.argv.includes("--mobile");
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"],
});
const context = await browser.newContext(
  mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
);
const page = await context.newPage();
const problems = [];
page.on("console", (m) => {
  if (m.type() === "error" && !/404/.test(m.text())) problems.push(`console: ${m.text().slice(0, 300)}`);
});
page.on("pageerror", (e) => problems.push(`pageerror: ${e.message.slice(0, 300)}`));
const shot = async (name) => {
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${mobile ? "m_" : "d_"}${name}.png` });
};
const tab = (name) => page.getByRole("tab", { name: new RegExp(name, "i") }).click();

await page.goto(`${base}/studio`, { waitUntil: "load", timeout: 120000 });
await page.waitForFunction(() => !document.querySelector('[role="status"] .sr-only'), null, { timeout: 60000 }).catch(() => problems.push("loader never left"));
await page.waitForTimeout(2500);
await shot("01_paint");

// Paint: pick a colour and a finish.
await page.getByRole("button", { name: /^Pearl White/ }).click();
await page.getByRole("button", { name: "Matte", exact: true }).click();
await shot("02_paint_white_matte");
await page.getByRole("button", { name: /^Royal Blue/ }).click();

// Film: coverage map, then pick a panel on the car.
await tab("Film");
await page.getByRole("button", { name: "Coverage map" }).click();
await shot("03_coverage");
const canvas = page.locator("canvas").first();
const box = await canvas.boundingBox();
const before = await page.evaluate(() => JSON.parse(localStorage.getItem("mspeed.studio")).state.config.ppf.panels.length);
if (mobile) await page.touchscreen.tap(box.x + box.width * 0.62, box.y + box.height * 0.5);
else {
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.5);
  await page.waitForTimeout(500);
  await shot("04_hover_panel");
  await page.mouse.click(box.x + box.width * 0.75, box.y + box.height * 0.5);
}
await page.waitForTimeout(500);
const after = await page.evaluate(() => JSON.parse(localStorage.getItem("mspeed.studio")).state.config.ppf.panels.length);
console.log(`panel pick: ${before} -> ${after} panels`);
await page.getByRole("button", { name: /^Full body/ }).click();
await shot("05_full_body");
await page.getByRole("button", { name: "Final look" }).first().click();

// Wrap.
await tab("Wrap");
await page.getByRole("button", { name: "Carbon Fibre" }).click();
await page.getByRole("button", { name: /^Roof and mirrors/ }).click();
await shot("06_wrap");

// Graphics: stripes and a decal.
await tab("Graphics");
await page.getByRole("button", { name: "Twin", exact: true }).click();
await page.getByRole("button", { name: /Roundel 16/ }).click();
await shot("07_graphics");
if (!mobile) {
  // Drag the decal across the hood.
  const b2 = await canvas.boundingBox();
  const cx = b2.x + b2.width * 0.5;
  const cy = b2.y + b2.height * 0.55;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 60, cy + 10, { steps: 8 });
  await page.mouse.up();
  const decal = await page.evaluate(() => JSON.parse(localStorage.getItem("mspeed.studio")).state.config.decals[0]);
  console.log("decal after drag:", JSON.stringify({ x: decal?.x, y: decal?.y }));
  await shot("08_decal_dragged");
}

// Tint and scene.
await tab("Tint");
await page.getByRole("group", { name: "Shade for all glass" }).getByRole("button", { name: "5%", exact: true }).click();
await tab("Scene");
await page.getByRole("button", { name: /^Showroom/ }).click();
await shot("09_showroom");
await page.getByRole("button", { name: /^Open Air/ }).click();
await page.waitForTimeout(2500);
await shot("10_open_air");
await page.getByRole("button", { name: /^Softbox/ }).click();
await page.getByRole("group", { name: "Camera views" }).last().getByRole("button", { name: "Rear 3/4" }).click().catch(() => {});
await page.waitForTimeout(1500);
await shot("11_softbox_rear");

// Dialogs.
await page.getByRole("button", { name: "Request a quote" }).first().click();
await shot("12_quote");
const messenger = await page.getByRole("link", { name: /Send on Messenger/ }).getAttribute("href");
console.log("messenger href:", decodeURIComponent(messenger ?? "").slice(0, 420).replace(/\n/g, " | "));
await page.keyboard.press("Escape");
await page.getByRole("button", { name: "Share" }).click();
await shot("13_share");
const link = await page.locator("dialog[open] input[readonly]").inputValue();
console.log("share link length:", link.length);
await page.keyboard.press("Escape");

// The shared link restores the same design in a fresh session.
const fresh = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page2 = await fresh.newPage();
await page2.goto(link, { waitUntil: "load" });
await page2.waitForTimeout(5000);
const restored = await page2.evaluate(() => JSON.parse(localStorage.getItem("mspeed.studio")).state.config);
console.log("restored:", JSON.stringify({ env: restored.environment, wrap: restored.wrap.finish, stripes: restored.stripes.preset, decals: restored.decals.length, tint: restored.tint, url: page2.url() }));
await page2.screenshot({ path: `${out}/${mobile ? "m_" : "d_"}14_shared_link.png` });
await fresh.close();

// Reset with undo.
await page.getByRole("button", { name: "Reset" }).click();
await shot("15_reset");
console.log(problems.length ? problems.join("\n") : "no console errors");
await browser.close();

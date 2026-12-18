// Development aid: screenshots a page with the locally installed Chrome.
// usage: node scripts/dev/shot.mjs <url> <out.png> [width] [height] [waitMs] [--full] [--scroll] [--y=N] [--mobile] [--reduced] [--done]
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--") && !a.includes("=")));
const opts = Object.fromEntries(args.filter((a) => a.startsWith("--") && a.includes("=")).map((a) => a.slice(2).split("=")));
const [url, out, w = "1440", h = "900", wait = "0"] = args.filter((a) => !a.startsWith("--"));

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"],
});
const context = await browser.newContext({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: flags.has("--mobile") ? 2 : Number(opts.dpr ?? 1),
  isMobile: flags.has("--mobile"),
  hasTouch: flags.has("--mobile"),
  reducedMotion: flags.has("--reduced") ? "reduce" : "no-preference",
});
const page = await context.newPage();
page.on("console", (m) => {
  if (m.type() === "error" && !/favicon|404/.test(m.text())) console.log("console.error:", m.text().slice(0, 400));
});
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 400)));
await page.goto(url, { waitUntil: "load", timeout: 120000 });
if (flags.has("--done")) {
  await page.waitForFunction(() => window.__done === true, null, { timeout: 90000 }).catch(() => console.log("timeout waiting for __done"));
}
await page.waitForTimeout(Number(wait) || 600);

if (flags.has("--scroll")) {
  // Walk the page so scroll-triggered reveals have fired before capture.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += Number(h) * 0.6) {
    await page.mouse.wheel(0, Number(h) * 0.6);
    await page.waitForTimeout(260);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
}
if (opts.y) {
  await page.evaluate((y) => window.scrollTo(0, Number(y)), opts.y);
  await page.waitForTimeout(1400);
}
await page.screenshot({ path: out, fullPage: flags.has("--full") });
await browser.close();
console.log("saved", out);

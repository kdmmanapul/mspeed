// Development aid: end-to-end smoke test of the built site.
// usage: node scripts/dev/site-check.mjs <baseUrl> [outDir]
import { chromium } from "playwright-core";

const [base, out] = process.argv.slice(2);
const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`${page.url()} :: ${m.text().slice(0, 200)}`);
});
page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message.slice(0, 200)}`));
const requests = [];
page.on("request", (r) => requests.push(r.url()));
const pictures = { prepared: 0, resized: 0, missing: [] };
page.on("response", (r) => {
  const url = new URL(r.url());
  if (url.pathname.startsWith("/_next/image")) pictures.resized += 1;
  if (!url.pathname.startsWith("/img/")) return;
  pictures.prepared += 1;
  if (r.status() >= 400) pictures.missing.push(url.pathname);
});

/* 1. Every route answers, with one h1 and a title. */
const routes = [
  "/",
  "/services",
  "/services/paint-protection-film",
  "/services/nano-ceramic-coating",
  "/services/graphene-coating",
  "/services/professional-detailing",
  "/services/premium-car-wash",
  "/services/ceramic-window-tint",
  "/projects",
  "/about",
  "/locations",
  "/locations/san-fernando",
  "/locations/angeles",
  "/contact",
  "/credits",
  "/studio",
];
for (const route of routes) {
  const response = await page.goto(base + route, { waitUntil: "load" });
  const h1 = await page.locator("h1").count();
  const title = await page.title();
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href").catch(() => null);
  check(`route ${route}`, response.status() === 200 && h1 === 1 && title.length > 10 && (description ?? "").length > 50, `${response.status()}, h1 x${h1}, "${title.slice(0, 48)}", canonical ${canonical ?? "none"}`);
}
for (const [route, status] of [["/nope", 404], ["/services/nope", 404], ["/sitemap.xml", 200], ["/robots.txt", 200], ["/manifest.webmanifest", 200], ["/opengraph-image.jpg", 200], ["/icon.svg", 200]]) {
  const response = await context.request.get(base + route);
  check(`status ${route}`, response.status() === status, String(response.status()));
}

check(
  "pictures: prepared files only, none resized by the server",
  pictures.prepared > 0 && pictures.resized === 0 && pictures.missing.length === 0,
  `${pictures.prepared} prepared, ${pictures.resized} resized, ${pictures.missing.length} missing${pictures.missing.length ? ": " + pictures.missing.slice(0, 3).join(", ") : ""}`,
);

/* 2. The homepage carries no 3D payload. */
requests.length = 0;
await page.goto(base + "/", { waitUntil: "networkidle" });
const homeHasCanvas = await page.locator("canvas").count();
const homeModel = requests.filter((url) => /\.glb|\.hdr/.test(url)).length;
check("home: no canvas, no model or HDRI requested", homeHasCanvas === 0 && homeModel === 0, `canvas ${homeHasCanvas}, 3D assets ${homeModel}`);
const jsonLd = await page.locator('script[type="application/ld+json"]').count();
check("home: structured data present", jsonLd > 0, `${jsonLd} block(s)`);

/* 3. Client-side navigation from the header and the studio call to action. */
await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Services", exact: true }).click();
await page.waitForURL("**/services");
check("nav: header link to /services", page.url().endsWith("/services"));
await page.getByRole("link", { name: /PPF in detail/ }).click();
await page.waitForURL("**/services/paint-protection-film");
check("nav: service detail", true);
await page.goto(base + "/", { waitUntil: "load" });
await page.getByRole("link", { name: "Launch 3D Studio" }).first().click();
await page.waitForURL("**/studio");
check("nav: Launch 3D Studio goes to /studio", page.url().endsWith("/studio"));

/* 4. Studio: loads, shares, downloads. */
await page.waitForFunction(() => document.querySelector("canvas") && !document.querySelector('[role="status"] .sr-only'), null, { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
check("studio: canvas rendered", (await page.locator("canvas").count()) === 1);
await page.getByRole("button", { name: "Share" }).click();
const shareLink = await page.locator("dialog[open] input[readonly]").inputValue();
check("studio: share link produced", /\/studio\?design=/.test(shareLink), `${shareLink.length} chars`);
await page.keyboard.press("Escape");
const downloadPromise = page.waitForEvent("download", { timeout: 20000 }).catch(() => null);
await page.getByRole("button", { name: "Download" }).click();
const download = await downloadPromise;
check("studio: preview image downloads", Boolean(download), download ? download.suggestedFilename() : "no download");
if (download && out) await download.saveAs(`${out}/download-preview.png`);
await page.getByRole("button", { name: "Designs" }).click();
const nameField = page.locator('dialog[open] input[placeholder="Name this design"]');
await nameField.fill("Check build");
await nameField.press("Enter");
await page.waitForTimeout(400);
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("mspeed.studio")).state.saved.length);
check("studio: design saved locally", saved === 1, `${saved} saved`);
await page.keyboard.press("Escape");

/* 5. Quote form: validation, review step, Messenger link. */
const design = new URL(shareLink).searchParams.get("design");
await page.goto(`${base}/contact?design=${design}&branch=angeles&service=ceramic-window-tint`, { waitUntil: "load" });
await page.waitForTimeout(800);
check("quote: design summary attached from link", (await page.getByText("Design Studio preview attached").count()) === 1);
check("quote: branch and service pre-selected", (await page.locator('input[name="branch"][value="angeles"]').isChecked()) && (await page.locator('input[name="services"][value="ceramic-window-tint"]').isChecked()));
await page.getByRole("button", { name: "Request a quote" }).last().click();
check("quote: empty submit shows errors", (await page.getByText("Enter your name.", { exact: true }).count()) === 1 && (await page.locator('input[name="name"]').getAttribute("aria-invalid")) === "true");
await page.locator('input[name="name"]').fill("Test Visitor");
await page.locator('input[name="phone"]').fill("0917 000 0000");
await page.locator('input[name="vehicle"]').fill("Toyota Fortuner 2024");
await page.locator('textarea[name="notes"]').fill("White, full front film.");
await page.getByRole("button", { name: "Request a quote" }).last().click();
await page.getByText("Your request is ready to send.").waitFor({ timeout: 5000 }).catch(() => {});
const href = decodeURIComponent((await page.getByRole("link", { name: /Send on Messenger/ }).getAttribute("href").catch(() => "")) ?? "");
check(
  "quote: review step with Messenger message",
  href.startsWith("https://m.me/mspeedph2?text=") && href.includes("Name: Test Visitor") && href.includes("Vehicle: Toyota Fortuner 2024") && href.includes("Services: Ceramic Window Tint") && href.includes("Preferred branch: MSpeed Angeles") && href.includes("/studio?design="),
  href.slice(0, 60),
);
if (out) await page.screenshot({ path: `${out}/quote-review.png` });
const api = await context.request.post(base + "/api/quote", { data: { name: "Test Visitor", phone: "09170000000", vehicle: "Car" } });
check("api: /api/quote reports not configured without a webhook", api.status() === 501, String(api.status()));

check("no console errors across the run", errors.length === 0, errors.slice(0, 4).join(" | "));
await context.close();

/* 6. Reduced motion: nothing stays hidden, no smooth scrolling. */
const reduced = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const rp = await reduced.newPage();
await rp.goto(base + "/", { waitUntil: "load" });
await rp.waitForTimeout(800);
const hidden = await rp.evaluate(() => [...document.querySelectorAll("[data-reveal], [data-split]")].filter((el) => { const s = getComputedStyle(el); return s.opacity === "0" || s.visibility === "hidden" || (s.clipPath !== "none" && /100%/.test(s.clipPath)); }).length);
const lenis = await rp.evaluate(() => document.documentElement.classList.contains("lenis"));
check("reduced motion: all content visible, smooth scroll off", hidden === 0 && !lenis, `${hidden} hidden, lenis ${lenis}`);
await reduced.close();

/* 7. No JavaScript: content is still readable. */
const nojs = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
const np = await nojs.newPage();
await np.goto(base + "/", { waitUntil: "load" });
const h1Visible = await np.locator("h1").isVisible();
check("no JavaScript: headline visible", h1Visible);
await nojs.close();
await browser.close();

/* 8. Phone: the menu button is on screen and works, and the header does not flicker while scrolling. */
const phones = await chromium.launch({ channel: "chrome", headless: true });
for (const width of [320, 390, 500]) {
  const phone = await phones.newContext({ viewport: { width, height: 800 }, hasTouch: true, isMobile: true });
  const mp = await phone.newPage();
  await mp.goto(base + "/", { waitUntil: "load" });
  await mp.waitForTimeout(500);
  const toggle = mp.locator('header button[aria-controls="site-menu"]');
  const box = await toggle.boundingBox();
  const onScreen = !!box && box.x >= 0 && box.x + box.width <= width;
  let opens = false;
  if (onScreen) {
    await toggle.click();
    await mp.waitForTimeout(700);
    opens = await mp.locator("#site-menu").getByRole("link", { name: /Services/ }).isVisible();
    await toggle.click();
    await mp.waitForTimeout(700);
  }
  check(`phone ${width}px: menu button on screen and opens the menu`, onScreen && opens, box ? `button at ${Math.round(box.x)}-${Math.round(box.x + box.width)}` : "no button");

  if (width === 390) {
    await mp.evaluate(() => {
      const header = document.querySelector("header");
      window.__changes = 0;
      let last = header.hasAttribute("data-hidden");
      const sample = () => {
        const now = header.hasAttribute("data-hidden");
        if (now !== last) window.__changes += 1;
        last = now;
        requestAnimationFrame(sample);
      };
      sample();
    });
    await mp.mouse.move(width / 2, 400);
    for (let flick = 0; flick < 5; flick += 1) {
      for (let step = 0; step < 4; step += 1) {
        await mp.mouse.wheel(0, 120);
        await mp.waitForTimeout(40);
      }
      await mp.waitForTimeout(1200);
    }
    const changes = await mp.evaluate(() => window.__changes);
    check("header: hides once on the way down, no flicker", changes === 1, `${changes} change(s) in five flicks down`);
  }
  await phone.close();
}
await phones.close();

/* 9. No WebGL: the studio falls back to specification mode. */
const plain = await chromium.launch({ channel: "chrome", headless: true, args: ["--disable-gpu", "--disable-3d-apis"] });
const pp = await plain.newPage({ viewport: { width: 1440, height: 900 } });
await pp.goto(base + "/studio", { waitUntil: "load" });
await pp.waitForTimeout(3000);
const fallback = await pp.getByText("3D preview unavailable").count();
const controls = await pp.getByRole("tab").count();
check("no WebGL: studio shows fallback and keeps its controls", fallback === 1 && controls === 6, `fallback ${fallback}, tabs ${controls}`);
if (out) await pp.screenshot({ path: `${out}/studio-fallback.png` });
await plain.close();

const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);

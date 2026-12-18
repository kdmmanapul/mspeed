/**
 * Renders the social sharing card (src/app/opengraph-image.jpg, 1200 x 630).
 *
 * The card is MSpeed's own studio photograph with the site headline set over
 * it in the site typeface. It is drawn in a headless Chrome page so the type
 * matches the website exactly.
 *
 * Needs a locally installed Chrome and network access to Google Fonts.
 *
 *   npm run build:og
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const photo = await sharp(path.join(root, "src/assets/images/brand/studio-lineup-wide.jpg"))
  .resize({ width: 1600 })
  .jpeg({ quality: 86 })
  .toBuffer();

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&family=Geist+Mono:wght@500&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #070f20; color: #fff; font-family: Archivo, sans-serif; -webkit-font-smoothing: antialiased; }
  .photo { position: absolute; inset: 0; background: url(data:image/jpeg;base64,${photo.toString("base64")}) 60% 50% / cover; }
  .wash { position: absolute; inset: 0; background: linear-gradient(to top, #070f20 0%, rgb(7 15 32 / .78) 38%, rgb(13 30 63 / .38) 70%, rgb(7 15 32 / .6) 100%); }
  .frame { position: absolute; inset: 0; padding: 56px 64px; display: flex; flex-direction: column; justify-content: space-between; }
  .logo { display: flex; align-items: center; gap: 12px; font-size: 26px; line-height: 1; }
  .ring { width: 50px; height: 50px; border: 3px solid #fff; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 28px; letter-spacing: -.04em; }
  .word { font-style: italic; font-stretch: 125%; font-weight: 800; font-size: 34px; text-transform: uppercase; letter-spacing: -.03em; }
  .mono { font-family: "Geist Mono", monospace; font-weight: 500; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; }
  h1 { font-stretch: 125%; font-weight: 700; font-size: 118px; line-height: .88; letter-spacing: -.025em; text-transform: uppercase; }
  .rule { border-top: 1px solid rgb(255 255 255 / .22); margin-top: 34px; padding-top: 22px; display: flex; justify-content: space-between; color: rgb(255 255 255 / .82); }
  .dot { display: inline-block; width: 7px; height: 7px; background: #326bdf; margin-right: 12px; transform: translateY(-1px); }
</style></head>
<body>
  <div class="photo"></div><div class="wash"></div>
  <div class="frame">
    <div class="logo"><span class="ring">M</span><span class="word">Speed</span></div>
    <div>
      <h1>Protection.<br>Perfected.</h1>
      <div class="rule mono"><span><span class="dot"></span>Professional auto detailing</span><span>Pampanga, Philippines / Trusted since 2016</span></div>
    </div>
  </div>
</body></html>`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const loaded = await page.evaluate(() => document.fonts.check('700 20px "Archivo"') && document.fonts.check('500 15px "Geist Mono"'));
if (!loaded) {
  await browser.close();
  console.error("The typefaces did not load (is the network available?). Nothing was written.");
  process.exit(1);
}
const png = await page.screenshot({ type: "png" });
await browser.close();

const jpg = await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
for (const name of ["opengraph-image.jpg", "twitter-image.jpg"]) {
  await writeFile(path.join(root, "src/app", name), jpg);
  await writeFile(path.join(root, "src/app", name.replace(".jpg", ".alt.txt")), "MSpeed: Protection. Perfected. Professional auto detailing in Pampanga, Philippines.\n");
  console.log("wrote src/app/" + name, `${Math.round(jpg.length / 1024)} kB`);
}

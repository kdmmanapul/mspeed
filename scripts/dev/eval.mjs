// Development aid: opens a page, waits, evaluates an expression and prints the JSON result.
// usage: node scripts/dev/eval.mjs <url> <waitMs> <expression>
import { chromium } from "playwright-core";

const [url, wait = "4000", expression = "document.title"] = process.argv.slice(2);
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") console.log(`console.${m.type()}:`, m.text().slice(0, 600));
});
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 600)));
await page.goto(url, { waitUntil: "load", timeout: 120000 });
await page.waitForTimeout(Number(wait));
const result = await page.evaluate(expression);
console.log(JSON.stringify(result, null, 1));
await browser.close();

// Development aid: starts the production server and reports its memory while several visitors browse at once.
// Build first (npm run build). Needs a locally installed Chrome.
// usage: node scripts/dev/memory-check.mjs [port] [limitMb] [rounds]
import { execFileSync, spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const port = Number(process.argv[2] ?? 3210);
const limit = Number(process.argv[3] ?? 512);
const rounds = Number(process.argv[4] ?? 1);
const base = `http://localhost:${port}`;

const ROUTES = ["/", "/services", "/services/paint-protection-film", "/services/ceramic-window-tint", "/projects", "/about", "/locations", "/contact"];
const VISITORS = [
  { width: 1440, height: 900, deviceScaleFactor: 1 },
  { width: 1920, height: 1080, deviceScaleFactor: 1 },
  { width: 2560, height: 1440, deviceScaleFactor: 1 },
  { width: 1280, height: 800, deviceScaleFactor: 2 },
  { width: 820, height: 1180, deviceScaleFactor: 2 },
  { width: 412, height: 915, deviceScaleFactor: 2.625 },
  { width: 390, height: 844, deviceScaleFactor: 3 },
  { width: 360, height: 800, deviceScaleFactor: 2 },
];

/** Resident memory of one process, in megabytes. */
function memoryMb(pid) {
  try {
    if (process.platform === "win32") {
      const row = execFileSync("tasklist", ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"], { encoding: "utf8" });
      const kb = Number(row.trim().split('","').pop().replace(/[^\d]/g, ""));
      return kb / 1024;
    }
    return Number(execFileSync("ps", ["-o", "rss=", "-p", String(pid)], { encoding: "utf8" }).trim()) / 1024;
  } catch {
    return 0;
  }
}

const server = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "start", "-p", String(port)], {
  cwd: root,
  stdio: "ignore",
});

let peak = 0;
const sampler = setInterval(() => {
  peak = Math.max(peak, memoryMb(server.pid));
}, 250);

async function waitUntilReady() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      if ((await fetch(base + "/robots.txt")).ok) return;
    } catch {
      /* not listening yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("The server did not start. Is the site built, and is the port free?");
}

let failed = false;
try {
  await waitUntilReady();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const rest = memoryMb(server.pid);

  const browser = await chromium.launch({ channel: "chrome", headless: true });
  let images = 0;
  let resized = 0;
  for (let round = 1; round <= rounds; round += 1) {
    await Promise.all(
      VISITORS.map(async ({ deviceScaleFactor, ...viewport }) => {
        const context = await browser.newContext({ viewport, deviceScaleFactor });
        const page = await context.newPage();
        page.on("request", (request) => {
          if (request.resourceType() !== "image") return;
          images += 1;
          if (request.url().includes("/_next/image")) resized += 1;
        });
        for (const route of ROUTES) {
          await page.goto(base + route, { waitUntil: "load" });
          // Walk down the page so lazy pictures are requested, as a reader would.
          await page.evaluate(async () => {
            for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.8) {
              window.scrollTo(0, y);
              await new Promise((resolve) => setTimeout(resolve, 90));
            }
          });
          await page.waitForLoadState("networkidle").catch(() => undefined);
        }
        await context.close();
      }),
    );
    if (rounds > 1) console.log(`after round ${round}:           ${memoryMb(server.pid).toFixed(0)} MB (highest so far ${peak.toFixed(0)} MB)`);
  }
  await browser.close();
  await new Promise((resolve) => setTimeout(resolve, 1000));

  console.log(`visitors at once:        ${VISITORS.length}, ${ROUTES.length} pages each, ${rounds} round(s)`);
  console.log(`pictures requested:      ${images} (${resized} resized by the server)`);
  console.log(`memory at rest:          ${rest.toFixed(0)} MB`);
  console.log(`memory at its highest:   ${peak.toFixed(0)} MB`);
  console.log(`memory afterwards:       ${memoryMb(server.pid).toFixed(0)} MB`);
  failed = peak >= limit || resized > 0;
  console.log(failed ? `FAIL: over ${limit} MB, or the server resized pictures` : `PASS: under ${limit} MB and nothing resized by the server`);
} catch (error) {
  failed = true;
  console.error(error instanceof Error ? error.message : error);
} finally {
  clearInterval(sampler);
  server.kill();
}
process.exit(failed ? 1 : 0);

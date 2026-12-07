// Measure Core Web Vitals on key routes against a local build or deployed URL.
// Usage:
//   node scripts/check-perf.mjs                 # serves web/dist on :4398
//   node scripts/check-perf.mjs https://tidylabs.id
//   node scripts/check-perf.mjs --strict        # exit 1 if a budget is exceeded
//
// Budgets are deliberately conservative (see master-plan 3.9).
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "web/dist");
const strict = process.argv.includes("--strict");
const argUrl = process.argv.find((a) => a.startsWith("http"));
const port = 4398;
const base = argUrl || `http://127.0.0.1:${port}`;

const routes = [
  "/",
  "/learn",
  "/learn/roadmaps/data-analytics/",
  "/books/modern-analytics/",
  "/lessons/r.data-frame",
  "/products/",
];

const BUDGET = { lcp: 2500, cls: 0.1, tbt: 300 };

let server;
if (!argUrl) {
  server = spawn(
    "python3",
    ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", dist],
    { stdio: "ignore" }
  );
  await new Promise((r) => setTimeout(r, 800));
}

const browser = await chromium.launch();
const results = [];
let breaches = 0;

try {
  for (const route of routes) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.__lcp = 0;
      window.__cls = 0;
      window.__tbt = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__lcp = Math.max(window.__lcp, e.startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) window.__cls += e.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.duration > 50) window.__tbt += e.duration - 50;
        }
      }).observe({ type: "longtask", buffered: true });
    });

    try {
      await page.goto(base + route, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(2500);
      const m = await page.evaluate(() => ({
        lcp: Math.round(window.__lcp || 0),
        cls: Math.round((window.__cls || 0) * 1000) / 1000,
        tbt: Math.round(window.__tbt || 0),
      }));
      const bad =
        m.lcp > BUDGET.lcp || m.cls > BUDGET.cls || m.tbt > BUDGET.tbt;
      if (bad) breaches++;
      results.push({ route, ...m, ok: !bad });
      console.log(
        `${route}: LCP ${m.lcp}ms · CLS ${m.cls} · TBT ${m.tbt}ms ${bad ? "❌" : "✓"}`
      );
    } catch (e) {
      results.push({ route, error: String(e).split("\n")[0] });
      console.log(`${route}: ERROR ${String(e).split("\n")[0]}`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  if (server) server.kill();
}

console.log(`\nBudgets: LCP<=${BUDGET.lcp}ms CLS<=${BUDGET.cls} TBT<=${BUDGET.tbt}ms`);
console.log(`Breaches: ${breaches} of ${results.length}`);

if (strict && breaches > 0) process.exit(1);

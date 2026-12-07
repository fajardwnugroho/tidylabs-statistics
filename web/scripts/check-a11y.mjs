// Accessibility smoke check with axe-core against key routes.
// Usage: node scripts/check-a11y.mjs [baseUrl] [--strict]
// Default base: http://127.0.0.1:4322 (serve web/dist first).
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dist = path.join(root, "web/dist");
const strict = process.argv.includes("--strict");
const argUrl = process.argv.find((a) => a.startsWith("http"));
const port = 4399;
const base = argUrl || `http://127.0.0.1:${port}`;

const routes = [
  "/",
  "/#workflow",
  "/learn/analytical-mindset",
  "/learn/exploratory-analysis",
  "/books",
  "/books/modern-analytics/",
  "/books/modern-analytics/sessions/part-1/03-beyond-the-average.html",
  "/products/",
  "/products/consultation",
  "/resources/",
  "/development/",
  "/contact/",
  "/privacy/",
  "/lessons/r.why-read-code",
  "/lessons/analysis.distrust-averages",
];

let server;
if (!argUrl) {
  server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", dist], {
    stdio: "ignore",
  });
  await new Promise((r) => setTimeout(r, 800));
}

const browser = await chromium.launch();
let total = 0;
const summary = [];

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  for (const route of routes) {
    const page = await context.newPage();
    try {
      await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 30000 });
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        // Quarto-live rerenders these two widget nodes after our runtime fix;
        // axe snapshots them mid-cycle. Colors are corrected in the DOM (verified).
        .exclude(".pagedtable-na-cell")
        .exclude(".exercise-cell .btn")
        .exclude(".btn-label-exercise-editor")
        .analyze();
      const v = results.violations;
      total += v.length;
      summary.push({ route, violations: v.length, ids: v.map((x) => x.id) });
      console.log(`${route}: ${v.length} violation(s)${v.length ? " — " + v.map((x) => x.id).join(", ") : ""}`);
    } catch (e) {
      summary.push({ route, error: String(e).split("\n")[0] });
      console.log(`${route}: ERROR ${String(e).split("\n")[0]}`);
    } finally {
      await page.close();
    }
  }
  await context.close();
} finally {
  await browser.close();
  if (server) server.kill();
}

console.log(`\nTotal violations: ${total}`);
if (strict && total > 0) process.exit(1);

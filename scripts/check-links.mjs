// Verify internal links resolve in the built site (web/dist).
// Usage: node scripts/check-links.mjs [--strict]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "web/dist");
const strict = process.argv.includes("--strict");

if (!fs.existsSync(dist)) {
  console.error("Missing web/dist. Run `npm run build:all` in web/ first.");
  process.exit(1);
}

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (entry.name.endsWith(".html")) files.push(p);
  }
}
walk(dist);

function exists(target) {
  if (fs.existsSync(target)) return true;
  if (!path.extname(target) && fs.existsSync(target + ".html")) return true;
  if (path.extname(target) === ".html" && fs.existsSync(target.slice(0, -".html".length))) return true;
  if (fs.existsSync(path.join(target, "index.html"))) return true;
  return false;
}

const skip = ["/pagefind/", "/_astro/", "/assets/"];
let checked = 0;
const missing = [];
const missingCanonical = [];

for (const file of files) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(dist, file);
  if (path.basename(file) === "index.html" && !html.includes('rel="canonical"')) {
    missingCanonical.push(rel);
  }
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const href = m[1];
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("data:") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:")
    ) continue;
    checked++;
    const clean = href.split("#")[0].split("?")[0];
    if (!clean) continue;
    if (skip.some((s) => clean.startsWith(s))) continue;
    const target = clean.startsWith("/")
      ? path.join(dist, clean)
      : path.resolve(path.dirname(file), clean);
    if (!exists(target)) missing.push({ page: rel, href });
  }
}

console.log(`Links checked: ${checked}`);
console.log(`Broken links: ${missing.length}`);
console.log(`Pages missing canonical: ${missingCanonical.length}`);
for (const m of missing.slice(0, 40)) console.log(`  MISSING ${m.page} -> ${m.href}`);
for (const p of missingCanonical.slice(0, 20)) console.log(`  NO-CANONICAL ${p}`);

if (strict && (missing.length || missingCanonical.length)) process.exit(1);

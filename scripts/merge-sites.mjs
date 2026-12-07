// Merge the rendered Quarto book into the Astro build.
// Usage: quarto render && (cd web && npm run build) && node scripts/merge-sites.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "_site");
const dist = path.join(root, "web/dist");
const dest = path.join(dist, "books/modern-analytics");
const SITE = "https://tidylabs.id";
const BOOK_PATH = "/books/modern-analytics";

if (!fs.existsSync(src)) {
  console.error("Missing _site/. Run `quarto render` first.");
  process.exit(1);
}
if (!fs.existsSync(dist)) {
  console.error("Missing web/dist/. Run `npm run build` in web/ first.");
  process.exit(1);
}

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });

// Don't carry host-level files into the book subpath.
const skip = new Set(["CNAME", "robots.txt", "sitemap.xml", "site_libs/search.json"]);

fs.cpSync(src, dest, {
  recursive: true,
  filter: (source) => {
    const rel = path.relative(src, source);
    return !skip.has(rel);
  },
});

// Quarto emits path-relative links (../../site_libs, ../../sessions, ...) that
// assume the page is served at its .html filename. Make every internal link
// and asset root-absolute so the page renders identically at any URL shape
// (.html, extensionless, or with a trailing slash).
const PLATFORM = new Set(["learn", "products", "services", "resources"]);

function normalizeCandidates(input) {
  // Resolve a relative URL against the page's canonical book URL.
  // Returns null for links we must not touch.
  if (!input) return null;
  if (
    input.startsWith("/") ||
    input.startsWith("#") ||
    input.startsWith("data:") ||
    input.startsWith("mailto:") ||
    input.startsWith("tel:") ||
    input.startsWith("javascript:") ||
    /^[a-z][a-z0-9+.-]*:/i.test(input)
  ) {
    return null;
  }
  return input;
}

function processHtml(p, relPath) {
  const pageUrl = `${SITE}${BOOK_PATH}/${relPath}`;
  let html = fs.readFileSync(p, "utf8");
  const before = html;

  html = html.replace(
    /\b(href|src)="([^"]*)"/g,
    (match, attr, value) => {
      const raw = normalizeCandidates(value);
      if (raw === null) return match;
      let resolved;
      try {
        resolved = new URL(raw, pageUrl);
      } catch {
        return match;
      }
      // Only rewrite links that stay on this site.
      if (resolved.origin !== SITE) return match;
      let pathname = resolved.pathname;

      // Quarto rewrote the navbar's root links (/learn) to book-relative paths.
      // Send those back to the platform at the site root.
      const bookPlatform = pathname.match(
        new RegExp(`^${BOOK_PATH}/(learn|products|services|resources)(/.*)?$`)
      );
      if (bookPlatform) {
        pathname = `/${bookPlatform[1]}${bookPlatform[2] || "/"}`;
      }

      // cleanUrls serves extensionless paths; index.html maps to its directory.
      if (pathname.endsWith("/index.html")) pathname = pathname.slice(0, -"index.html".length);
      else if (pathname.endsWith(".html")) pathname = pathname.slice(0, -".html".length);

      const out = `${pathname}${resolved.search}${resolved.hash}`;
      return `${attr}="${out}"`;
    }
  );

  if (html !== before) fs.writeFileSync(p, html);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(p);
      continue;
    }
    if (!entry.name.endsWith(".html")) continue;
    const rel = path.relative(dest, p).replaceAll(path.sep, "/");
    processHtml(p, rel);
  }
}
walk(dest);

// Inject canonical + social meta into Quarto pages (they don't emit them).
function seoFor(html, urlPath) {
  if (html.includes('rel="canonical"')) return html;
  const url = SITE + urlPath;
  const titleMatch = html.match(/<title>([^<]*)<\/title>/);
  const title = titleMatch ? titleMatch[1].trim() : "Tidy Labs";
  const descMatch = html.match(/<meta name="description" content="([^"]*)"/);
  const desc = descMatch
    ? descMatch[1]
    : "Modern Analytics Workflow — statistical thinking in the age of AI.";
  const tags = [
    `<meta name="robots" content="noindex, follow" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="Tidy Labs" />`,
    `<meta property="og:title" content="${title.replaceAll('"', "&quot;")}" />`,
    `<meta property="og:description" content="${desc.replaceAll('"', "&quot;")}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta name="twitter:card" content="summary" />`,
  ].join("");
  return html.replace("</head>", tags + "</head>");
}

function injectSeo(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      injectSeo(p);
      continue;
    }
    if (!entry.name.endsWith(".html")) continue;
    const rel = path.relative(dest, p).replaceAll(path.sep, "/");
    const urlPath = rel.endsWith("index.html")
      ? `${BOOK_PATH}/${rel.slice(0, -"index.html".length)}`
      : `${BOOK_PATH}/${rel.replace(/\.html$/, "")}`;
    const html = fs.readFileSync(p, "utf8");
    const out = seoFor(html, urlPath);
    if (out !== html) fs.writeFileSync(p, out);
  }
}
injectSeo(dest);

console.log("Merged _site/ -> web/dist/books/modern-analytics/ (links made root-absolute)");

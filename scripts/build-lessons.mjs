// Extract rendered Quarto lesson bodies into JSON for native Astro rendering.
// Run after `quarto render`, before `astro build`.
// Usage: node scripts/build-lessons.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = path.join(root, "_site");
const outDir = path.join(root, "web/src/generated/lessons");
const lib = JSON.parse(fs.readFileSync(path.join(root, "content/library.json"), "utf8"));
const SITE = "https://tidylabs.id";
const BOOK = "/books/modern-analytics";

if (!fs.existsSync(site)) {
  console.error("Missing _site/. Run `quarto render` first.");
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

function decodeEntities(text) {
  return text
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function absolutize(html, pageUrlPath) {
  const pageUrl = SITE + pageUrlPath;
  return html.replace(/\b(href|src)="([^"]*)"/g, (m, attr, value) => {
    if (
      !value ||
      value.startsWith("/") ||
      value.startsWith("#") ||
      value.startsWith("data:") ||
      value.startsWith("mailto:") ||
      value.startsWith("tel:") ||
      value.startsWith("javascript:") ||
      /^[a-z][a-z0-9+.-]*:/i.test(value)
    ) {
      if (value && value.startsWith("/")) {
        // already root-absolute; keep (should already include /books)
        return m;
      }
      return m;
    }
    let u;
    try {
      u = new URL(value, pageUrl);
    } catch {
      return m;
    }
    if (u.origin !== SITE) return m;
    let p = u.pathname;
    return `${attr}="${p}${u.search}${u.hash}"`;
  });
}

function resolveUrl(value, pageUrlPath) {
  if (!value || value.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  try { const u = new URL(value, SITE + pageUrlPath); return u.pathname + u.search + u.hash; }
  catch { return value; }
}

const lessons = [];
const sessionToLesson = new Map(
  lib.lessons
    .filter((l) => l.status === "published")
    .map((l) => [l.quartoFile.replace(/\.qmd$/, ".html"), l.id])
);

// Lesson assets (site_libs, per-chapter figure dirs) are served from a neutral
// /book-assets/ prefix so hiding the /books navigation never breaks rendering.
const ASSET_BASE = "/book-assets";
function rewriteAssetBase(html) {
  return html.replaceAll(`${BOOK}/site_libs`, `${ASSET_BASE}/site_libs`)
             .replaceAll(`${BOOK}/sessions`, `${ASSET_BASE}/sessions`);
}

// Book navigation is hidden from the platform. Rewrite anchor links that point
// into the book into native lesson routes (or the learning map), while leaving
// asset src values alone.
function rewriteBookNav(html) {
  const PREFIX = `${BOOK}/`;
  return html.replace(/<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>/g, (m, pre, href, post) => {
    if (!href.startsWith(PREFIX)) return m;
    const rest = href.slice(PREFIX.length).replace(/^\.?\//, "");
    const target = sessionToLesson.get(rest);
    const replaced = target ? `/lessons/${target}` : "/#peta";
    return `<a${pre}href="${replaced}"${post}>`;
  });
}

// webr resource manifests (vfs-file / webr-data) are base64 JSON with paths
// relative to the original book page. Rewrite them to the neutral asset base so
// the sandbox can still fetch data/ files when rendered under /lessons/*.
function rewriteResourceManifests(html) {
  return html.replace(
    /(<script\b[^>]*\btype="(?:vfs-file|webr-data)"[^>]*>)([\s\S]*?)(<\/script>)/g,
    (m, open, b64, close) => {
      let json;
      try {
        json = JSON.parse(Buffer.from(b64.trim(), "base64").toString("utf8"));
      } catch {
        return m;
      }
      const fix = (p) => p.replace(/(?:\.\.\/)+data\//, `${ASSET_BASE}/data/`);
      if (Array.isArray(json)) {
        json = json.map((p) => (typeof p === "string" ? fix(p) : p));
      } else if (json && typeof json === "object") {
        if (json.baseUrl) json.baseUrl = json.baseUrl;
      }
      const out = Buffer.from(JSON.stringify(json), "utf8").toString("base64");
      return `${open}${out}${close}`;
    }
  );
}

for (const lesson of lib.lessons.filter((l) => l.status === "published")) {
  const htmlPath = path.join(site, lesson.quartoFile.replace(/\.qmd$/, ".html"));
  if (!fs.existsSync(htmlPath)) {
    console.warn(`skip ${lesson.id}: rendered html missing (${htmlPath})`);
    continue;
  }
  const html = fs.readFileSync(htmlPath, "utf8");
  const relPath = path.relative(site, htmlPath).replaceAll(path.sep, "/");
  const urlPath = `${BOOK}/${relPath}`;

  const mainMatch = html.match(/<main[^>]*id="quarto-document-content"[^>]*>([\s\S]*?)<\/main>/);
  const body = mainMatch ? mainMatch[1] : "";
  const tocMatch = html.match(/<nav[^>]*id="TOC"[^>]*>[\s\S]*?<\/nav>/);
  const toc = tocMatch ? tocMatch[0] : "";
  const subtitleMatch = html.match(/<p class="subtitle[^"]*"[^>]*>([\s\S]*?)<\/p>/);
  const subtitle = subtitleMatch ? decodeEntities(subtitleMatch[1].replace(/<[^>]+>/g, "")).trim() : "";

  // Preserve complete tags so type="module" and inline scripts survive.
  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/);
  const headHtml = headMatch ? headMatch[1] : "";
  const headAssets = [...headHtml.matchAll(/<link\b[^>]*>/g)].map((m) =>
    absolutize(m[0], urlPath)
  );
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
    .map((m) => {
      const attrs = m[1];
      const srcMatch = attrs.match(/src="([^"]+)"/);
      const typeMatch = attrs.match(/type="([^"]+)"/);
      return {
        src: srcMatch ? resolveUrl(srcMatch[1], urlPath) : null,
        type: typeMatch ? typeMatch[1] : null,
        text: srcMatch ? "" : m[2],
      };
    })
    // data scripts (*-contents) already live in the body; don't duplicate.
    .filter((s) => !(s.type && s.type.endsWith("-contents")));
  const headStyles = [...headHtml.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const bodyClassMatch = html.match(/<body[^>]*class="([^"]*)"/);
  const bodyClass = bodyClassMatch ? bodyClassMatch[1] : "quarto-light";

  const payload = {
    id: lesson.id,
    number: lesson.number,
    title: lesson.title,
    subtitle,
    path: lesson.path,
    bookPath: urlPath,
    durationMinutes: lesson.durationMinutes,
    competencies: lesson.competencies,
    body: rewriteResourceManifests(rewriteAssetBase(rewriteBookNav(absolutize(body, urlPath)))),
    toc: rewriteAssetBase(absolutize(toc, urlPath)),
    headAssets: headAssets.map(rewriteAssetBase).filter((a) => !/\brel="(?:next|prev)"/.test(a)),
    headStyles: headStyles.map(rewriteAssetBase),
    scripts: scripts.map((s) => ({ ...s, src: s.src ? rewriteAssetBase(s.src) : s.src })),
    bodyClass,
  };
  lessons.push(payload);
  fs.writeFileSync(path.join(outDir, `${lesson.id}.json`), JSON.stringify(payload));
}

// Expose the book's shared assets to Astro dev + build (public/ is served in
// dev and copied to dist), so /lessons/* head assets resolve everywhere.
const publicAssets = path.join(root, "web/public/book-assets");
const siteLibs = path.join(site, "site_libs");
if (fs.existsSync(siteLibs)) {
  fs.rmSync(publicAssets, { recursive: true, force: true });
  fs.mkdirSync(publicAssets, { recursive: true });
  fs.cpSync(siteLibs, path.join(publicAssets, "site_libs"), { recursive: true });
  // Also copy any per-chapter figure directories (PNG outputs).
  const sessDir = path.join(site, "sessions");
  if (fs.existsSync(sessDir)) {
    fs.cpSync(sessDir, path.join(publicAssets, "sessions"), {
      recursive: true,
      filter: (src) => !src.endsWith(".html"),
    });
  }
  // Datasets for the {webr} sandbox (referenced by resource manifests).
  const dataDir = path.join(site, "data");
  if (fs.existsSync(dataDir)) {
    fs.cpSync(dataDir, path.join(publicAssets, "data"), { recursive: true });
  }
  // R scripts referenced by lessons.
  const rDir = path.join(site, "R");
  if (fs.existsSync(rDir)) {
    fs.cpSync(rDir, path.join(publicAssets, "R"), { recursive: true });
  }
}

fs.writeFileSync(
  path.join(root, "web/src/generated/lessons.json"),
  JSON.stringify(lessons.map(({ body, toc, ...meta }) => meta), null, 2) + "\n"
);

console.log(`Extracted ${lessons.length} lessons -> web/src/generated/lessons/`);
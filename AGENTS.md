# AGENTS.md

Repo-specific guidance for coding agents. Product/curriculum/UI decisions live in
`documentations/master-plan.md` — read it before large changes.

## Environment (important)

The system Quarto at `/Applications/quarto` is missing 107 resource files (known
issue documented in `README.md`), so `quarto` / `/usr/local/bin/quarto` fail with
`Module not found ... yaml-intelligence-resources.json`.

A repaired, user-local copy is available:

```bash
export QUARTO="$HOME/.cache/quarto-1.9.37-local/bin/quarto"
"$QUARTO" --version   # 1.9.37
```

Use `$QUARTO` for all rendering in this environment until the system install is fixed.

## Commands

```bash
export QUARTO="$HOME/.cache/quarto-1.9.37-local/bin/quarto"

# Full site render (from repo root; execute-dir: project)
"$QUARTO" render

# Preview
"$QUARTO" preview

# Dev component gallery (renders to _dev/components.html; not published)
"$QUARTO" render _dev/components.qmd

# Local inspect of the build
python3 -m http.server 8765 --bind 127.0.0.1   # then open /_site/index.html

# Design tokens: tokens/tokens.json -> web/src/styles/tokens.css + assets/_tokens.scss
node scripts/gen-tokens.mjs

# Sync tidy.css / tidy.js / mascots from opendesign/ into web/
node scripts/port-design.mjs

# Astro platform app (web/)
cd web
npm install
npm run build        # -> web/dist
npm run dev          # http://localhost:4321

# Full pipeline: content gen -> validate -> book -> Astro -> merge -> Pagefind
node scripts/gen-content.mjs      # library.json -> roadmap JSON
node scripts/validate-content.mjs # single-source consistency checks
node scripts/status.mjs list      # milestone/lesson status; `set <id|slug> <published|dev|planned>`
Rscript scripts/test-lessons.R    # execute lesson R + assert claims
"$QUARTO" render
cd web && npm run build:all       # gen:content + validate + astro + merge + pagefind
cd web && npm run check:links   # internal links + canonical
cd web && npm run check:a11y    # axe smoke (needs chromium installed)
cd web && npm run check:perf    # Core Web Vitals budgets (needs chromium)
cd web && npm run test:r        # execute lesson R + assert claims
```

Notes:
- Local Quarto render must bypass renv: `R_PROFILE_USER=/dev/null "$QUARTO" render`
  (CI restores `renv.lock` first, so plain `quarto render` works there).
- Single source of content metadata: `content/library.json`. Edit it, then run
  `node scripts/gen-content.mjs`; never hand-edit `content/roadmaps/*.json`. `content/book.json`
  is no longer generated (book navigation is hidden; see below).
- Brand: forest-green primary (`--accent`), purple learning accent (`--learning`); dark mode
  is hidden until QA (`PUBLIC_THEME_TOGGLE=1` re-enables the Astro toggle).

SEO notes:
- `@astrojs/sitemap` writes `sitemap-index.xml` at build; `robots.txt` and `favicon.svg` live
  in `web/public/`.
- Platform pages get canonical/OG/JSON-LD from `Base.astro`; the merge step injects
  canonical/OG meta into Quarto book pages (Quarto does not emit them).
- Book chapter completion is stored in `localStorage` key `tl-lessons` and synced with
  roadmap progress (`tl-progress:data-analytics`) via the lesson→milestone map in
  `assets/book.html`.

Notes:
- `merge-sites.mjs` copies `_site/` to `web/dist/books/modern-analytics/` and rewrites the
  book navbar's `/learn`-style links back to root-absolute paths. It also injects
  `noindex, follow` into every merged book page (Pagefind honors noindex).
- **Book navigation is hidden** from the platform. `/books/*` stays reachable but unlinked
  (`/books` index redirects to `/#peta`); nothing in the chrome links to it. Native
  `/lessons/*` reads Quarto bodies extracted by `build-lessons.mjs`, which serves Quarto assets
  from neutral **`/book-assets/`** (`site_libs`, figures, `data/`, `R/`) — never from `/books/`.
  Edit `.qmd`/content, not the generated JSON.
- The lesson reader's right rail is intentionally hidden (`data-lesson-rail` stub) until real
  reference content exists; article is full width.
- Pagefind indexes all pages under one language; Quarto uses `lang: id` to match Astro.
- Root-level Quarto pages must set `format: html` (the book index does) — otherwise the page
  is rendered once per project format and Quarto fails moving `index.html`.

## Screenshots (Playwright)

Chromium for Playwright is installed; the MCP server's default Chrome channel is not.
Use the CLI:

```bash
npx --yes playwright@latest screenshot -b chromium \
  --viewport-size "1280,900" --color-scheme dark --wait-for-timeout 1200 \
  "http://127.0.0.1:8765/_site/index.html" artifacts/m0/out.png
```

## Conventions

- Author chapters in Indonesian; follow `documentations/master-plan.md` §1.8.
- Chapters use `format: live-html` + the `_knitr.qmd` include and one `{webr}` sandbox.
- Design tokens: `assets/_tokens.scss`; rules use `var(--token)`, never raw hex.
- Collapsible solution class is `.answer` — Quarto reserves `.solution`, `.proof`, `.remark`.
- New components require: filter/shortcode + SCSS + `_dev/components.qmd` entry + spec update.
- Content metadata lives in `content/*.json`, imported in Astro via the `@content` alias
  (`web/astro.config.mjs`). Pages live in `web/src/pages`, components in `web/src/components`.
- Do not commit generated files: `_site/`, `_dev/components.html`, `artifacts/`,
  `web/node_modules/`, `web/dist/`, `web/.astro/`.
- Theme preference uses `localStorage` key `tl-theme` in both Astro and Quarto.
- Optional form endpoints live in `web/.env.local` (see `web/.env.example`):
  `PUBLIC_INQUIRY_ENDPOINT`, `PUBLIC_NEWSLETTER_ENDPOINT`. If unset, inquiries fall back to
  the visitor's email client and the footer shows a "newsletter not active" note.
- Commerce checkout is **on hold**; product pages are informational only.

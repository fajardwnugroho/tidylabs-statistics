# Learning Module — Structure & Authoring Guide

This is the working reference for building learning content that fits the current
platform. It documents **every layer** — landing card, module detail, learning
session — with copy-paste templates.

> Source of truth for metadata is **`content/library.json`**. Never hand-edit
> generated files (`content/roadmaps/*.json`, `web/src/generated/lessons/*.json`).
> Edit source, then run the generator.

---

## 1. Content pipeline (how a module becomes a page)

```
content/library.json                 ← single source of truth (milestones + lessons)
        │  node scripts/gen-content.mjs
        ▼
content/roadmaps/data-analytics.json ← DERIVED (num, requires, lessons, labels)
        │  imported by Astro
        ▼
web/src/pages/index.astro            ← landing (Learning map cards)
web/src/pages/learn/[slug].astro     ← module detail page
        ▲
Quarto .qmd (sessions/**/*.qmd)      ← lesson body authored here
        │  node scripts/build-lessons.mjs
        ▼
web/src/generated/lessons/<id>.json  ← extracted body/toc/assets
        │
        ▼
web/src/pages/lessons/[slug].astro   ← learning session reader
```

Commands:

```bash
node scripts/gen-content.mjs        # library.json -> roadmap JSON
node scripts/validate-content.mjs   # consistency checks (errors must be 0)
node scripts/build-lessons.mjs      # Quarto .qmd  -> lesson JSON
node scripts/status.mjs list        # inspect statuses
node scripts/status.mjs set <id|slug> <published|dev|planned>
cd web && npm run build             # Astro build
```

Status semantics:

| status      | label            | On map | Opens module detail | Lessons startable |
|-------------|------------------|--------|---------------------|-------------------|
| `published` | Published        | yes    | yes                 | yes               |
| `dev`       | In development   | yes    | yes (read-only)     | no                |
| `planned`   | Planned          | yes    | yes (read-only)     | no                |

Modules `ms-7` and `ms-8` are hidden from the map in
`web/src/components/MindMap.astro` via the `HIDDEN` set.

---

## 2. Data model

### Milestone (module) — `content/library.json → roadmaps[].milestones[]`

```json
{
  "id": "ms-2",
  "title": "Understanding Data",
  "status": "dev",
  "slug": "understanding-data",
  "stage": "foundation",
  "stageLabel": "Fondasi",
  "subtitle": "Grain, tipe, dan nilai hilang",
  "summary": "Grain, tipe kolom, dan kepercayaan data sebelum dianalisis.",
  "objectives": [
    "Membaca grain dan tipe kolom",
    "Mengenali satuan, kategori, dan nilai hilang"
  ],
  "prerequisitesMilestones": ["ms-1"],
  "lessonIds": ["r.data-frame"]
}
```

Fields:

| field | purpose |
|---|---|
| `id` | stable id (`ms-N`), used by progress + requires |
| `slug` | URL `/learn/<slug>` |
| `status` | `published` / `dev` / `planned` |
| `stage`/`stageLabel` | grouping band on the map + module eyebrow |
| `subtitle` | one-line under module title (detail page) |
| `summary` | landing card summary + meta description |
| `objectives` | "Setelah modul ini kamu bisa" list |
| `prerequisitesMilestones` | ids that must precede it (`requires`) |
| `lessonIds` | ordered lesson ids; drives module progress + lesson↔module sync |

### Lesson — `content/library.json → lessons[]`

```json
{
  "id": "r.data-frame",
  "book": "modern-analytics",
  "part": "PART 0",
  "number": "00.3",
  "title": "Data Frame: Tabel yang Bisa Ditanya",
  "quartoFile": "sessions/part-0/00-3-data-frame-dan-tipe-kolom.qmd",
  "path": "/books/modern-analytics/sessions/part-0/00-3-data-frame-dan-tipe-kolom",
  "status": "published",
  "level": "beginner",
  "durationMinutes": 60,
  "competencies": ["analytics.data-literacy"],
  "prerequisites": ["r.anatomy"],
  "tools": ["R", "dplyr"]
}
```

`id` must equal the extracted lesson id and is the URL `/lessons/<id>`.
`number` prefix determines the module: `00.x` = **Module 00 (Vibe Analytics)**;
otherwise the lesson belongs to whichever milestone lists it in `lessonIds`.

---

## 3. Front card (landing hero)

**File:** `web/src/pages/index.astro`

```astro
<section class="hero hero-lean">
  <div class="container hero-grid">
    <div>
      <h1>Vibe Analytics with<br />Agentic Workflow</h1>
      <p class="lead">
        Analisis data dengan agentic workflow, <strong>automate</strong> tugas berulang,
        <strong>delegate</strong> langkah ke Agent AI, dan hasil yang
        <strong>reproducible</strong> lebih cepat dan efisien.
      </p>
      <div class="hero-cta">
        <a class="btn btn-primary btn-arrow" href="#workflow">Workflow</a>
        <a class="btn btn-secondary" href="#peta">Learning map</a>
      </div>
      <!-- hero-tools: tool logos (R, RStudio, Posit, tidyverse, Quarto) -->
    </div>
    <div class="hero-art"> … mascot … </div>
  </div>
</section>
```

Rules:
- One `<h1>`, max 2 lines (use `<br />`).
- Lead keeps 3 highlighted keywords (`automate`, `delegate`, `reproducible`).
- Section backgrounds alternate with `.section--tint` / `.section--warm`.
- No eyebrow above the H1.

---

## 4. Module detail page

**File:** `web/src/pages/learn/[slug].astro` — one page per milestone, generated from
`roadmap.milestones`.

Structure:

```
[ ← Kembali ke Learning Map ]                  (mod-back)
┌ mod-hero ────────────────────────────────────────────────┐
│ stageLabel · status      (mod-eyebrow)                    │
│ [comp icon] BIG NUM  Title    |  progress ring            │
│ subtitle                       |  "Tandai modul selesai"  │
│ summary                        |  (disabled if !published)│
│ facts: menit · pelajaran · stage                           │
│ prerequisites chips            |                           │
└───────────────────────────────────────────────────────────┘
  status-note "Masih dalam pengembangan" (if !published)
  Pelajaran                → lesson cards (checkbox + open)
  Setelah modul ini kamu bisa → objectives
  Modul yang membutuhkan ini  → dependents
  pager (prev / next module)
```

Behavior:
- `published` → lesson cards link + checkboxes active.
- `dev`/`planned` → note shown, lesson links disabled (`Segera`), complete button
  disabled.
- Progress = checkboxes ↔ `tl-lessons`; module flag ↔ `tl-progress:data-analytics`.

Template (new module needs no code — it is data-driven). Add the milestone in
`library.json`, run `gen-content`, and `/learn/<slug>` appears.

### Progress keys (localStorage)

| key | shape | meaning |
|---|---|---|
| `tl-lessons` | `{ [lessonId]: true }` | lesson completed |
| `tl-progress:data-analytics` | `{ [moduleId]: true }` | module completed |
| `tl-theme` | `"light"` | theme |

A lesson with a `number` of `00.x` syncs its completion to `module-00`; other
lessons sync to their milestone id.

---

## 5. Module 00 — Vibe Analytics (special entry)

**File:** `web/src/pages/learn/module-00.astro` (static page, not a milestone).

It is the "How to use this workflow" entry linked from the Workflow CTA button.
It lists the `00.x` lessons, has its own progress ring + complete button, and
uses `data-ms="module-00"` so it writes its own progress bucket.

To add another special module, copy this page and point `lessons` at a number
prefix (e.g. `"01."`) and pick a new `data-ms` id.

---

## 6. Learning session page (the reader)

**File:** `web/src/pages/lessons/[slug].astro` (shell) + `web/src/styles/lesson.css`
(style). The **body** comes from `web/src/generated/lessons/<id>.json`, extracted
from the Quarto `.qmd`.

Layout:

```
sticky topbar:   ← [module]        {number} · {title}
lr-shell (grid): [lesson list]  |  [article]            [info rail*]
article:  ← Kembali ke modul (lr-module-back)
          lr-body (Quarto HTML)
          [Tandai bab selesai]
          pager (prev / next lesson, fallback → module)
```

Reader features (already implemented):
- **Back to module** link in topbar, article, and pager (works for module-00 and
  every milestone).
- **Mobile**: lesson list becomes a collapsible, sticky panel below the topbar
  (`data-lessons-toggle`). Sticky offsets use `--lr-topbar-h` so nothing hides
  behind the navbar. `scroll-margin-top` on headings keeps anchors visible.
- **Code blocks**: Quarto copy buttons are styled with a visible copy icon
  (`.code-copy-button .bi` mask). Always available, not hover-only.
- **Single content column**: the reader uses one centered column (`--lr-content: 780px`);
  text, callouts, tables and code all share that width (tables/code scroll on
  overflow). There is no right rail — the `lr-info` aside stays hidden.
- Value-mode boxes (Understand/Implement/Collaborate) are **removed** for now.
- The right info rail (`lr-info`) is intentionally empty/hidden.

*Right rail is reserved; keep it hidden until real reference content exists.

### Authoring a lesson (`.qmd`)

Put the file under `sessions/part-N/` and reference it in `library.json`.

```qmd
---
title: "Judul Pelajaran"
subtitle: "Satu baris ringkas"
format:
  html:
    code-copy: true
    code-fold: true
execute:
  echo: true
---

## Bagian 1 — The Business Ask

Prosa dalam Bahasa Indonesia, istilah teknis tetap Inggris. Gunakan tabel,
callout, dan satu blok `{webr}` untuk latihan yang bisa dijalankan.

```{r}
#| label: contoh
library(tidyverse)
```

::: {.callout-note}
Gunakan `.answer` untuk solusi (bukan `.solution` — dipakai Quarto).
:::
```

Conventions:
- Indonesian prose, English technical terms; English H2 okay.
- Every lesson: one runnable `{webr}` sandbox.
- Use real R output, not decorative charts.
- Solution class is `.answer`.
- Keep tables narrow (2–4 columns) — they render full-width.

---

## 7. Assets

Directories under `web/public/assets/tidy/`:

| folder | use |
|---|---|
| `illustrations/learning/` | lesson/module context (warm bg, may need keying) |
| `illustrations/commercial/` | services (transparent WebP now) |
| `icons/illustrated/` | workflow + map node icons |
| `icons/competencies/` | module competency icons |
| `icons/pencil-color/`, `pencil-outline/` | UI illustrations |
| `decorative/` | leaves, sparkles (use sparingly) |

Guidance: context over decoration. Prefer one icon per node/step that aids
recognition. For transparency, key neutral/checkerboard backgrounds (flood-fill
from border) before shipping.

---

## 8. Templates

### 8.1 New module (library.json)

```json
{
  "id": "ms-9",
  "title": "Module Title",
  "status": "planned",
  "slug": "module-title",
  "stage": "ship",
  "stageLabel": "Vibe & Kirim",
  "subtitle": "One-line subtitle",
  "summary": "One-sentence card summary.",
  "objectives": ["Outcome 1", "Outcome 2"],
  "prerequisitesMilestones": ["ms-8"],
  "lessonIds": []
}
```

Then: `node scripts/gen-content.mjs && node scripts/validate-content.mjs`.
Optionally set visibility in `MindMap.astro` `HIDDEN`.

### 8.2 New lesson (library.json)

```json
{
  "id": "analysis.new-topic",
  "book": "modern-analytics",
  "part": "PART 2",
  "number": "02.1",
  "title": "Judul Pelajaran",
  "quartoFile": "sessions/part-2/02-1-judul.qmd",
  "path": "/books/modern-analytics/sessions/part-2/02-1-judul",
  "status": "dev",
  "level": "beginner",
  "durationMinutes": 45,
  "competencies": ["analytics.data-literacy"],
  "prerequisites": [],
  "tools": ["R"]
}
```

Add `"analysis.new-topic"` to the milestone's `lessonIds`, then run
`gen-content` + `build-lessons`.

### 8.3 Module detail page (already generated — reference shape)

```astro
<section class="section container module-page">
  <a class="btn btn-secondary btn-sm mod-back" href="/#peta">← Kembali ke Learning Map</a>
  <header class="mod-hero">
    <div class="mod-hero-main">
      <div class="mod-eyebrow"><span class="mod-stage">{m.stageLabel}</span>
        <span class:list={["status", m.status]}>{m.statusLabel}</span></div>
      <div class="mod-title-row"> icon · {m.num} · <h1>{m.title}</h1> </div>
      <p class="mod-subtitle">{m.subtitle}</p>
      <p class="mod-sum">{m.summary}</p>
      … facts, prerequisites …
    </div>
    <aside class="mod-side"> ring + complete button </aside>
  </header>
  … lessons, objectives, dependents, pager …
</section>
```

### 8.4 Special module page (like module-00)

Copy `web/src/pages/learn/module-00.astro`, then set:
- `lessons` filter prefix (`"00."` → your prefix),
- hero title/subtitle/summary,
- `data-ms="<module-id>"` on the ring button and completion script.

---

## 9. Checklist before publishing a module

1. Milestone + lessons exist in `content/library.json` with correct `lessonIds`.
2. `.qmd` authored; `node scripts/build-lessons.mjs` succeeds.
3. `node scripts/gen-content.mjs && node scripts/validate-content.mjs` → 0 errors.
4. `node scripts/status.mjs set <id> published`.
5. `cd web && npm run build` passes.
6. Verify: map card → module detail → lesson → back to module; progress persists;
   code copy works; tables/code scroll on mobile.
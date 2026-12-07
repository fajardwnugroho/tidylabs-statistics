# Content model & publishing — how Peta Belajar works

How the learning map (`/#peta`), module pages (`/learn/<slug>`), and lessons
(`/lessons/<id>`) are configured, and how you publish / draft / plan modules and ship
Quarto chapters to production.

---

## 1. The single source of truth

Everything is driven by **one file**:

```
content/library.json
```

Never hand-edit the derived files (`content/roadmaps/*.json`, `content/roadmaps.json`).
They are generated from `library.json`.

```
content/library.json  ──gen-content.mjs──▶  content/roadmaps/data-analytics.json  (used by Astro)
                     ────────────────▶  content/roadmaps.json
                     ────────────────▶  (book.json no longer generated)
```

### Top-level shape

| Key | What it is |
|---|---|
| `meta` | language, last-updated, notes |
| `competencies[]` | competency categories (`id`, `title`, `group`) |
| `books[]` | book metadata (pipeline only; book nav is hidden in the UI) |
| `lessons[]` | every chapter: id, number, title, `quartoFile`, `status`, duration, competencies, prerequisites, tools |
| `roadmaps[]` | the learning map: title, stages, and `milestones[]` |

### A milestone (a node on Peta Belajar)

```jsonc
{
  "id": "ms-5",
  "slug": "statistical-reasoning",      // URL: /learn/statistical-reasoning
  "title": "Statistical Reasoning",
  "subtitle": "Ketidakpastian & signifikansi",
  "summary": "Ketidakpastian, interval, dan beda signifikansi vs dampak.",
  "status": "planned",                  // published | dev | planned
  "stage": "decide",
  "stageLabel": "Putuskan",
  "objectives": ["...", "..."],         // "Setelah modul ini kamu bisa"
  "prerequisitesMilestones": ["ms-4"],  // arrows on the map
  "lessonIds": []                       // chapters shown on the module page
}
```

### A lesson (a chapter)

```jsonc
{
  "id": "analysis.beyond-average",
  "book": "modern-analytics",
  "part": "PART 1",
  "number": "01.3",
  "title": "Beyond the Average",
  "quartoFile": "sessions/part-1/03-beyond-the-average.qmd",
  "path": "/books/modern-analytics/sessions/part-1/03-beyond-the-average",
  "status": "published",                // published | dev | planned
  "level": "beginner",
  "durationMinutes": 60,
  "competencies": ["analytics.eda"],
  "prerequisites": [],
  "tools": ["R"]
}
```

---

## 2. Status: published / dev / planned

There are exactly three statuses, used for **both** milestones and lessons:

| Status | Label shown | Meaning on the map / page |
|---|---|---|
| `published` | **Published** | Green; module page lists real lessons; lessons are openable |
| `dev` | **In development** | Accent; "Drafting · not yet readable here" |
| `planned` | **Planned** | Muted; "Outline only" / "still being written" |

**Rule enforced by the validator:** a `published` milestone must have only
`published` lessons. Publishing a module therefore means: publish its lesson(s) first,
then set the milestone to `published`.

### Manage status with the helper (recommended)

```bash
node scripts/status.mjs list                       # see all milestone + lesson statuses
node scripts/status.mjs set ms-5 dev               # milestone by id...
node scripts/status.mjs set statistical-reasoning planned   # ...or by slug
node scripts/status.mjs set analysis.beyond-average dev     # lesson by id
```

The helper:
1. validates the status value,
2. refuses to publish a milestone whose lessons aren't all published,
3. writes `library.json` (formatted),
4. re-runs `gen-content.mjs` + `validate-content.mjs`.

You can still hand-edit `library.json` directly — just run
`node scripts/gen-content.mjs && node scripts/validate-content.mjs` afterward.

---

## 3. Editing a module's copy (title / subtitle / what you get / etc.)

All module copy lives on the milestone object in `library.json`:

| Field | Where it appears |
|---|---|
| `title` | map node + module page `<h1>` |
| `subtitle` | small uppercase line under the title on the module page |
| `summary` | map node + module page lead paragraph |
| `objectives[]` | "Setelah modul ini kamu bisa" list |
| `stage` / `stageLabel` | stage badge + map grouping |
| `prerequisitesMilestones[]` | "Prasyarat" chips + arrows |
| `lessonIds[]` | the lessons listed on the module page |
| `durationMinutes` | fact chip (auto-summed from lessons if omitted) |
| `status` | status pill + map colour |

Use **`documentations/modules-copy.md`** as the review sheet: edit the text there and
send it back; it maps 1:1 to these fields.

---

## 4. Adding a new Quarto chapter → production

The pipeline is: **`.qmd` (source) → Quarto `_site` (rendered) → extracted JSON → Astro `/lessons/<id>`**.

### Step by step

1. **Write the chapter** as a Quarto file, e.g. `sessions/part-1/01-04-reading-graphs.qmd`.
   - Follow `documentations/master-plan.md` §1.8 (live-html + `{webr}` sandbox, 8 sections).
   - It must be listed in the `_quarto.yml` sidebar **or** it won't render; add it there.
2. **Register it** in `content/library.json → lessons[]`:
   ```jsonc
   {
     "id": "analysis.reading-graphs",
     "book": "modern-analytics",
     "part": "PART 1",
     "number": "01.4",
     "title": "Membaca Grafik Tanpa Tertipu",
     "quartoFile": "sessions/part-1/01-04-reading-graphs.qmd",
     "path": "/books/modern-analytics/sessions/part-1/01-04-reading-graphs",
     "status": "dev",                 // start as dev; flip to published when ready
     "level": "beginner",
     "durationMinutes": 45,
     "competencies": ["analytics.eda"],
     "prerequisites": ["analysis.beyond-average"],
     "tools": ["R"]
   }
   ```
3. **Link it to a module:** add the lesson id to that milestone's `lessonIds`.
4. **Validate:** `node scripts/validate-content.mjs` (0 errors).
5. **Render + build the site:**
   ```bash
   export QUARTO="$HOME/.cache/quarto-1.9.37-local/bin/quarto"
   R_PROFILE_USER=/dev/null "$QUARTO" render
   cd web && npm run build:all        # gen:content + validate + build:lessons + astro + merge + pagefind
   ```
   - `build-lessons.mjs` extracts the rendered body from `_site` into
     `web/src/generated/lessons/<id>.json`.
   - Assets (site_libs, figures, data, R) are served from `/book-assets/` (never `/books/`).
6. **Verify:** `npm run check:links` · `npm run check:a11y` · open `/lessons/<id>`.
7. **Publish:** `node scripts/status.mjs set <lesson-id> published`, then publish its
   milestone once all its lessons are published.

> The `/books/*` URLs still render (noindex, unlinked) but consume the same `_site`
> output. You author in Quarto; the platform shows it under `/lessons/<id>`.

---

## 5. Where the pieces live

```
content/library.json               ← SOURCE OF TRUTH (statuses, copy, lessons, milestones)
scripts/gen-content.mjs            ← library → content/roadmaps/*.json
scripts/validate-content.mjs       ← consistency checks (fails on real errors)
scripts/status.mjs                 ← safe status changer (list / set)
scripts/build-lessons.mjs          ← _site → web/src/generated/lessons/*.json (+ /book-assets)
scripts/merge-sites.mjs            ← copies _site → web/dist/books (noindex), injects SEO
sessions/**/*.qmd                  ← Quarto chapter sources
_quarto.yml                        ← Quarto project + sidebar (add new chapters here)
web/src/pages/index.astro          ← Peta Belajar page (#peta)
web/src/pages/learn/[slug].astro   ← module detail page
web/src/pages/lessons/[slug].astro ← native lesson reader
web/src/components/MindMap.astro   ← the visual map + accessible list
```

---

## 6. Best-practice recommendation

1. **Keep `library.json` the only place you edit metadata.** Treat the generated
   `content/roadmaps/*.json` as build artifacts.
2. **Prefer the helper** (`status.mjs`) for status changes — it prevents the common
   mistake of a "published" module with unpublished lessons.
3. **Publish bottom-up:** lesson → milestone. Never the reverse.
4. **Use `subtitle` + `summary` + `objectives` deliberately:** subtitle = short label,
   summary = one-sentence promise, objectives = concrete outcomes ("kamu bisa…").
5. **Draft visibly:** set new work to `dev` so the map honestly shows "in development"
   instead of hiding it; keep `planned` for outline-only.
6. **One command to ship a content change:** `gen-content → validate → quarto render →
   build:all → check:links`. If all green, deploy.
7. **Never present planned content as readable.** The UI already blocks opening a
   planned module's lessons; keep `lessonIds` empty for planned modules.
8. **Keep IDs stable.** `slug` changes break `/learn/<slug>` URLs; `lesson.id` changes
   break `/lessons/<id>` URLs and progress in `localStorage`.
9. **Run the tests in CI** (already wired in `web/package.json`): `check:links`,
   `check:a11y`, `check:perf`, `test:r`.

---

## 7. Quick command reference

```bash
# status
node scripts/status.mjs list
node scripts/status.mjs set ms-5 dev

# regenerate + validate
node scripts/gen-content.mjs
node scripts/validate-content.mjs

# full production build
export QUARTO="$HOME/.cache/quarto-1.9.37-local/bin/quarto"
R_PROFILE_USER=/dev/null "$QUARTO" render
cd web && npm run build:all

# QA
cd web && npm run check:links && npm run check:a11y && npm run check:perf
```

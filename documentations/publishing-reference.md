# Publishing & Content Management — Quick Reference

A one-page reference for managing **Peta Belajar**, module details, statuses, and shipping
Quarto chapters to production. Deeper detail lives in `documentations/content-model.md`;
editable copy lives in `documentations/modules-copy.md`.

---

## 1. Single source of truth

Edit **only** `content/library.json`. The derived files
(`content/roadmaps/data-analytics.json`, `content/roadmaps.json`) are build artifacts —
never hand-edit them.

```
content/library.json
  └─(node scripts/gen-content.mjs)→ content/roadmaps/data-analytics.json  ← Astro reads this
```

Key sections of `library.json`:

| Key | Purpose |
|---|---|
| `competencies[]` | competency categories |
| `books[]` | book metadata (pipeline only; book nav hidden in UI) |
| `lessons[]` | chapters: id, number, title, `quartoFile`, `status`, duration, competencies, prerequisites |
| `roadmaps[]` | the map: stages + `milestones[]` |

---

## 2. Status (published / dev / planned)

Three statuses, used for **both** milestones and lessons:

| Status | Label shown | Meaning |
|---|---|---|
| `published` | Published | Green; lessons openable |
| `dev` | In development | Accent; "Drafting · not yet readable here" |
| `planned` | Planned | Muted; outline only |

**Enforced rule:** a `published` milestone may only contain `published` lessons.
Publish **bottom-up**: lesson → milestone.

### Manage status

```bash
node scripts/status.mjs list                               # show all statuses
node scripts/status.mjs set ms-5 dev                       # milestone by id
node scripts/status.mjs set statistical-reasoning planned  # milestone by slug
node scripts/status.mjs set analysis.beyond-average dev    # lesson by id
# or: npm run status -- list
```

The helper validates the value, refuses an invalid publish, writes `library.json`,
then re-runs `gen-content` + `validate-content`.

---

## 3. Editing module details

All module copy lives on the milestone object in `library.json`:

| Field | Where it shows |
|---|---|
| `title` | map node + module `<h1>` |
| `subtitle` | small uppercase line under the title |
| `summary` | map node + module lead paragraph |
| `objectives[]` | "Setelah modul ini kamu bisa" list |
| `stage` / `stageLabel` | stage badge + map grouping |
| `prerequisitesMilestones[]` | "Prasyarat" chips + arrows |
| `lessonIds[]` | lessons listed on the module page |
| `durationMinutes` | fact chip (auto-summed from lessons if omitted) |
| `status` | status pill + map colour |

Edit via **`documentations/modules-copy.md`** (review sheet) and send it back to be mapped
into `library.json`.

---

## 4. Quarto chapter → production

Pipeline: **`.qmd` → Quarto `_site` → extracted JSON → Astro `/lessons/<id>`**.

1. **Write** the chapter, e.g. `sessions/part-1/01-04-reading-graphs.qmd`
   (follow `master-plan.md` §1.8; live-html + `{webr}`, 8 sections).
2. **List it in `_quarto.yml` sidebar** — otherwise it won't render.
3. **Register** in `content/library.json → lessons[]` with `status: "dev"`:
   ```jsonc
   {
     "id": "analysis.reading-graphs",
     "book": "modern-analytics",
     "part": "PART 1",
     "number": "01.4",
     "title": "Membaca Grafik Tanpa Tertipu",
     "quartoFile": "sessions/part-1/01-04-reading-graphs.qmd",
     "path": "/books/modern-analytics/sessions/part-1/01-04-reading-graphs",
     "status": "dev",
     "level": "beginner",
     "durationMinutes": 45,
     "competencies": ["analytics.eda"],
     "prerequisites": ["analysis.beyond-average"],
     "tools": ["R"]
   }
   ```
4. **Link it** to a milestone: add the lesson id to that milestone's `lessonIds`.
5. **Validate:** `node scripts/validate-content.mjs` (expect 0 errors).
6. **Render + build:**
   ```bash
   export QUARTO="$HOME/.cache/quarto-1.9.37-local/bin/quarto"
   R_PROFILE_USER=/dev/null "$QUARTO" render
   cd web && npm run build:all
   ```
   - `build-lessons.mjs` extracts bodies into `web/src/generated/lessons/<id>.json`.
   - Assets (site_libs, figures, `data/`, `R/`) served from neutral `/book-assets/`.
7. **Verify:** `npm run check:links` · `npm run check:a11y` · open `/lessons/<id>`.
8. **Publish:** flip lesson → `published`, then milestone.

`/books/*` still renders (noindex, unlinked); authoring stays in Quarto, the platform
surfaces it at `/lessons/<id>`.

---

## 5. Where things live

```
content/library.json               ← SOURCE OF TRUTH
scripts/gen-content.mjs            ← library → content/roadmaps/*.json
scripts/validate-content.mjs       ← consistency checks
scripts/status.mjs                 ← safe status changer (list / set)
scripts/build-lessons.mjs          ← _site → web/src/generated/lessons/*.json (+ /book-assets)
scripts/merge-sites.mjs            ← _site → web/dist/books (noindex) + SEO injection
sessions/**/*.qmd                  ← Quarto chapter sources
_quarto.yml                        ← Quarto project + sidebar (add new chapters here)
web/src/pages/index.astro          ← Peta Belajar (#peta)
web/src/pages/learn/[slug].astro   ← module detail page
web/src/pages/lessons/[slug].astro ← native lesson reader
web/src/components/MindMap.astro   ← visual map + accessible list
documentations/modules-copy.md     ← editable module review sheet
documentations/content-model.md    ← full structure & publishing detail
```

---

## 6. Best practices

1. **Edit only `library.json`** for metadata; treat generated JSON as artifacts.
2. **Prefer `status.mjs`** for status changes (blocks published-with-unpublished-lessons).
3. **Publish bottom-up:** lesson → milestone, never the reverse.
4. **Use fields deliberately:** subtitle = short label, summary = one-sentence promise,
   objectives = concrete "kamu bisa…" outcomes.
5. **Draft visibly:** `dev` for work in progress, `planned` for outline-only.
6. **Keep planned modules unreadable:** leave `lessonIds` empty for `planned`.
7. **Keep IDs stable:** changing `slug` breaks `/learn/<slug>`; changing lesson `id`
   breaks `/lessons/<id>` and local progress (`localStorage`).
8. **One ship command:** gen → validate → quarto render → build:all → checks.
9. **CI already runs:** `check:links`, `check:a11y`, `check:perf`, `test:r`.

---

## 7. Command reference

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

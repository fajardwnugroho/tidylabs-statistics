# Tidy Labs — MVP Master Plan

> **Status:** Aligned draft for review · **Version:** 2.1 · **Last updated:** 2026-12-04
> **Owner:** Fajar Dwi Nugroho · **Repo:** `fajardwnugroho/tidylabs-statistics`
> **Target domain:** `tidylabs.id` · **Current:** `stats.fajardwnugroho.com`
>
> **Sources of truth:**
> - `documentations/prompt-design.md` — MVP product/design specification (authoritative for scope).
> - `opendesign/` — canonical design prototype: HTML/CSS/JS pages, `brand-spec.md`, mascot assets,
>   mockup PNG, Palmer Penguins data + R script.
> - `documentations/statistics_for_modern_data_analytics.md` — curriculum blueprint (reference).
> - This document — engineering, design, IA, and delivery plan for the MVP.
>
> **Supersedes:** v1 (single Quarto book site). The book remains the flagship learning product;
> the product is now the **Tidy Labs platform** around it.

---

## 0. How to use this document

| Reader | Read |
|---|---|
| Founder / product | §1, §3, §5 |
| Designer | §2, §3, §5.1, Appendix D |
| Engineer | §1.6–1.8, §4, §5 |
| Content author | §1.8–1.9, §3.5, §4.6 |

Conventions:
- **Phase 0–6** = delivery phases. **D0–D3** = design sub-phases.
- **MVP** = ships first; **Later** = explicitly deferred (never presented as live).
- Must / Should / May follow RFC-2119 intent.
- Never invent content, prices, reviews, statistics, or mascot art.

---

# Part I — Product

## 1.1 Brand and vision

- **Brand:** Tidy Labs · **Tagline:** *Learn. Build. Prove. Grow.*
- **Philosophy:** Understand the fundamentals, build practical solutions, validate results,
  and collaborate intelligently with AI.
- **Promise:** Practical data, statistics, and AI skills via structured roadmaps, reproducible
  code, and real projects — not certificates and not hype.
- **Flagship:** *Modern Analytics Workflow — Statistical Thinking in the Age of AI*.
- **Design source:** `opendesign/` (see Appendix D).

The platform is content-first and revenue-ready, lean in infrastructure, extensible for future
products/services/talent without building an LMS or marketplace now.

## 1.2 Audience

- Beginners becoming data analysts, including AI-assisted ("vibe analytics") learners.
- Analysts lacking formal statistics training.
- Professionals needing practical, reproducible workflows.
- **Language:** Indonesian first; English technical terms retained; section titles may be
  English (approved mixed-heading policy). Architecture supports future translation.

## 1.3 Outcomes

1. Specify grain, metric, units, population before prompting an AI.
2. Profile and clean data; investigate missingness instead of deleting blindly.
3. Read distributions, spread, relationships; distrust bare averages.
4. Quantify uncertainty; separate statistical from business significance.
5. Handle business-metric traps (weighted averages, pp, cohorts, survivorship).
6. Supervise an AI agent end-to-end (plan, read-only execution, verification, approval).
7. Communicate a decision a stakeholder can act on without opening code.

## 1.4 Non-goals (MVP)

- Full LMS, enrollment engine, video platform, talent marketplace.
- User accounts and synced progress (local-only).
- Custom payment processing or scheduling.
- Full English localisation.
- Fabricated chapter counts, completion stats, reviews, or testimonials.

## 1.5 Repository audit (Phase 0)

**Current stack:** Quarto 1.9.37 (system install broken; use the repaired user-local copy in
`AGENTS.md`) · R 4.6.0 · `quarto-live` ({webr}) · SCSS token system (M0) · Lua filter + shortcode ·
GitHub Actions → GitHub Pages · custom domain `stats.fajardwnugroho.com`.

**Content present:**

| Path | Role | Reuse |
|---|---|---|
| `index.qmd` | Old book landing | Replace with platform home |
| `sessions/part-0/00-1..00-3` | R discipline, R anatomy, data frame/types | Reuse (competencies 1–2) |
| `sessions/part-1/01-analytical-mindset` | Mean/median/IQR/skew/outliers | Reuse (competency 4) |
| `sessions/part-1/02-ingest-validate` | Cleaning `tips_messy` | Reuse (competency 3) |
| `sessions/cheatsheets/01-...` | Validation cheatsheet | Reuse (resources) |
| `assets/_tokens.scss`, `_base.scss`, `_components.scss` | Tokens + components (M0) | Reuse structure; **re-token to prototype** |
| `assets/theme-init.html`, `skip-link.html` | Dark mode, a11y | Reuse/adjust |
| `_filters/komponen.lua`, `_shortcodes/metrik.lua` | Components | Reuse |
| `data/tips.csv`, `data/tips_messy.csv` | Datasets | Reuse |

**Design prototype (`opendesign/`) — provided:**

| File | Content |
|---|---|
| `Tidy-Labs-Learning-Platform-UI-Mockup.png` | 1536×1024 reference composition |
| `brand-spec.md` | tokens, type stacks, 6 visual rules |
| `index.html` | Home: hero, value strip, 3 roadmap cards, featured book, products preview, CTA |
| `roadmap.html` | Data Analytics roadmap: 8 milestones, progress, continue/reset |
| `chapter-reader.html` | 3-column reader: "Beyond the Average" (Palmer Penguins) |
| `products.html` | Catalog + services + process |
| `assets/tidy.css` | 737-line design system (tokens, components, dark mode, responsive) |
| `assets/tidy.js` | 254-line vanilla JS (theme, nav, search, copy, TOC/progress, roadmap, filters) |
| `assets/*.png` | mascot/illustration plates (hero 368×340, CTA 150×228, reader 96×150, roadmap 132×100, products 292×122) |
| `assets/penguins.csv`, `penguins-bill-mass.svg`, `chapter-03.R` | real data, figure, reproducible script |

**Gaps:** no Astro app, no `content/` metadata, no missing-platform pages, no commerce/services
integration, no Pagefind, no renv lock, no automated link/a11y tests. See Appendix D for the
design audit findings and approved resolutions.

## 1.6 Architecture decision (ADR-001): Hybrid Astro + Quarto

**Decision:** Keep Quarto as the book renderer; add an **Astro** platform shell. Use the
prototype's **plain CSS design system (`tidy.css`) as the canonical styling layer**, not a
Tailwind reimplementation. Merge static outputs into one deployable site. Do not rewrite chapters.

**Why not Tailwind:** the prototype already encodes the complete design system in 737 lines of
plain CSS. Reimplementing it in utilities would duplicate and drift. Tailwind may still be used
for layout utilities in Astro if desired, but the tokens/components stay in `tidy.css`.

**Trade-offs:**

| Option | Effort | Risk | MVP fit |
|---|---|---|---|
| Stay Quarto-only | Low | Weak commerce/roadmap UX | Partial |
| **Hybrid (chosen)** | Medium | Two build outputs; token drift unless generated | **Best** |
| Full Astro rewrite | High | Re-implement webr/freeze; content duplication | Overkill |

**Integration mechanics:**
- Quarto renders the book to `_site/`.
- Astro builds the platform to `web/dist/`.
- A merge step copies the Quarto output to `web/dist/books/modern-analytics/`.
- Both consume one generated token/CSS layer (`tokens/`).
- **Pagefind** indexes the merged `dist/`.
- Book pages use a **Quarto custom HTML template** that emits the prototype's `reader-shell`
  (left contents / center content / right TOC), so the reader matches `opendesign/` while keeping
  computation, webr, and freeze.
- **Single authoritative source per lesson:** chapters live only in Quarto; Astro reads metadata.

**Consequences:** two build steps; a merge script; Quarto template maintenance. Later, Quarto
can move to `books/modern-analytics/` without changing content.

## 1.7 Target repository structure

**Transitional (MVP now):**

```text
/
├── _quarto.yml                 # book build (root for now)
├── sessions/                   # chapters (book source)
├── assets/                     # Quarto assets (re-token to prototype)
├── opendesign/                 # canonical design source (prototype + brand + assets)
├── tokens/                     # tokens.json → tokens.css + _tokens.scss (generated)
├── content/                    # YAML: roadmaps, competencies, products, services
├── web/                        # Astro app
│   ├── src/{components,layouts,pages,styles,lib}
│   └── public/
├── data/                       # datasets + per-dataset README
├── scripts/                    # build-book, merge-sites, check-links, check-a11y
├── documentations/
├── .github/workflows/
└── _freeze/
```

**Target (when a second book exists):**

```text
books/modern-analytics/{_quarto.yml,index.qmd,chapters/,R/,renv.lock,tests/}
apps/web/{...}
content/{roadmaps,competencies,products,services}
assets/{brand,mascot,illustrations}
```

## 1.8 Content model and competency taxonomy

Stable IDs connect lessons, roadmaps, future assessments, and jobs.

**Lesson metadata:**

```yaml
id: statistics-distributions
title: Beyond the Average
book: modern-analytics
level: beginner
status: published        # published | in-development | planned
language: id
duration_minutes: 15
competencies: [statistics.distributions, statistics.variability]
prerequisites: [data-types, central-tendency]
tools: [R, ggplot2]
```

**Competency taxonomy:** `analytical-mindset`, `understanding-data`, `cleaning-preparation`,
`exploratory-analysis`, `statistical-reasoning`, `business-communication`, `agentic-analytics`,
`capstone`. ML competencies live under a separate Machine Learning roadmap.

**Validation:** build-time schema checks for required fields, unique IDs, prerequisite references;
fail on invalid metadata.

## 1.9 Curriculum: Data Analytics roadmap (8 competencies)

Adopt the spec's roadmap exactly; AI collaboration woven through every competency.

| # | Competency | Existing content | New work |
|---|---|---|---|
| 1 | Analytical Mindset | 00.1, 00.2, 01.1 (validate-first) | reframe |
| 2 | Understanding Data | 00.3 (data frame/types) | grain, sample, provenance, bias |
| 3 | Data Cleaning & Preparation | 01.2 (ingest/validate) | missingness, tidy, joins, cardinality |
| 4 | Exploratory Data Analysis | 01.1; `opendesign` "Beyond the Average" (Palmer Penguins) | density, relationships, Simpson |
| 5 | Statistical Reasoning | — | estimation, CLT, CI, p, effect size, A/B |
| 6 | Business Analytics & Communication | memo sections | weighted avg, pp, cohorts, funnels, survivorship |
| 7 | Vibes & Agentic Analytics | AI sections in 00.1 | plans, tool use, permissions, audit, approval |
| 8 | Practical Capstone | — | online-retail end-to-end + AI audit log |

- **Do not gate published lessons** behind milestones. **Progress** is learner-marked, local-only.
- **Machine Learning** is a separate planned roadmap (regression, classification, clustering).
- `opendesign` chapter numbers competencies 4 (EDA) and seeds the "Understanding data → visual
  intuition → validation" pattern.

**Dataset plan:** commit small sets (`tips`, `tips_messy`, `penguins`, `titanic`, `anscombe`,
`datasaurus`, `gapminder`); trim + `data-raw/fetch.R` for large sets (`online_retail`, `olist`,
`bike_sharing`); synthetic `order_lines`, `ab_test`. Each `data/<name>/README.md` documents
source, license, grain, reproduce command.

---

# Part II — Design system

> Canonical values below are taken from `opendesign/assets/tidy.css` and `brand-spec.md`.
> `tokens/tokens.json` is the single source; it generates `tokens.css` (Astro) and
> `assets/_tokens.scss` (Quarto).

## 2.1 Principles

1. Modern **editorial** learning platform, not a SaaS dashboard.
2. Mobile-first; generous whitespace; clear hierarchy; subtle borders/shadows.
3. Reading comfort: 65–80ch measure; calm typography; reproducible code front and center.
4. Consistent iconography (prototype inline SVG sprite, Lucide-style); accessible contrast.
5. Light and dark reading modes; minimal motion with reduced-motion support.
6. Avoid gradients, oversized headings, decorative card stacks, gamification, generic AI look.

## 2.2 Brand and mascot

- Friendly, curious green lizard; hand-drawn colored-pencil; hexagon brand mark (inline SVG).
- Use the provided `opendesign/assets/*.png` mascots at 1x (approved). They are low-res for
  retina; a higher-res/SVG source is a **later** improvement, not a blocker.
- Penguins may appear in Palmer Penguins examples, never as brand mascot.

## 2.3 Design tokens (canonical, from prototype)

### Light

| Token | Value | Role |
|---|---|---|
| `--bg` | `#FAFAFC` | page background |
| `--surface` | `#FFFFFF` | cards, reading surface |
| `--fg` | `#182033` | primary text |
| `--muted` | `#667085` | secondary text (AA 4.77) |
| `--border` | `#E5E7EB` | hairlines |
| `--accent` | `#6339D6` | one UI accent |
| `--primary-light` | `#EEE8FA` | selected/tint |
| `--warm` | `#FAF7EF` | illustration plates |
| `--warm-line` | `#ECE2CF` | plate hairline |
| `--green` | `#83A879` | mascot only |
| `--success` | `#15966A` | marks/dots/large only |
| `--success-strong` | `#0E7A55` | **small success text (AA 5.34)** |
| `--on-accent` | `#111726` | text on accent in dark |

### Dark

| Token | Value |
|---|---|
| `--bg` | `#0E1118` |
| `--surface` | `#151A24` |
| `--fg` | `#E8EBF2` |
| `--muted` | `#9AA4B6` |
| `--border` | `#29303F` |
| `--accent` | `#A98CFF` |
| `--primary-light` | `#231D38` |
| `--warm` | `#1A1A16` |
| `--warm-line` | `#34301F` |
| `--green` | `#9CBD92` |
| `--success` | `#43C393` |
| `--on-accent` | `#0A0D14` |

Contrast (verified): light muted 4.77, accent 6.80; dark muted 7.52, accent 7.09, on-accent
7.29, success 8.51. **Light `--success` is 3.75 on white** — use `--success-strong` for text.

### Surfaces, radius, spacing, motion

- Radius: `8 / 12 / 18 / 24` (sm / base / lg / xl).
- Space: `--gutter: clamp(20px,4vw,40px)`, `--section-y: clamp(52px,6.5vw,92px)`,
  `--container: 1180px`, `--container-narrow: 760px`.
- Shadow: `0 1px 2px` and `0 10px 30px -18px` derived from `--fg`.
- Motion: 120–160ms ease; disabled under reduced-motion.
- Focus: 2px `--accent`, offset 3px.

## 2.4 Typography

- **Display/headings:** Source Serif 4.
- **Body/UI:** Inter.
- **Mono (eyebrows, numerics, code, statuses):** JetBrains Mono.
- Sizes use `clamp()`: hero `38–64px`, h2 `29–42px`, h3 `20–23px`, body `16px`, meta `13px`.
- Body line-height 1.6; prose 1.72; measure `68ch` (prose max 72ch).
- **Mixed headings approved:** English section titles + Indonesian prose, retaining technical
  terms. Indonesian headings remain acceptable where clearer.

**Font loading:** self-host Inter, Source Serif 4, JetBrains Mono (or Google Fonts initially).
The prototype does not load fonts; production must.

## 2.5 Layout and responsive

- Prototype breakpoints: **1080 / 920 / 720 / 620**.
- Reader shell: `246px | minmax(0,1fr) | 214px`, max 1320px; hide right TOC <1080;
  collapse to single column <720.
- Hero: two columns → one column; art first on mobile.
- Footer: 4 columns → 2 → 1.
- Reduced-motion and pointer:coarse handling as in `tidy.css`.

## 2.6 Component inventory (prototype-aligned)

| Group | Components |
|---|---|
| Chrome | `site-head`, `brand`, `main-nav`, `head-actions`, `icon-btn`, `nav-toggle`, `mobile-panel`, `skip-link`, `search-dialog` |
| Type | `eyebrow`, `lead`, `meta`, `mono`, `measure`, `chip`, `dot`, `status` |
| Actions | `btn` (+primary/secondary/ghost/sm/arrow), `link-arrow`, `copy-btn` |
| Home | `hero`, `hero-plate`, `hero-badge`, `hero-facts`, `value-strip`, `roadmap-grid`, `rm-card`, `book-grid`, `book-cover`, `cat-card`, `cta-band`, `newsletter` |
| Roadmap | `roadmap-hero`, `progress`, `milestone-list`, `milestone`, `ms-marker`, `ms-body`, `ms-toggle`, `ms-tags` |
| Reader | `read-progress`, `reader-shell`, `reader-side`, `side-book`, `side-nav`, `reader-main`, `reader-head`, `chapter-meta`, `prose`, `toc-list`, `reader-toc`, `chapter-pager` |
| Content | `callout`, `method`, `objectives`, `codeblock`, `output`, `repro`, `error-list`, `exercise`, `fig`, `fig-cap`, `note-line` |
| Commerce | `catalog`, `filters`, `filter-btn`, `cat-card`, `cat-tag`, `prod-price`, `service-*`, `form` |
| Footer | `foot-grid`, `foot-brand`, `foot-col`, `foot-bottom`, `newsletter` |
| Quarto-only | `metrik`, `prompt-box`, `ai-raw`, `verdict`, `memo`, `akd`, `stage-label`, `figure-frame`, `hint`, `answer` |

Token naming: canonical prototype names (`--bg`, `--fg`, `--muted`, `--accent`); rename the
prototype's on-accent `--ink` to **`--on-accent`** to avoid collision with Quarto's `--ink` text
token. Quarto component aliases map: `--paper→--bg`, `--paper-card→--surface`, `--ink→--fg`,
`--ink-soft→--muted`, `--accent→--accent`.

## 2.7 Page templates and design status

| Template | Prototype | Status |
|---|---|---|
| Home | `index.html` | **Designed** |
| Roadmap detail | `roadmap.html` | **Designed** |
| Chapter reader | `chapter-reader.html` | **Implemented** |
| Products + services | `products.html` | **Designed** |
| Learning hub `/learn` | — | **Implemented** |
| Book library `/books` + overview | — | **Implemented** |
| Product detail `/products/[slug]` | — | **Implemented** |
| Service detail / consultation | partial (section) | **Implemented** |
| Courses / Labs | — | **Implemented (in development)** |
| About / Contact | — | **Implemented** |
| Policies (privacy/terms/refund/licensing/support) | — | **Implemented (draft)** |
| 404 / empty search | partial | **To design** |
| Search results view | dialog only | **To design** |

Design gaps are filled in Open Design before their implementation phase.

## 2.8 Accessibility — WCAG 2.2 AA

- Contrast AA; use `--success-strong` for small success text.
- Keyboard: nav, mobile menu, search ( `/` shortcut, Esc), copy, sandbox, collapsibles.
- Skip-to-content; semantic landmarks; `aria-*` as in prototype.
- `prefers-reduced-motion`; alt text required; color never sole signal.
- Accessible tables/code; mobile reflow.

## 2.9 Motion

120–160ms ease-out for hover/focus/progress; no decorative animation; reduced-motion respected.

## 2.10 Data-figure standard

Statistical geometry generated from code, never image-gen. Each figure: title, subtitle, source,
one takeaway, alt text. The prototype's `penguins-bill-mass.svg` must be regenerated by the
build from `chapter-03.R` (or an equivalent script reading `penguins.csv`).

---

# Part III — Information architecture

## 3.1 Primary navigation

- **Learn** — hub, roadmaps, books, labs, courses
- **Products** — digital products catalog
- **Services** — consultation, implementation
- **Resources** — cheatsheets, datasets, free downloads
- Secondary: About, Contact, Search, Start Learning, theme toggle
- **Talent** — future-facing informational only, if appropriate (not MVP)

## 3.2 Route inventory, MVP tiers, design status

| Route | Tier | Phase | Design |
|---|---|---|---|
| `/` Home | MVP | 2 | Done |
| `/learn` | MVP | 2 | Done |
| `/learn/roadmaps` | MVP | 2 | Done |
| `/learn/roadmaps/data-analytics` | MVP | 2 | Done (`roadmap.html`) |
| `/books` | MVP | 3 | Done |
| `/books/modern-analytics/` | MVP | 3 | Done |
| `/books/modern-analytics/[chapter]` | MVP | 3 | Done |
| `/resources` | MVP | 2 | Done |
| `/about`, `/contact` | MVP | 4 | Done |
| `/privacy`, `/terms`, `/refund`, `/licensing`, `/support` | **before payments** | 4 | Done (draft) |
| `/products`, `/products/[slug]` | Commerce | 4–5 | Done (checkout on hold) |
| `/services`, `/services/consultation`, `/services/implementation` | Commerce | 4 | Done (inquiry only) |
| `/courses`, `/labs` | Later | 4 | Done (in development) |
| `/talent` | Later | — | — |

Preserve existing indexed URLs; add redirects when the book moves under `/books/modern-analytics/`.

## 3.3 Homepage spec

Matches `opendesign/index.html`: nav + search + Start Learning; hero (headline, lead, two CTAs,
proof chips); value strip (4); learning roadmaps (3: Data Analytics Active, Machine Learning
Planned, Data Products & Automation Planned); featured book with recently published chapters;
products & services preview; CTA band; footer. No fabricated counts.

## 3.4 Roadmap experience

Data-driven from `content/roadmaps/*.yml`: sequential milestones, prerequisites, optional
branches, objectives, related books/chapters/labs, statuses, duration, local progress, continue
action, visual + accessible list. Published lessons never locked. Progress = learner-marked.

## 3.5 Book and chapter reader (8-section template + 5 moves)

Reader layout from prototype: left contents, center prose, right TOC, top reading progress,
prev/next pager. **Chapter template = 8 sections, with the 5-move method explicitly preserved:**

**The five moves (canonical spine, shown as a method callout):**
1. The Business Ask
2. The AI Copilot
3. The Fundamental Check
4. Manual R Execution
5. The Business Memo

**The eight sections (expanded structure):**
1. The Business Ask
2. Understanding the data
3. Visual intuition
4. Manual R execution
5. Common analytical mistakes
6. AI collaboration
7. Validation
8. Exercises + Key takeaways

Mapping: Business Ask→§1; AI Copilot→§6; Fundamental Check→§2,§3,§5,§7; Manual R→§4;
Business Memo→§7/§8 (a closing memo/AKD block is **required** even though the prototype omits it).

Code experience: highlighting, copy, optional folding, package requirements, actual computed
output, downloadable R scripts, dataset docs, reproducibility, last-tested info from the build.
Never show unexecuted code as tested.

## 3.6 Commerce and services (MVP)

- Founder-managed catalog: dashboard starter kits, reporting workflows, project templates,
  agentic analytics starter kits.
- Product **detail** page required (description, screenshots/demo, requirements, files, version,
  license, price, support, CTA). The prototype has catalog only; no prices (use "schedule soon",
  "scope on request" until real prices exist).
- Hosted checkout only; no custom payments; paid files never public static URLs.
- Services: 1:1/group consultation, workshops, cohorts, corporate training, dashboard
  implementation, automation, workflow assistance, support. Each states audience, scope,
  deliverables, duration, prerequisites, pricing/quote, next action.
- Inquiry form: configurable hosted endpoint (`PUBLIC_INQUIRY_ENDPOINT`), client-side validation,
  honeypot, minimal data. If the endpoint is unset, the form opens the visitor's email client
  (mailto fallback). Server-side validation is provider-managed once configured. Do not build
  scheduling/video.
- **Implemented (Phase 4):** product catalog + detail, services + detail, inquiry form,
  About/Contact, draft policies, Courses/Labs in development. Checkout/downloads remain on hold.

### Payment recommendation

**Mayar** for MVP (hosted checkout, invoices, digital products); **iPaymu** if gateway-level
control (VA/QRIS/retail) is required. Verify fees, settlement, refunds, tax/invoice, sandbox, and
paid-file delivery. Final provider: **TBD by founder**.

**Status: on hold (approved 2026-12-04).** Do not implement checkout, paid downloads, or payment
integrations yet. Ship Products/Services as informational pages; keep policies ready for when
commerce resumes.

## 3.7 Policies

Publish privacy, terms, refund, licensing, support **before accepting payments**. Not present in
the prototype; must be designed and written.

---

# Part IV — Technical

## 4.1 Stack

| Layer | Choice |
|---|---|
| Platform | Astro |
| Styling | **Prototype `tidy.css` design system** (plain CSS); Tailwind optional for layout only |
| Islands | React/Svelte only where needed |
| Book | Quarto + knitr + R |
| Interactive R | quarto-live ({webr}) |
| R reproducibility | renv (pinned) |
| Metadata | YAML/JSON |
| Search | Pagefind |
| Progress | localStorage (`tl-progress`) |
| CI/CD | GitHub Actions |
| Hosting | static-first managed host (Vercel/Netlify/Cloudflare) |

Do not introduce a server unless required.

## 4.2 Hybrid build and integration

1. `quarto render` → `_site/` (custom reader template).
2. `astro build` → `web/dist/`.
3. `scripts/merge-sites` copies `_site/` into `web/dist/books/modern-analytics/`.
4. Pagefind indexes `web/dist/`.
5. Link + a11y checks.
6. Deploy `web/dist/`.

Reader integration: **Quarto custom HTML template/partials** emit the prototype's `reader-shell`
so Quarto content, webr, and freeze are preserved. Astro owns the platform chrome; both use the
same tokens and header/footer components.

## 4.3 Tokens pipeline

`tokens/tokens.json` → `tokens/tokens.css` (Astro) + `assets/_tokens.scss` (Quarto). Generated
in CI; fail if out of date. Never hand-edit both. Rename on-accent token to `--on-accent`.

## 4.4 Search

Pagefind over merged output; replace the prototype's static filter with the Pagefind API while
keeping the dialog UI. Index published content only; exclude drafts/planned.

## 4.5 Progress

localStorage (`tl-progress`), learner-marked only; show on roadmap and chapters; no invented
activity; no accounts in MVP. Reuse prototype logic.

## 4.6 Reproducible R publishing

Pipeline: restore renv → execute chapters → statistical assertions/tests (fixed seeds) →
generate plots → render Quarto → build Astro + merge → Pagefind → link/a11y checks → deploy.

- `chapter-03.R` must read `data/penguins.csv` (or add `palmerpenguins` to renv) and pin versions;
  declared versions in the prototype (R 4.4, dplyr 1.1.4…) must be reconciled with renv.lock.
- Regenerate `penguins-bill-mass.svg` from the script; never hand-place a figure.
- Document provenance and package versions; expose "last tested" from the build.

## 4.7 CI/CD

GitHub Actions: setup Quarto + R → `renv::restore()` → render book → build Astro → merge →
Pagefind → checks → deploy. Cache renv and Quarto. Keep `_freeze/`.

## 4.8 SEO, performance, security

- Semantic HTML, titles/meta, canonical URLs, sitemap, social metadata, structured data.
- Responsive images, lazy loading; self-host fonts; add favicon + OG image.
- Preserve indexed URLs; redirects on migration.
- Security: no credentials in repo; server-side validation; provider-managed payments;
  protected paid downloads; minimal PII; lockfiles; rollback; no deploy without approval.

## 4.9 QA and acceptance checks

Automated: metadata schema, prerequisite refs, internal links, token sync, contrast, a11y
(axe/pa11y), performance smoke. Manual: screenshot review per template (light/dark, mobile).

Checklist: renders clean; AA light+dark; keyboard; mobile reflow; alt text; no broken links;
matches prototype.

---

# Part V — Roadmap and execution

## 5.1 Design phases

`opendesign/` supplies Home, Roadmap, Reader, and Products/Services. Fill the remaining screens
(§2.7) in Open Design before their implementation phase.

| Step | Output | Gate |
|---|---|---|
| **D0** | This doc + inventory + ADR + prototype audit (Appendix D) | Founder review |
| **D1** | `/learn`, `/books` + overview, product detail, service detail/consultation | Screenshot review |
| **D2** | About/Contact, policies, 404, search results, mobile states | Screenshot review |
| **D3** | Handoff → implementation | Approval |

## 5.2 Delivery phases

| Phase | Scope | Exit |
|---|---|---|
| **0 — Audit & decisions** | Repo audit, ADR, inventories, token rebrand plan (this doc) | Approved |
| **1 — Tokens, nav, shared components** | Extract tokens/CSS from prototype; Astro scaffold; header/footer/nav/search/theme/mobile; self-host fonts; fix success contrast; align dark tokens/radii; rebrand Quarto theme | Light/dark AA; prototype parity on chrome |
| **2 — Home, `/learn`, roadmap** | Home, learning hub, roadmap directory + detail, YAML data, progress | Screenshots approved; progress works |
| **3 — Book library, reader, Quarto template** | `/books`, custom reader template, merge pipeline, Pagefind, 8-section chapters, figure generation | Representative chapter end-to-end |
| **4 — Products, services, policies** | Product detail, services/consultation form, About/Contact, policies | Policies live before payments |
| **5 — Search, progress** | Pagefind polish, local progress; **commerce checkout on hold** | Search + progress shipped; commerce deferred |
| **6 — Testing, a11y, migration, deploy** | Full QA, redirects, performance, deploy | MVP acceptance criteria met |

### Phase status — done / in progress / remaining

Legend: `[x]` done · `[~]` in progress · `[ ]` remaining.

**Phase 0 — Audit & decisions** `[x]`
- [x] Repo audit, ADR-001 (hybrid Astro + Quarto), inventories.
- [x] Tokens/Tidy Labs retheme plan; `opendesign/` audit (Appendix D).

**Phase 1 — Tokens, nav, shared components** `[x]`
- [x] `tokens/tokens.json` → `tokens.css` + `_tokens.scss` pipeline.
- [x] Astro scaffold (`web/`), header/footer/nav, mobile menu, theme toggle (OS-aware), skip link.
- [x] Quarto rebrand (Inter + Source Serif 4, Tidy palette, dark tokens, success-contrast fix).
- [x] `_dev/components.qmd` gallery. Artifacts: `artifacts/phase1/`.

**Phase 2 — Home, `/learn`, roadmap** `[x]`
- [x] Home, `/learn`, roadmap directory + data-driven detail (8 milestones), `/resources`.
- [x] Local progress (`tl-progress:*`), product/service placeholders. Artifacts: `artifacts/phase2/`.

**Phase 3 — Book library, reader, Quarto integration** `[x]`
- [x] `/books`, merged book at `/books/modern-analytics/`, 3-column reader shell.
- [x] 8-section Penguins chapter (01.3) + generated figure + `{webr}` sandbox.
- [x] Merge pipeline (`merge-sites.mjs`), Pagefind (unified `lang: id`), milestone lesson links.
  Artifacts: `artifacts/phase3/`.

**Phase 4 — Products, services, policies** `[x]`
- [x] Product catalog + detail, services + detail, inquiry form (endpoint or mailto fallback).
- [x] About, Contact, draft policies (privacy/terms/refund/licensing/support), Courses/Labs
  in-development, honest newsletter state. Checkout on hold. Artifacts: `artifacts/phase4/`.

**Phase 5 — Search, progress** `[x]`
- [x] Search polish (keyboard nav, counts, status, metadata), book chapter completion synced
  with roadmap milestones.
- [x] SEO: canonical, OG/Twitter, JSON-LD, sitemap, robots, favicon (platform + book pages).
  Commerce deferred. Artifacts: `artifacts/phase5/`.

**Phase 6 — Testing, a11y, migration, deploy** `[~]`
- [x] `renv.lock` + npm lockfile; `web/vercel.json`; rewritten CI (`publish.yml`) with PR previews.
- [x] Vercel project **tidylabs** (`prj_ycuQilmtrHVcXnAR3Rg7LLbX2Kht`).
- [x] **Book rendering fix** — root-absolute links via `merge-sites.mjs` + `cleanUrls: true`,
  `trailingSlash: false`; verified `/x`, `/x/`, `/x.html` render with 0 failed assets.
- [x] `scripts/check-links.mjs` (1,322 links, 0 broken, 0 missing canonical).
- [ ] **Vercel 2FA** (owner) → production promote.
- [ ] **Move `tidylabs.id` + `www`** from old `r-learn-hub` → `tidylabs`; `www`→apex.
- [ ] Add GitHub secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
- [ ] Commit + push Phase 1–6; verify CI deploy (preview → production).
- [ ] Full WCAG 2.2 AA audit (keyboard, screen reader, mobile) + automated a11y in CI.
- [ ] Performance smoke + Core Web Vitals measurement.
- [ ] Retire `stats.fajardwnugroho.com`; disable GitHub Pages; delete root `CNAME`.
- [ ] Write the 404 page and (optionally) a search-results page.
- [ ] Remove `noindex` placeholders when content is ready (`/courses`, `/labs`, `/styleguide`).

Artifacts: `artifacts/phase6/`.

## 5.3 MVP acceptance criteria

- Browse learning paths without registering.
- Published chapters accessible on desktop and mobile.
- Roadmaps generated from structured metadata.
- Progress persists locally.
- Published R examples execute in declared environment.
- Code copyable; resources downloadable.
- Search works across published content.
- At least one real digital product purchasable. *(Deferred while payments are on hold.)*
- Consultation booking or service inquiry works.
- Courses/workshops have a clear registration path.
- Existing content and important URLs preserved.
- Required automated tests pass.
- No unfinished future feature presented as operational.

## 5.4 Decision log

| # | Decision | Choice |
|---|---|---|
| 1 | Brand pivot | Tidy Labs + `tidylabs.id`; redirect old domain |
| 2 | Architecture | Hybrid Astro + Quarto |
| 3 | Retheme | Yes — Tidy Labs tokens |
| 4 | Assets | Provided in `opendesign/`; use existing PNGs at 1x |
| 5 | Curriculum | 8 competencies; ML separate planned roadmap |
| 6 | Payment | Recommend Mayar; iPaymu alternative; **checkout on hold** |
| 7 | Design tool | Open Design prototype in `opendesign/` |
| 8 | Plan location | `master-plan.md` (this doc) |
| 9 | Styling | Prototype `tidy.css` as canonical; no Tailwind rewrite |
| 10 | Reader | Quarto custom template matching prototype shell |
| 11 | Chapter template | 8 sections + explicit 5-move method callout |
| 12 | Language | Mixed: English section titles + Indonesian prose |
| 13 | Mascot | Use existing PNGs at 1x (higher-res later) |
| 14 | Missing screens | Design in Open Design before each phase |
| 15 | Contrast fix | Use `--success-strong` for small success text |

## 5.5 Risks

| Risk | Mitigation |
|---|---|
| Dual build/token drift | Generate both from `tokens.json`; CI check |
| Token name collision (`--ink`) | Rename prototype on-accent to `--on-accent` |
| Prototype CSS uses `color-mix()` | Modern browsers only; add fallbacks if needed |
| Light success contrast | `--success-strong` for text |
| Low-res mascot PNGs | Use at 1x; request higher-res/SVG later |
| SEO duplication | Canonicals, sitemap, redirects |
| R version/package mismatch | renv lock; read CSV |
| webr performance | Minimal packages, lazy load, wait states |
| Commerce security | Hosted checkout, entitlements, no public files |
| Missing pages | Design in Open Design before phase |

## 5.6 Remaining work

### 5.6.1 Platform / launch (Phase 6)
- [ ] Owner completes **Vercel 2FA**; promote production.
- [ ] Move `tidylabs.id` (+`www`→apex) from `r-learn-hub` to `tidylabs`.
- [ ] Add GitHub secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`); first CI deploy.
- [ ] Commit + push Phase 1–6 (currently uncommitted) so CI builds a real commit.
- [ ] Retire `stats.fajardwnugroho.com`; disable GitHub Pages; delete root `CNAME`.
- [ ] 404 page; optional dedicated search-results page.
- [ ] Full WCAG 2.2 AA audit + automated a11y (axe/pa11y) in CI.
- [ ] Performance smoke / Core Web Vitals.
- [ ] Self-host fonts (currently Google Fonts); add dedicated OG image; higher-res/SVG mascot.
- [ ] Decide whether to commit `opendesign/` and `web/package-lock.json`.

### 5.6.2 Content — curriculum remaining (largest gap)
Existing chapters: 00.1, 00.2, 00.3, 01.1, 01.2, 01.3 (Penguins). Remaining by competency:

- [ ] **C1 Analytical Mindset** — partial; reframe 00.1/00.2, add provenance/bias framing.
- [ ] **C2 Understanding Data** — extend 00.3: grain, keys, population/sample, provenance, bias.
- [ ] **C3 Cleaning & Preparation** — extend 01.2: missingness (MCAR/MAR/MNAR), tidy/wide-long,
  joins & cardinality, units/dates, scaling/log.
- [ ] **C4 EDA** — done partially (01.1, 01.3); add relationships (Simpson, Anscombe, Datasaurus).
- [ ] **C5 Statistical Reasoning** — entirely new (estimation, CLT, CI, p-values, effect size, A/B).
- [ ] **C6 Business Analytics & Communication** — entirely new (weighted averages, pp vs %, KPI
  decomposition, cohorts, funnels, survivorship, memo).
- [ ] **C7 Vibes & Agentic Analytics** — entirely new (plans, tool use, permissions, approval, audit).
- [ ] **C8 Capstone** — entirely new (online-retail end-to-end + AI audit log).
- [ ] **ML roadmap** (regression/classification/clustering) — outline only.
- [ ] **Data Products & Automation roadmap** — outline only.
- [ ] Cheatsheet consolidation; per-chapter exercises; ensure every sandbox matches static output.

### 5.6.3 Datasets remaining
Present: `tips`, `tips_messy`, `penguins`.
- [ ] Commit small: `titanic`, `diamonds`, `anscombe`, `datasaurus`, `gapminder`.
- [ ] Trimmed + `data-raw/fetch.R` with checksums: `online_retail`, `olist`, `bike_sharing`.
- [ ] Synthetic: `order_lines`, `ab_test`.
- [ ] `data/<name>/README.md` (source, license, grain, reproduce) for each.

### 5.6.4 Commerce (on hold)
- [ ] Final provider (Mayar recommended, iPaymu alternative) after fee/settlement check.
- [ ] Hosted checkout, product files, entitlements/expiring downloads, refund flow.
- [ ] Finalize draft policies and product license text before enabling payments.

### 5.6.5 Known technical debt
- [ ] Quarto's own search still enabled alongside Pagefind in the book navbar.
- [ ] Quarto lives at repo root (target: `books/modern-analytics/`); merge link-rewrite + SEO
  injection are bridges.
- [ ] `/learn`, `/books` 301 to trailing-slash (harmless; decide canonical form).
- [ ] `_freeze/` for the new chapter is untracked (commit for CI speed).

### 5.6.6 Required inputs / decisions
- Owner: Vercel 2FA, GitHub secrets, domain move.
- `PUBLIC_INQUIRY_ENDPOINT`, `PUBLIC_NEWSLETTER_ENDPOINT` (else mailto / not-active note).
- Scheduling provider; analytics/privacy choice; whether `/talent` ships in MVP.

## 5.7 Agent operating instructions

Before implementation: inspect repo, read prompt + this plan + `opendesign/`, identify reusable
assets, document trade-offs, produce backlog with acceptance criteria, flag decisions.

During implementation: incremental; maintain docs/ADRs; avoid unnecessary dependencies; run tests
and report real results; preserve working features; never invent content/prices/credentials; ask
approval before destructive migrations or production deploy; never present planned features as live.

---

## 5.9 Enhancement sprint (2026-12-05)

Source: `documentations/prompt-design.md` enhancement prompt + founder feedback. Scope: polish the
existing implementation, not rebuild.

### Decisions taken
- **Dark mode hidden** (light forced) until QA; Astro toggle behind `PUBLIC_THEME_TOGGLE=1`.
- **One commercial page**: `/products` handles three kinds — `course`, `product`, `service` —
  with detail routes `/products/[slug]`. `/services`, `/courses`, `/labs` redirect to `/products`.
- **One active roadmap**: Data Analytics + AI Agent. ML and Data Products hidden (files kept for
  future placement).
- **GitHub removed** from customer-facing chrome (repo going private).
- **Brand**: forest-green primary (`--accent`), purple learning accent (`--learning`), warm
  off-white background.
- **Development board** at `/development` (kanban) + feedback form; **forum held** (decision pending).

### Done (this sprint)
- [x] Single authoritative metadata: `content/library.json` + `scripts/gen-content.mjs`
  (generates roadmap/book JSON) + `scripts/validate-content.mjs` (0 errors).
- [x] Reconciled roadmap: durations from lessons, “4 dari 8 milestone terbit”, “≈6.8 jam terbit /
  ≈18.8 jam jalur lengkap” (no fabricated 12-week claim).
- [x] `scripts/test-lessons.R`: executes every lesson R script + asserts 12 claims → **17/17 pass**.
- [x] GitHub navbar link removed; illustrative AI labelled “Ilustrasi AI”.
- [x] Dark mode hidden (Astro + Quarto), forced light.
- [x] Unified `/products` (course/product/service) with filters + detail + inquiry; redirects.
- [x] `/development` kanban + feedback form.
- [x] Brand retheme to forest green + purple learning accent; tokens regenerated.
- [x] Link check 1,243 links / 0 broken / 0 missing canonical; Playwright: 0 console errors,
  no mobile overflow, details render for all 3 kinds.
- [x] `/resources` rebuilt from `content/resources.json` (cheatsheets + 3 datasets + R scripts/figures).
- [x] `/404` page.
- [x] Roadmap module details: objectives, lessons, prerequisites, completion criteria (expandable).
- [x] “Recommended next lesson” on `/learn`, advances from `tl-lessons` progress.
- [x] axe accessibility smoke (`web/scripts/check-a11y.mjs`) wired into CI (non-blocking):
  11 of 12 routes at 0 violations; only the quarto-live exercise “Run” button label on the
  chapter remains (library-controlled).
- [x] Reader **learner modes**: Understand / Implement / Collaborate **filter** the sections
  (not just anchors), with reset; works on both the book reader and the native reader.
- [x] **Clearer next-lesson** card at the end of each chapter (sidebar order; falls back to
  “modul selesai → roadmap” on the last lesson).
- [x] Roadmap **visual journey view** with a Daftar/Perjalanan toggle (accessible list view
  retained; choice persisted in `tl-roadmap-view`).
- [x] **Quarto→Astro lesson extraction** (phase 2): `scripts/build-lessons.mjs` extracts
  rendered chapter bodies + head assets + scripts into `web/src/generated/`, and a native
  route `/lessons/[id]` renders them with working `{webr}` editor (verified: 0 errors,
  editor mounts, figure loads). Book routes remain canonical until the native shell is
  fully unified.

### Remaining from the enhancement prompt
- [ ] One genuinely bookable consultation via **Mayar** (schedule + payment); checkout on hold.
- [ ] Prepare one real digital product (docs, license, demo, purchase process).
- [x] Performance: `web/scripts/check-perf.mjs` (LCP/CLS/TBT budgets) wired into CI
  (non-blocking); all 6 key routes pass locally.
- [ ] Remaining axe item: quarto-live exercise button label contrast (upstream component).
- [x] Native reader `/lessons/[id]` rebuilt on a Quarto-skeleton 3-column layout:
  **left = lesson list, centre = article, right = info rail** (module, summary, competencies,
  objectives, prerequisites, on-page TOC, next lesson). Quarto inline styles now extracted;
  `web/src/styles/lesson.css` maps code/tables/callouts/figures to Tidy tokens. Grid
  placement pinned with a last-loaded inline override because Quarto's bootstrap CSS sets
  `aside{grid-column}`. Roadmap/book/recommended next link to `/lessons/*`.
- [x] Visual journey: prerequisite text + branch tags (`↳ ms-N`) for non-linear dependencies;
  prerequisite graph lives in `library.json` (`prerequisitesMilestones`).
- [x] Module `ms-7` renamed **“Vibe Analytics”** (subtitle “Vibe & agentic analytics”).
- [x] Dev parity: `build-lessons.mjs` mirrors book `site_libs` into `web/public/books/`
  so `/lessons` assets resolve under `astro dev` (the 404s were dev-only, never in the build).
- [ ] Forum decision (external community vs hosted) — held.
- [ ] Vercel 2FA + domain move + CI secrets + commit/push + retire old domain.

### Test report (local, latest)
- `validate-content.mjs`: lessons 6 (published 6), competencies 10, milestones 8, 0 errors.
- `test-lessons.R`: 17 passed, 0 failed.
- `check-links.mjs`: 1,431 links, 0 broken, 0 pages missing canonical.
- `check:a11y` (axe): 1 violation total (upstream quarto-live run button); all other routes 0.
- `check:perf` (CWV): LCP ≤ 68ms, CLS 0, TBT 0 on all 6 key routes; 0 budget breaches.
- Playwright: home theme=light, toggle=0, accent #2f6b4f, learning #6339d6, github links=0;
  products 7 cards / 3 kinds / filter works; all detail routes render; development 3 columns /
  11 cards; roadmap 8 milestones / 4 published; 0 console errors; no mobile overflow.

---

## 5.10 Landing: single Vibe Analytics mind map (2026-12-06)

Founder feedback: one learning map, no per-topic roadmaps; mind-map structure; click a module
to open learning directly with a checklist; leaner nav.

### Done
- [x] Curriculum renamed **Vibe Analytics** everywhere (roadmap title + module `ms-7`).
- [x] Single roadmap only; per-topic roadmap pages/links removed. `/learn/roadmaps*`, `/learn`
  redirect to `/#peta`.
- [x] Landing rebuilt: lean hero + **radial mind map** (center "Vibe Analytics", 8 modules in a
  ring, connector lines, status colors) + book strip + products strip.
- [x] Mind map is responsive (radial on desktop, stacked list on mobile) and shows completed
  modules from `tl-progress:data-analytics`.
- [x] New module pages `/learn/[slug]` (8 routes): module intro, lesson list with per-lesson
  checkboxes, objectives, prerequisites/dependencies, "tandai modul" completion, prev/next.
- [x] Navbar leaner: Peta · Products · Resources (Roadmap removed; Development moved to footer).
- [x] Router/source slugs added to `library.json`; `gen-content` carries `slug`/`summary`.
- [x] Module click → learning section; completion syncs with the mind map and lessons.
- [x] **Learning map v3 (node map)**: organic layout on a dotted canvas with a horizontal
  trunk and up/down branches. Curved prerequisite **paths with arrowheads**, soft stage bands
  (Fondasi → Siapkan & Jelajah → Putuskan → Vibe & Kirim), a status legend, and cards showing
  status/duration/lesson count. **Hover a node highlights only its prerequisite paths.**
  Mobile (<820px) falls back to an ordered list.
- [x] **Map v4/v5**: organic feel (varied node widths, subtle rotation, wavier cubic curves)
  and a **current-path trail**: only the frontier (prerequisite done → next not done) glows as a
  flowing dashed line, so users see where they are now. Readiness is computed from the data
  (all prerequisites done, self not), so the trail and the **“◉ di sini”** marker always agree
  and point at the exact next step(s). Cards state dependencies explicitly: **“Mulai di sini”**
  or **“Butuh 01 · 03”**. Legend is three labelled pills — **Selesai / Sedang dijalani /
  Prasyarat** — with an animated swatch for the frontier path.
- [x] **Completed wires**: an edge whose two modules are both done now renders as a **solid
  green line** (arrowheads recoloured via `context-stroke`); the frontier stays an animated
  dash, so walked paths read as solid and "where you are" reads as moving.
- [x] **Progress model unified (bug fix)**: `tl-lessons` (per-lesson) is the single source of
  truth. Module completion is **derived** (all lessons done), never a separate manual flag.
  Map, module page, ring, trail, and “di sini” all read the same derivation, so checking
  lessons now updates the map. Cross-tab sync via the `storage` event. No database needed —
  anonymous local progress is the correct model for a no-account product.
- [x] **Module page redesign**: hero card with stage badge, facts (duration/lessons/stage),
  prerequisite chips (or “mulai di sini”), a **progress ring** driven by lesson checkboxes,
  richer lesson cards, objectives, “modul yang membutuhkan ini”, and prev/next.
- [x] Removed the “Buku pendamping” section from the landing.
- [x] “Butuh bantuan?” now focuses on **1:1 / group private coaching** and **implementation**.

### Verified
- Links 1591 / 0 broken / 0 canonical missing · content 0 errors · R 17/17.
- axe: 0 violations (14 routes). CWV: 0 breaches. No mobile overflow at 390px.
- Screenshots: `artifacts/landing-mindmap/`.

---

## 5.11 Workflow section above the learning map (2026-12-06)

`content/workflow.json` holds the seven-stage analyst workflow (Frame → Ingest → Validate →
Explore → Pilih alat → Validate hasil → Communicate) with each stage's deciding question,
artifact, and the module it maps to. `web/src/components/Workflow.astro` renders it as a
**SVG diagram** — sequential nodes, one decision node, three callback loops (grain salah /
ada anomali / asumsi gagal), a legend, and a per-stage question list. It sits directly above
“Peta belajar”, and each node links to its module.

### Alignment check (workflow ↔ map)
| Workflow stage | Map module | Status |
|---|---|---|
| 1 Frame | 01 Analytical Mindset | aligned |
| 2 Ingest | 02 Understanding Data | aligned |
| 3 Validate | 03 Data Cleaning & Preparation | aligned |
| 4 Explore | 04 Exploratory Data Analysis | aligned |
| 5 Pilih alat (decision) | 05 Statistical Reasoning | aligned (model decision) |
| 6 Validate hasil | 06 Business Analytics & Communication | partial — module is broader |
| 7 Communicate | 06 Business Analytics & Communication | aligned |
| cross-cutting copilot | 07 Vibe Analytics | aligned |
| end-to-end | 08 Capstone | aligned |

### v8/v9 changes (founder feedback)
- Workflow nodes show **title only** (numbering removed).
- Each stage is tagged with an **actor**: **Human-led** (Frame, Butuh model?, Validate hasil) vs
  **AI-assisted** (Ingest, Validate, Explore, Communicate) via a pill badge on the node, a border
  tint, and a 2-item legend above the diagram (`content/workflow.json` `actor`/`actorNote`).

### v7 changes (founder feedback)
- **Diamond fixed (root cause: invisible fill)**: besides the stacking context, the fill was
  `#fbf8ff` (~= canvas `#fafafc`), so it only showed on hover. Now the rhombus uses a real
  lavender fill (`--learning-soft #eee8fa`) + 2px purple border + soft shadow, visible at rest.
- **Peta belajar mobile**: default view is **Daftar (list)**. Switching to **Peta** now shows the
  **full desktop map (1100px)** that scrolls horizontally, so cards keep their desktop width
  instead of being squeezed.

### v6 changes (founder feedback)
- Workflow node 5 is now a **diamond** with the label **“Butuh model?”** (decision shape).
- Other nodes are **square step boxes** (thin border, no top accent bar / no card shadow).
- **Communicate** node widened to 196px.
- (superseded by v7) mobile map attempt: full-width cards on a spine — replaced because it
  rendered as a list, not a map.

### v4/v5 changes (founder feedback)
- Workflow: **icon nodes** (route/download/shield/chart/layers/check/mail), **animated flowing
  wires** (`wf-wire-flow` dash animation, staggered), and all edge/loop labels (ya, tidak,
  grain salah, ada anomali, asumsi gagal) sit **on the line** as centred pills.
- Workflow legend bar removed; modal no longer shows a “Buka modul” CTA (modules not mapped yet).
- Peta belajar: removed the stage labels bar (“Fondasi / Siapkan & Jelajah / Putuskan /
  Vibe & Kirim”) and the tinted zone bands (“outer space”); mobile cards widened (≈210px) with
  horizontal scroll.
- Removed a second duplicated CSS block (again) — `pages.css` now has one map/module/workflow
  block each.

### v3 changes (visual polish)
- **Workflow legend moved to the top** as a horizontal bar (like the map legend); the
  definition panel was removed from the page.
- **Click a stage → modal** (`<dialog>`) with pertanyaan penentu, artefak, “kenapa penting”,
  and a “Buka modul” button; closes on backdrop/Esc/×.
- **Edge labels sit on the line** as small pills (ya / tidak), so they read as part of the wire
  instead of floating text.
- **Learning map scrolls horizontally** (keeps a legible min-width) on both desktop and mobile
  instead of squeezing or replacing with a list; mobile keeps the Peta/Daftar toggle.
- Removed a duplicated ~19KB CSS block in `pages.css`.

### v2 changes (after founder review)
- Diagram geometry now matches the reference: main row, **“Pilih alat?” raised above** with a
  dashed **tidak** shortcut straight to Communicate, **Validate hasil lowered** below, and the
  three labelled loops (grain salah / ada anomali / asumsi gagal).
- **Click a stage → definition card** (pertanyaan penentu, artefak, kenapa penting, plus a link
  to the module). The info card starts empty with a hint.
- Legend is labelled and explicit (urutan / percabangan ya-tidak / loop / Vibe copilot).
- **Peta belajar on mobile now stays a map** (scaled) with an optional Daftar toggle.
- Workflow stages are **not** navigation — the diagram explains the method; only the definition
  card offers a “Buka modul” link.

**Alignment note (unchanged):** stages 6–7 map to one module (06 Business Analytics &
Communication). Recommended resolution: **split 06** into `06 Validate hasil` + `07 Communicate`
and shift Vibe→08, Capstone→09 — this gives a 9-module map that matches the 7 stages + copilot +
capstone exactly. Deferred until content for those modules exists.

---

## 5.12 Hide book navigation + visual asset integration (2026-12-07)

Founder directive: hide the book ("Versi buku ↗" and all `/books` navigation) from the
platform, hide the lesson right rail until real reference content exists, integrate the supplied
asset kit, and make the {webr} loading state a quiet background indicator. Workflow "actor"
legend and Vibe/Capstone rail were explicitly dropped (v10 reverted).

### Book navigation hidden (presentation only; Quarto pipeline kept)
- Removed `/books` entry points: Footer "Books", SearchDialog book rows, `/labs` "Baca buku",
  `/404` book block, `/about` "Baca buku" + copy, lesson topbar **"Versi buku ↗"**,
  `gen-content` roadmap `relatedBook`.
- `gen-content.mjs` no longer derives `content/book.json`; `/books` index is a `noindex` stub
  that redirects to `/#peta`.
- `build-lessons.mjs`: rewrites in-body book anchors to native `/lessons/<id>` (or `/#peta`),
  drops `rel=next/prev` head links, and serves assets from neutral **`/book-assets/`**
  (`site_libs`, per-chapter figure dirs, `data/`, `R/`) instead of `/books/...`.
  webr resource manifests (`vfs-file`/`webr-data`, base64 JSON) are rewritten to
  `/book-assets/data/...`.
- `merge-sites.mjs`: injects `<meta name="robots" content="noindex, follow">` into every
  merged book page (Pagefind honors noindex, so book pages leave search). `/books/*` stays
  reachable (no dead links) but unlinked.
- Resource downloads (`content/resources.json`) still point at `/books/...` data/cheatsheet/R
  files — they are downloads, not navigation, and resolve because `/books` remains served.

### Lesson right rail hidden
- Removed the module facts / ringkas / kompetensi / tujuan / prasyarat / TOC / berikutnya rail;
  replaced with an empty `data-lesson-rail` stub (`hidden`). Article now full width
  (3-col grid → 2-col in `lesson.css` + inline override). Learner modes, completion, pager kept.
  A `references` field can later populate the stub from `build-lessons.mjs` without re-layout.

### Visual assets
- Copied the kit → `web/public/assets/tidy/` (brand, mascot, icons/{competencies,illustrated,
  pencil-color,pencil-outline}, illustrations/{learning,commercial,roadmap}, decorative).
  Favicon → `brand/brand-mark.svg`.
- Warm **plates** (`.plate-warm` + `--warm`/`--warm-line`, `object-fit: cover`, fixed aspect):
  Home hero → `mascot/hero-thinking.webp`; 404 → `mascot/sleeping.webp`; module hero competency
  icon; product cards → `illustrations/commercial/*`; footer leaf-sprig accent (decorative,
  `aria-hidden`, lazy).
- Competency→icon map in `/learn/[slug]`: reasoning, data-literacy, database, density,
  statistics, consultation, ai, target.

### {webr} background indicator
- Restyled `#exercise-loading-indicator` in `lesson.css`: fixed bottom-center pill,
  `role="status" aria-live="polite"`, `pointer-events:none`, z-index below chrome,
  reduced-motion safe; plus a 2px indeterminate top progress line while `body.is-webr-loading`.
- Small inline shim in `/lessons/[slug]` localizes status text to Indonesian
  ("Menyiapkan R…", "Mengunduh paket: …", "Mengunduh <file>…") and toggles the top line.
  In-cell spinner kept.

### Verified
- `build:all` clean; link check **0 broken / 0 canonical missing** (no `/books` chrome links);
  axe **0 violations**; CWV **0 breaches** (6 routes); no mobile overflow at 390px;
  lesson page **0 console errors** (webr data 404s fixed via `/book-assets/data`).
  Screenshots: `artifacts/visual-integration/`.

---

# Appendices

## A. Current chapter → competency mapping

| Chapter | Competency | Action |
|---|---|---|
| 00.1 Kenapa baca kode | Analytical Mindset | keep, reframe |
| 00.2 Anatomi baris R | Analytical Mindset | keep |
| 00.3 Data frame & tipe | Understanding Data | keep, extend |
| 01.1 Mean/median/IQR/outliers | Exploratory Data Analysis | keep |
| 01.2 Ingest & validate | Cleaning & Preparation | keep, extend |
| `opendesign` Beyond the Average (Penguins) | Exploratory Data Analysis | author into book |
| (planned) Inference | Statistical Reasoning | new |
| (planned) Business metrics | Business & Communication | new |
| (planned) Agentic | Vibes & Agentic | new |
| (planned) Capstone | Capstone | new |
| old regression/classification/clustering | ML roadmap (planned) | defer |

## B. Payment comparison

| Criterion | Mayar | iPaymu |
|---|---|---|
| Hosted checkout/invoices | Strong | Moderate |
| Digital products/subscriptions | Strong | Moderate |
| VA/QRIS/retail | Moderate | Strong |
| API control | Moderate | Strong |
| MVP speed | **High** | Medium |
| Recommended for MVP | **Yes (default)** | If gateway control needed |

Verify fees, settlement, refunds, tax/invoice, sandbox, paid-file delivery before deciding.

## C. References

- Astro — <https://docs.astro.build/>
- Quarto — <https://quarto.org/docs/>
- Pagefind — <https://pagefind.app/>
- R4DS 2e — <https://r4ds.hadley.nz/>
- Lucide — <https://lucide.dev/>

## D. Open Design audit findings and resolutions

1. **Body font** — prototype uses Inter for body/UI; our retheme used serif. **Resolved:** body/UI
   Inter; display Source Serif 4.
2. **Dark tokens** — differ from our retheme. **Resolved:** adopt prototype values (§2.3).
3. **Radii** — prototype 8/12/18/24. **Resolved:** adopt.
4. **Token name collision** — prototype `--ink` = on-accent. **Resolved:** rename to `--on-accent`.
5. **Chapter template** — prototype is 8 sections + 5-move list. **Resolved:** adopt 8-section
   template with explicit 5-move callout and a required closing memo block.
6. **Language** — English titles + Indonesian prose. **Resolved:** approved mixed headings.
7. **R reproducibility** — script uses `palmerpenguins` but comment says CSV; versions differ.
   **Resolved:** read `penguins.csv` (or add package) and pin via renv; regenerate figure.
8. **Missing screens** — `/learn`, `/books`, product detail, service detail, About/Contact,
   policies, 404, search results. **Resolved:** design in Open Design before each phase.
9. **Missing assets** — fonts not loaded; no favicon/OG; low-res mascots. **Resolved:** self-host
   fonts; add favicon/OG; use PNGs at 1x for now.
10. **Light success contrast** — `#15966A` on white = 3.75. **Resolved:** `--success-strong`
    `#0E7A55` for small text.

---

*End of Tidy Labs MVP master plan v2.1. Next: founder review → Phase 1 implementation.*

## 5.8 Vercel deployment runbook (Phase 6)

**Project:** `tidylabs` — `prj_ycuQilmtrHVcXnAR3Rg7LLbX2Kht` (team `team_VELBEBIehwdwgLODUYMKtI6H`).
**Artifact:** `web/dist` via `vercel build --prebuilt` (Vercel does not build; Actions does).

**GitHub secrets required:** `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

**Pipeline:** `quarto render` → `web: npm ci && npm run build:all` → `npm run check:links` →
`vercel pull` → `vercel build [--prod]` → `vercel deploy --prebuilt [--prod]`. PRs get preview
URLs; `main` deploys production.

**Domain:** `tidylabs.id` + `www` currently attached to old `r-learn-hub`; move to `tidylabs`
after detaching there. `www` → apex redirect. Retire `stats.fajardwnugroho.com` at cutover;
GitHub Pages disabled.

**Config notes:** `cleanUrls: true`, `trailingSlash: false` (Vercel serves book pages extensionless;
`merge-sites.mjs` makes every book link/asset root-absolute and strips `.html`, so pages render
identically at `/x`, `/x/`, and `/x.html`). Canonical uses the extensionless URL.. `/sessions/*` → `/books/modern-analytics/sessions/*`.

**Rollback:** Vercel instant rollback to the previous deployment; re-run the workflow.

**Cutover checklist:**
- [ ] Complete Vercel 2FA (owner).
- [ ] Detach `tidylabs.id` + `www` from `r-learn-hub`; attach to `tidylabs`.
- [ ] Add the three GitHub secrets; run workflow; verify PR preview.
- [ ] Promote production; verify all routes, canonical, sitemap, search, progress on `tidylabs.id`.
- [ ] Retire old domain; disable GitHub Pages; delete root `CNAME`.

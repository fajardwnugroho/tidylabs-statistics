// Validate the canonical content library and cross-check derived sources.
// Usage: node scripts/validate-content.mjs [--strict]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const strict = process.argv.includes("--strict");

const lib = JSON.parse(fs.readFileSync(path.join(root, "content/library.json"), "utf8"));
const roadmapJson = JSON.parse(
  fs.readFileSync(path.join(root, "content/roadmaps/data-analytics.json"), "utf8")
);
const offerings = JSON.parse(fs.readFileSync(path.join(root, "content/offerings.json"), "utf8"));

const errors = [];
const warnings = [];

function dupes(items, key = "id") {
  const seen = new Map();
  for (const it of items) {
    if (!it[key]) errors.push(`missing ${key}: ${JSON.stringify(it).slice(0, 60)}`);
    seen.set(it[key], (seen.get(it[key]) || 0) + 1);
  }
  for (const [k, n] of seen) if (n > 1) errors.push(`duplicate ${key} "${k}" (${n})`);
}

const competencyIds = new Set(lib.competencies.map((c) => c.id));
const lessonById = new Map(lib.lessons.map((l) => [l.id, l]));
const bookIds = new Set(lib.books.map((b) => b.id));

dupes(lib.lessons);
dupes(lib.competencies);
dupes(lib.books);

for (const l of lib.lessons) {
  if (!bookIds.has(l.book)) errors.push(`lesson ${l.id}: unknown book ${l.book}`);
  if (!l.quartoFile || !fs.existsSync(path.join(root, l.quartoFile))) {
    errors.push(`lesson ${l.id}: quartoFile missing: ${l.quartoFile}`);
  }
  if (!(l.durationMinutes > 0)) errors.push(`lesson ${l.id}: invalid duration`);
  for (const c of l.competencies || []) {
    if (!competencyIds.has(c)) errors.push(`lesson ${l.id}: unknown competency ${c}`);
  }
  for (const p of l.prerequisites || []) {
    if (!lessonById.has(p)) errors.push(`lesson ${l.id}: unknown prerequisite ${p}`);
    else if (lessonById.get(p).status !== "published" && l.status === "published") {
      warnings.push(`lesson ${l.id} published but prerequisite ${p} is ${lessonById.get(p).status}`);
    }
  }
}

const publishedLessons = lib.lessons.filter((l) => l.status === "published");
const roadmap = lib.roadmaps.find((r) => r.id === "data-analytics");
if (!roadmap) errors.push("missing data-analytics roadmap in library");

let publishedMinutes = 0;
let totalMinutes = 0;
for (const m of roadmap?.milestones || []) {
  if (!["published", "dev", "planned"].includes(m.status)) {
    errors.push(`milestone ${m.id}: invalid status ${m.status}`);
  }
  let minutes = 0;
  for (const id of m.lessonIds || []) {
    const l = lessonById.get(id);
    if (!l) {
      errors.push(`milestone ${m.id}: unknown lesson ${id}`);
      continue;
    }
    minutes += l.durationMinutes;
    if (m.status === "published" && l.status !== "published") {
      errors.push(`milestone ${m.id} published but lesson ${id} is ${l.status}`);
    }
  }
  m._minutes = minutes || m.durationMinutes || 0;
  if (m.status === "published") {
    if (!m.lessonIds?.length) warnings.push(`milestone ${m.id} published but has no lessons`);
    publishedMinutes += m._minutes;
  }
  totalMinutes += m._minutes;
}

// Every published lesson must be referenced by a published milestone.
const referenced = new Set(roadmap?.milestones.flatMap((m) => m.lessonIds || []));
for (const l of publishedLessons) {
  if (!referenced.has(l.id)) warnings.push(`published lesson ${l.id} not linked to any milestone`);
}

// Cross-check the derived roadmap JSON links/durations.
const roadmapLessons = roadmapJson.milestones.flatMap((m) => m.lesson?.href || []);
for (const href of roadmapLessons) {
  const id = lib.lessons.find((l) => l.path === href || `/lessons/${l.id}` === href);
  if (!id) errors.push(`roadmap/data-analytics.json lesson href has no matching lesson: ${href}`);
}

// Offerings must have slug + a valid kind.
dupes(offerings, "slug");
const KINDS = new Set(["course", "product", "service"]);
for (const o of offerings) {
  if (!KINDS.has(o.kind)) errors.push(`offering ${o.slug}: invalid kind ${o.kind}`);
}

console.log("Content validation");
console.log("------------------");
console.log(`lessons: ${lib.lessons.length} (published ${publishedLessons.length})`);
console.log(`competencies: ${lib.competencies.length}`);
console.log(`milestones: ${roadmap?.milestones.length} · published minutes: ${publishedMinutes} · total minutes: ${totalMinutes}`);
console.log(`errors: ${errors.length} · warnings: ${warnings.length}`);
for (const e of errors) console.log(`  ERROR ${e}`);
for (const w of warnings) console.log(`  WARN  ${w}`);

if (strict && errors.length) process.exit(1);
if (errors.length) process.exit(1);

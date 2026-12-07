// Generate derived content from content/library.json (single source).
// Writes: content/roadmaps/data-analytics.json, content/roadmaps.json, content/book.json
// Run: node scripts/gen-content.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lib = JSON.parse(fs.readFileSync(path.join(root, "content/library.json"), "utf8"));

const lessonById = new Map(lib.lessons.map((l) => [l.id, l]));
const competencyById = new Map(lib.competencies.map((c) => [c.id, c]));
const roadmap = lib.roadmaps.find((r) => r.id === "data-analytics");

const LESSON_PATH = (l) => `/lessons/${l.id}`;

const STATUS_LABEL = {
  published: "Published",
  dev: "In development",
  planned: "Planned",
};

function minutesLabel(min) {
  if (!min) return null;
  if (min < 60) return `${min} min`;
  const h = min / 60;
  return Number.isInteger(h) ? `${h} jam` : `${h.toFixed(1)} jam`;
}

function fmtTotal(min) {
  const h = Math.round((min / 60) * 10) / 10;
  return `${h} jam`;
}

// Preserve narrative copy from the existing generated file if present.
const existingPath = path.join(root, "content/roadmaps/data-analytics.json");
const existing = fs.existsSync(existingPath)
  ? JSON.parse(fs.readFileSync(existingPath, "utf8"))
  : { milestones: [] };
const existingMs = new Map((existing.milestones || []).map((m) => [m.id, m]));

const milestones = roadmap.milestones.map((m, i) => {
  const old = existingMs.get(m.id) || {};
  const lessons = (m.lessonIds || []).map((id) => lessonById.get(id)).filter(Boolean);
  const published = lessons.filter((l) => l.status === "published");
  const minutes =
    m.durationMinutes ||
    lessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0);
  const competency = lessons[0]?.competencies?.[0] || old.competency || null;
  const first = published[0];
  const tags = [
    minutesLabel(minutes),
    ...(first?.competencies || []).map((c) => competencyById.get(c)?.title).filter(Boolean),
  ].filter(Boolean);

  return {
    id: m.id,
    slug: m.slug,
    stage: m.stage,
    stageLabel: m.stageLabel,
    num: String(i + 1).padStart(2, "0"),
    title: m.title,
    subtitle: m.subtitle || "",
    summary: m.summary || "",
    status: m.status,
    statusLabel: STATUS_LABEL[m.status] || m.status,
    description: old.description || `Kompetensi: ${m.title}.`,
    tags,
    competency: competency || "—",
    durationMinutes: minutes,
    objectives: m.objectives || [],
    lessons: lessons.map((l) => ({ title: l.title, number: l.number, path: LESSON_PATH(l), durationMinutes: l.durationMinutes })),
    lessonIds: lessons.map((l) => l.id),
    prerequisites: [],
    requires: (m.prerequisitesMilestones || []).map((rid) => {
      const rm = roadmap.milestones.find((x) => x.id === rid);
      return rm ? { id: rm.id, num: String(roadmap.milestones.indexOf(rm) + 1).padStart(2, "0"), title: rm.title, slug: rm.slug } : { id: rid };
    }),
    requiresIds: m.prerequisitesMilestones || [],
    completion: published.length
      ? ["Semua pelajaran di modul ini ditandai selesai", "Latihan tiap bab dikerjakan", "Memo/latihan akhir ditulis"]
      : [],
    lesson:
      first && m.status === "published"
        ? { label: `Buka bab ${first.number}`, href: LESSON_PATH(first) }
        : null,
  };
});

const publishedMs = milestones.filter((m) => m.status === "published");
const publishedMinutes = publishedMs.reduce((s, m) => s + (m.durationMinutes || 0), 0);
const totalMinutes = milestones.reduce((s, m) => s + (m.durationMinutes || 0), 0);

const detail = {
  slug: "data-analytics",
  title: roadmap.title,
  eyebrow: "Learning roadmap",
  headline: "Satu peta untuk analytics dengan vibe dan agentic workflow.",
  lead:
    roadmap.tagline ||
    "Satu jalur dari cara berpikir sampai capstone, dengan kolaborasi AI di setiap modul.",
  meta: [
    `${publishedMs.length} dari ${milestones.length} milestone terbit`,
    roadmap.level,
    `≈ ${fmtTotal(publishedMinutes)} konten terbit`,
    `≈ ${fmtTotal(totalMinutes)} jalur lengkap`,
    ...(roadmap.tools || []),
  ],
  note: "Pelajaran yang sudah terbit tidak pernah dikunci. Progres disimpan di browser ini.",
  outcomes: [
    "Merumuskan pertanyaan analitis dan konteks keputusannya.",
    "Menyiapkan data dengan skrip yang bisa dijalankan ulang.",
    "Memvalidasi angka dan menyebut ketidakpastian dengan jujur.",
    "Menulis memo bisnis yang bisa ditindaklanjuti.",
  ],
  relatedBook: null,
  stages: roadmap.stages || [],
  milestones,
};

fs.writeFileSync(
  path.join(root, "content/roadmaps/data-analytics.json"),
  JSON.stringify(detail, null, 2) + "\n"
);

// Summary cards: only visible roadmaps are listed; others are kept but hidden.
const summaries = [
  {
    slug: "data-analytics",
    title: roadmap.title,
    status: "active",
    statusLabel: "Active",
    level: roadmap.level,
    description:
      "Dari analytical mindset sampai capstone, dengan kolaborasi AI di setiap milestone.",
    milestones: milestones.length,
    levelShort: `≈ ${fmtTotal(publishedMinutes)} terbit · ${roadmap.tools.join(" + ")}`,
    glyph: "chart",
    href: "/learn/roadmaps/data-analytics",
    visible: true,
  },
];
fs.writeFileSync(
  path.join(root, "content/roadmaps.json"),
  JSON.stringify(summaries, null, 2) + "\n"
);

// Book navigation is hidden from the platform; book.json is no longer generated.

console.log(
  `Generated content from library: ${milestones.length} milestones`
);
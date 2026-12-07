// Manage module/lesson publication status safely, then regenerate derived content.
// Usage:
//   node scripts/status.mjs list
//   node scripts/status.mjs set <milestone-id|lesson-id> <published|dev|planned>
//
// Editing content/library.json is the single source of truth; this helper keeps it
// consistent (validates status, checks lessons exist, warns on published milestones
// whose lessons are not published) and re-runs gen-content.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libPath = path.join(root, "content/library.json");
const VARIANTS = ["published", "dev", "planned"];
const LABEL = { published: "Published", dev: "In development", planned: "Planned" };

const lib = JSON.parse(fs.readFileSync(libPath, "utf8"));
const roadmap = lib.roadmaps.find((r) => r.id === "data-analytics");
const lessons = new Map(lib.lessons.map((l) => [l.id, l]));

function findMilestone(key) {
  return (roadmap?.milestones || []).find((m) => m.id === key || m.slug === key);
}

function list() {
  console.log("MILESTONES");
  for (const m of roadmap?.milestones || []) {
    const ids = m.lessonIds || [];
    const lessonStates = ids.map((id) => `${id}:${lessons.get(id)?.status ?? "?"}`).join(", ");
    console.log(
      `  ${m.id.padEnd(5)} ${(m.slug || "").padEnd(24)} ${LABEL[m.status].padEnd(16)} lessons=[${lessonStates}]`
    );
  }
  console.log("\nLESSONS");
  for (const l of lib.lessons) {
    console.log(`  ${l.id.padEnd(26)} ${String(l.number).padEnd(5)} ${LABEL[l.status]}`);
  }
}

function setStatus(key, status) {
  if (!VARIANTS.includes(status)) {
    console.error(`invalid status "${status}". Use one of: ${VARIANTS.join(", ")}`);
    process.exit(1);
  }

  // Lesson first (a lesson id is unique and does not collide with milestone ids).
  const lesson = lessons.get(key);
  if (lesson) {
    const prev = lesson.status;
    lesson.status = status;
    fs.writeFileSync(libPath, JSON.stringify(lib, null, 2) + "\n");
    console.log(`lesson ${lesson.id}: ${LABEL[prev]} → ${LABEL[status]}`);
    execFileSync("node", [path.join(root, "scripts/gen-content.mjs")], { stdio: "inherit" });
    execFileSync("node", [path.join(root, "scripts/validate-content.mjs")], { stdio: "inherit" });
    return;
  }

  const ms = findMilestone(key);
  if (!ms) {
    console.error(`no milestone (id/slug) or lesson with key "${key}"`);
    process.exit(1);
  }
  const prev = ms.status;
  ms.status = status;

  // Guard: publishing a milestone requires all its lessons published.
  if (status === "published") {
    const bad = (ms.lessonIds || []).filter((id) => lessons.get(id)?.status !== "published");
    if (bad.length) {
      ms.status = prev;
      console.error(
        `refused: milestone ${ms.id} has lessons not published: ${bad.join(", ")}.` +
          `\nPublish the lessons first (set each lesson below), then retry.`
      );
      process.exit(1);
    }
  }

  fs.writeFileSync(libPath, JSON.stringify(lib, null, 2) + "\n");
  console.log(`milestone ${ms.id} (${ms.slug}): ${LABEL[prev]} → ${LABEL[status]}`);

  execFileSync("node", [path.join(root, "scripts/gen-content.mjs")], { stdio: "inherit" });
  execFileSync("node", [path.join(root, "scripts/validate-content.mjs")], { stdio: "inherit" });
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "list" || !cmd) {
  list();
} else if (cmd === "set") {
  if (!a || !b) {
    console.error("usage: node scripts/status.mjs set <milestone-id|slug> <published|dev|planned>");
    process.exit(1);
  }
  setStatus(a, b);
} else {
  console.error(`unknown command "${cmd}". Use: list | set <id> <status>`);
  process.exit(1);
}

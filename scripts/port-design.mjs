// Port the Open Design prototype into the Astro app:
// - copy tidy.css, strip its token blocks (tokens.css is generated), rename --ink -> --on-accent
// - copy tidy.js and mascot/illustration assets
// Run: node scripts/port-design.mjs
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const src = path.join(root, "opendesign/assets");
const outStyles = path.join(root, "web/src/styles");
const outPublic = path.join(root, "web/public");

fs.mkdirSync(outStyles, { recursive: true });
fs.mkdirSync(path.join(outPublic, "assets"), { recursive: true });
fs.mkdirSync(path.join(outPublic, "scripts"), { recursive: true });

let css = fs.readFileSync(path.join(src, "tidy.css"), "utf8");

// Remove the :root and dark token blocks; they live in generated tokens.css.
css = css.replace(/\n:root \{[\s\S]*?\n\}\n/, "\n");
css = css.replace(/\nhtml\[data-theme="dark"\] \{[\s\S]*?\n\}\n/, "\n");

// The prototype uses --ink for "text on accent"; our Quarto layer uses --ink for text.
css = css.replaceAll("var(--ink)", "var(--on-accent)");

// Success is 3.75:1 on white; use the darker variant for text/icons.
css = css.replaceAll("color: var(--success)", "color: var(--success-strong)");

css =
  "/* Ported from opendesign/assets/tidy.css. Tokens live in tokens.css. */\n" +
  css;

fs.writeFileSync(path.join(outStyles, "tidy.css"), css);

// Port tidy.js and make the theme toggle system-aware + explicit, matching Quarto.
let js = fs.readFileSync(path.join(src, "tidy.js"), "utf8");
js = js.replace(
  "try {\n    var saved = localStorage.getItem('tl-theme');\n    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);\n  } catch (e) {}",
  "root.setAttribute('data-theme', 'light');"
);
js = js.replace(
  "var root = document.documentElement;",
  `var root = document.documentElement;
  function effectiveDark() {
    var a = root.getAttribute("data-theme");
    if (a) return a === "dark";
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch (e) { return false; }
  }`
);
js = js.replaceAll(
  "var dark = root.getAttribute('data-theme') === 'dark';",
  "var dark = effectiveDark();"
);
js = js.replace(
  "if (dark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');",
  "root.setAttribute('data-theme', dark ? 'light' : 'dark');"
);
fs.writeFileSync(path.join(outPublic, "scripts/tidy.js"), js);

const assets = [
  "hero-mascot.png",
  "reader-mascot.png",
  "roadmap-mascot.png",
  "cta-mascot.png",
  "products-illustration.png",
  "penguins-bill-mass.svg",
  "penguins.csv",
];
for (const name of assets) {
  fs.copyFileSync(path.join(src, name), path.join(outPublic, "assets", name));
}

console.log("Ported tidy.css, tidy.js, and assets into web/");
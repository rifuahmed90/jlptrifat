/* Step 48 migration: 4-color Japanese palette + iOS spacing/font system.
   One script, one command. Touches CSS tokens + declarations, index.html,
   manifest.json, js/app.js UI_PALETTE and DESIGN.md. Data/FSRS untouched. */
const fs = require("fs");

const ROOT = `/* =========================================================
   KanjiTomo — 4-color Japanese palette + iOS design system (step 48)
   墨 sumi · 藍 ai · indigo · 朱 shu · washi text
   ========================================================= */

:root {
  /* Core 4 colors + washi text */
  --bg: #0E1116;             /* 墨 sumi */
  --surface: #1B2436;        /* 藍 ai */
  --primary: #6E8BFF;        /* indigo */
  --accent: #E4572E;         /* 朱 shu — small accents only */
  --text: #F2EFE9;           /* washi */

  /* Lighter shades of ai */
  --surface-2: #24304A;
  --surface-3: #2E3C5C;
  --bg-deep: var(--bg);
  --bg-soft: var(--surface-2);
  --bg-glass: rgba(var(--surface-rgb), 0.8);
  --navy: var(--bg);
  --navy-rgb: 14, 17, 22;

  /* Washi text at lower opacity */
  --text-1: var(--text);
  --text-2: rgba(var(--text-rgb), 0.78);
  --muted: rgba(var(--text-rgb), 0.62);
  --white: var(--text);
  --black: var(--bg);

  /* Indigo tonal roles */
  --primary-strong: var(--primary);
  --on-primary: var(--bg);
  --primary-container: rgba(var(--primary-rgb), 0.16);
  --on-primary-container: var(--text);
  --action: var(--primary);

  /* shu is reserved for streak, badge, wrong answer — never whole cards */
  --accent-container: rgba(var(--accent-rgb), 0.14);
  --success: var(--primary);
  --success-container: rgba(var(--primary-rgb), 0.14);
  --danger: var(--accent);
  --danger-container: rgba(var(--accent-rgb), 0.14);
  --info: var(--primary);

  /* iOS hairline border: 1px, washi at 8% opacity */
  --border: rgba(var(--text-rgb), 0.08);
  --border-strong: rgba(var(--text-rgb), 0.16);
  --hairline: 1px;

  /* Legacy aliases mapped onto the 4-color palette */
  --lav: var(--on-primary-container);
  --lav-container: var(--primary-container);
  --amber: var(--accent);
  --amber-container: var(--accent-container);
  --coral: var(--level-n2);
  --gold: var(--level-n3);
  --teal: var(--primary);
  --mint: var(--primary);
  --violet: var(--primary);

  /* JLPT level ramp: five shades/opacities of indigo, no separate hues */
  --level-n5-rgb: 154, 176, 255;
  --level-n4-rgb: 132, 157, 255;
  --level-n3-rgb: 110, 139, 255;
  --level-n2-rgb: 92, 118, 235;
  --level-n1-rgb: 74, 98, 210;
  --level-n5: rgb(var(--level-n5-rgb));
  --level-n4: rgb(var(--level-n4-rgb));
  --level-n3: rgb(var(--level-n3-rgb));
  --level-n2: rgb(var(--level-n2-rgb));
  --level-n1: rgb(var(--level-n1-rgb));

  /* RGB channels for alpha variants */
  --bg-rgb: 14, 17, 22;
  --bg-deep-rgb: 14, 17, 22;
  --surface-rgb: 27, 36, 54;
  --surface-2-rgb: 36, 48, 74;
  --text-rgb: 242, 239, 233;
  --muted-rgb: 242, 239, 233;
  --primary-rgb: 110, 139, 255;
  --primary-strong-rgb: 110, 139, 255;
  --accent-rgb: 228, 87, 46;
  --success-rgb: 110, 139, 255;
  --danger-rgb: 228, 87, 46;
  --white-rgb: 242, 239, 233;
  --black-rgb: 14, 17, 22;

  /* Third-party Google brand button + handwriting paper canvas only */
  --google-ink: #1F1F1F;
  --google-surface: #FFFFFF;
  --google-hover: #F1F3F4;
  --paper-ink: #111111;

  /* iOS radii & motion */
  --radius-button: 14px;
  --radius-md: 20px;
  --radius-card: 20px;
  --radius-lg: 20px;
  --radius-xl: 20px;
  --radius-sm: 12px;
  --radius-chip: 999px;
  --shadow-primary: 0 8px 24px rgba(var(--primary-rgb), 0.24), inset 0 1px 0 rgba(var(--text-rgb), 0.10);
  --press-scale: 0.97;
  --press-duration: 120ms;
  --shadow: 0 14px 34px rgba(var(--black-rgb), 0.38);

  /* iOS spacing scale: 4, 8, 12, 16, 20, 24, 32, 40 */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-7: 32px;
  --space-8: 40px;
  --page-edge: var(--space-5);
  --card-pad: var(--space-4);
  --section-gap: var(--space-7);

  /* Font: 5 sizes, 2 weights; large kanji glyphs are the only exception */
  --font-title: 28px;
  --font-heading: 20px;
  --font-body: 16px;
  --font-small: 14px;
  --font-label: 12px;
  --fw-regular: 400;
  --fw-bold: 700;
  --font-kanji-lg: 56px;
  --font-kanji-md: 36px;
  --font-kanji-reader: 24px;
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --font-jp: "Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", "Noto Sans Bengali", sans-serif;
  --font-bn: "Noto Sans Bengali", "Hind Siliguri", "Nirmala UI", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}`;

const SCALE = [4, 8, 12, 16, 20, 24, 32, 40];
function nearestSpace(px) {
  let best = SCALE[0];
  let dist = Math.abs(px - best);
  for (const v of SCALE) {
    const d = Math.abs(px - v);
    if (d < dist || (d === dist && v > best)) { best = v; dist = d; }
  }
  return best;
}
function spaceToken(pxStr) {
  const neg = pxStr.startsWith("-");
  const n = Math.abs(parseFloat(pxStr));
  if (n === 0) return "0";
  const v = nearestSpace(n);
  const idx = SCALE.indexOf(v) + 1;
  const tok = `var(--space-${idx})`;
  return neg ? `calc(${tok} * -1)` : tok;
}
function fontToken(px) {
  const map = [
    [12, "var(--font-label)"],
    [14, "var(--font-small)"],
    [16, "var(--font-body)"],
    [20, "var(--font-heading)"],
    [28, "var(--font-title)"],
  ];
  let best = map[0];
  let dist = Math.abs(px - best[0]);
  for (const item of map) {
    const d = Math.abs(px - item[0]);
    if (d < dist || (d === dist && item[0] > best[0])) { best = item; dist = d; }
  }
  return best[1];
}

function normalizeSpacing(text) {
  const prop = "(?:padding|margin|gap|row-gap|column-gap|grid-gap)(?:-(?:top|right|bottom|left|inline|inline-start|inline-end|block|block-start|block-end))?";
  const re = new RegExp(`([;{"'])([ \\t\\r\\n]*)(${prop})([ \\t]*:[ \\t]*)([^;}"']+)`, "g");
  return text.replace(re, (m, lead, indent, name, colon, val) => {
    const tokenRe = /calc\((?:[^()]|\([^()]*\))*\)|var\([^)]*\)|-?[0-9.]+px|auto|inherit|initial|[^\s]+/g;
    const parts = val.match(tokenRe);
    if (!parts) return m;
    let changed = false;
    const out = parts.map((t) => {
      if (/^-?[0-9.]+px$/.test(t)) { changed = true; return spaceToken(t); }
      if (t.startsWith("calc(")) {
        const nv = t.replace(/(-?[0-9.]+)px/g, (_, num) => { changed = true; return spaceToken(num); });
        return nv;
      }
      return t;
    });
    return changed ? `${lead}${indent}${name}${colon}${out.join(" ")}` : m;
  });
}

function normalizeFontSizes(text, { keepLarge = true } = {}) {
  // Inline CSS in JS template strings may contain font-size among other declarations
  return text.replace(/font-size:[ ]*([0-9.]+)px/g, (m, num) => {
    const n = parseFloat(num);
    if (n > 32 && keepLarge) return m; // large kanji glyph exception
    return `font-size: ${fontToken(n)}`;
  });
}

function normalizeFontWeights(text) {
  return text.replace(/font-weight:[ ]*(400|500|600|700|800)([ ]*!important)?/g, (m, w, imp) => {
    const tok = Number(w) <= 500 ? "var(--fw-regular)" : "var(--fw-bold)";
    return `font-weight: ${tok}${imp || ""}`;
  });
}

let stats = { spacing: 0, fontSizes: 0, fontWeights: 0 };

const EOL = {};
function read(f) {
  const raw = fs.readFileSync(f, "utf8");
  EOL[f] = raw.includes("\r\n") ? "\r\n" : "\n";
  return raw.replace(/\r\n/g, "\n");
}
function write(f, s) {
  fs.writeFileSync(f, EOL[f] === "\r\n" ? s.replace(/\n/g, "\r\n") : s);
}

// 1. styles.css — replace :root, normalize everything else
let styles = read("css/styles.css");
const rootStart = styles.indexOf(":root {");
const rootEnd = styles.indexOf("\n}", rootStart) + 2;
if (rootStart < 0 || rootEnd < 2) throw new Error(":root not found");
styles = ROOT + styles.slice(rootEnd);
const beforeS = styles;
styles = normalizeSpacing(styles);
styles = normalizeFontSizes(styles);
styles = normalizeFontWeights(styles);
styles = styles.replace("font-weight: var(--fw-regular) 700;", "font-weight: 400 700;");
stats.spacing += (styles.match(/var\(--space-\d\)/g) || []).length - (beforeS.match(/var\(--space-\d\)/g) || []).length;
stats.fontSizes += (beforeS.match(/font-size: [0-9.]+px/g) || []).length;
stats.fontWeights += (beforeS.match(/font-weight: [0-9]+/g) || []).length;

// Core page/section spacing and iOS touchups
styles = styles.replace(/(\.view\s*\{[^}]*padding:\s*)var\(--space-1\) var\(--space-\d\) var\(--space-\d\)/, "$1var(--space-1) var(--page-edge) var(--section-gap)");
styles = styles.replace(/(\.section\s*\{\s*margin-top:\s*)var\(--space-\d\)/, "$1var(--section-gap)");
styles = styles.replace(
  "background: rgba(var(--bg-deep-rgb), 0.9);\n  backdrop-filter: blur(22px) saturate(150%);\n  -webkit-backdrop-filter: blur(22px) saturate(150%);",
  "background: rgba(var(--surface-rgb), 0.8);\n  backdrop-filter: blur(20px) saturate(150%);\n  -webkit-backdrop-filter: blur(20px) saturate(150%);"
);
// Accent must never tint a whole card — use hairline/surface instead
styles = styles.replace(
  ".kanji-visual-formula-card {\n  margin-bottom: var(--space-4);\n  border: 1px solid rgba(var(--accent-rgb), 0.25);\n  background: linear-gradient(180deg, rgba(var(--accent-rgb), 0.05) 0%, rgba(var(--bg-rgb), 0.95) 100%);\n}",
  ".kanji-visual-formula-card {\n  margin-bottom: var(--space-4);\n  border: 1px solid var(--border);\n  background: var(--surface);\n}"
);
styles = styles.replace(
  ".personal-note-panel {\n  border-color: rgba(var(--accent-rgb), 0.25);\n  background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.05) 0%, rgba(var(--white-rgb), 0.02) 100%);\n}",
  ".personal-note-panel {\n  border-color: var(--border);\n  background: var(--surface);\n}"
);
write("css/styles.css", styles);

// 2. responsive.css
let resp = read("css/responsive.css");
const beforeR = resp;
resp = normalizeSpacing(resp);
resp = normalizeFontSizes(resp);
resp = normalizeFontWeights(resp);
stats.spacing += (resp.match(/var\(--space-\d\)/g) || []).length - (beforeR.match(/var\(--space-\d\)/g) || []).length;
stats.fontSizes += (beforeR.match(/font-size: [0-9.]+px/g) || []).length;
stats.fontWeights += (beforeR.match(/font-weight: [0-9]+/g) || []).length;
// Non-kanji large headings → 28px title token
resp = resp.replace(/(\.view-head h2|\.home-head h2)\s*\{[^}]*font-size:\s*[0-9.]+px/g, (m) => m.replace(/font-size:\s*[0-9.]+px/, "font-size: var(--font-title)"));
// Desktop sidebar/sheet header frosted glass
resp = resp.replace("background: var(--bg-deep);\n    border-right: 1px solid var(--border);", "background: rgba(var(--surface-rgb), 0.8);\n    backdrop-filter: blur(20px) saturate(150%);\n    -webkit-backdrop-filter: blur(20px) saturate(150%);\n    border-right: 1px solid var(--border);");
resp = resp.replace("background: rgba(var(--bg-deep-rgb), 0.82);", "background: rgba(var(--surface-rgb), 0.8);");
write("css/responsive.css", resp);

// 3. Inline font-size / font-weight in views.js and app.js
for (const f of ["js/views.js", "js/app.js"]) {
  let s = read(f);
  const before = s;
  s = normalizeSpacing(s);
  s = normalizeFontSizes(s);
  s = normalizeFontWeights(s);
  s = s.replace('font-size:24px;line-height:2.2', 'font-size:var(--font-title);line-height:2.2');
  stats.fontSizes += (before.match(/font-size: [0-9.]+px/g) || []).length;
  stats.fontWeights += (before.match(/font-weight: [0-9]+/g) || []).length;
  write(f, s);
}

// 4. index.html theme-color + manifest.json
let html = read("index.html");
html = html.replace(/(<meta name="theme-color" content=")#[0-9A-Fa-f]{6}(")/, "$1#0E1116$2");
write("index.html", html);
let manifest = read("manifest.json");
manifest = manifest.replace(/("(?:background_color|theme_color)":\s*)"#[0-9A-Fa-f]{6}"/g, '$1"#0E1116"');
write("manifest.json", manifest);

// 5. js/app.js UI_PALETTE (Canvas/SVG mirror)
let app = read("js/app.js");
const oldPaletteStart = app.indexOf("const UI_PALETTE = Object.freeze({");
const oldPaletteEnd = app.indexOf("});", oldPaletteStart) + 3;
if (oldPaletteStart < 0 || oldPaletteEnd < 3) throw new Error("UI_PALETTE not found");
const newPalette = `const UI_PALETTE = Object.freeze({
  bg: "#0E1116", surface: "#1B2436", surface2: "#24304A",
  text: "#F2EFE9", muted: "rgba(242, 239, 233, 0.62)",
  primary: "#6E8BFF", primaryStrong: "#6E8BFF",
  accent: "#E4572E", success: "#6E8BFF", danger: "#E4572E",
  levelN5: "#9AB0FF", levelN4: "#849DFF", levelN3: "#6E8BFF", levelN2: "#5C76EB", levelN1: "#4A62D2",
  navy: "#0E1116",
  successGlow: "rgba(110, 139, 255, 0.1)",  // reduced alpha
  paperInk: "#111111", paperMid: "#222222", paperLine: "#333333", paperSub: "#444444",
  paperLight: "#555555", paperFaint: "#666666", paperGray: "#c4c8ce", paperBorder: "#e0e4e8",
  white: "#ffffff", black: "#000000",
});`;
app = app.slice(0, oldPaletteStart) + newPalette + app.slice(oldPaletteEnd);
write("js/app.js", app);

console.log("Step 48 migration applied:", stats);

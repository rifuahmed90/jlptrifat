/* ধাপ-৫: sound family (PHONETIC_SERIES)-এর ভুল দাবি ঠিক করা
   এক কমান্ডে apply: node scripts/apply-step5-sound-families.js
   - kanji ডেটা থেকে প্রতি পরিবারের match/fail হিসাব করে tipBn নরম করে
   - 音 পরিবার বাদ (৫টির মধ্যে মাত্র ২টি মেলে — ধ্বনি-পরিবার হিসেবে দাবি ভুল)
   - 叛 ডেটায় নেই, তাই 反 পরিবারের chars থেকে বাদ
   - js/views.js-এর শুধু PHONETIC_SERIES ব্লক বদলায়; বাকি কোড অক্ষত */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const viewsPath = path.join(ROOT, "js", "views.js");
const views = fs.readFileSync(viewsPath, "utf8");

const blockRe = /const PHONETIC_SERIES = \[[\s\S]*?\n\];/;
const m = views.match(blockRe);
if (!m) throw new Error("PHONETIC_SERIES ব্লক পাওয়া যায়নি");
const series = eval(m[0].replace("const PHONETIC_SERIES =", "").replace(/;$/, ""));
if (!Array.isArray(series) || series.length !== 43) throw new Error(`পরিবার সংখ্যা 43 নয়: ${series.length}`);

/* kanji ডেটা (on_reading string থেকে) */
const byChar = new Map();
for (const lvl of ["n5", "n4", "n3", "n2", "n1"]) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, "data", `kanji_${lvl}.json`), "utf8"));
  for (const k of d.kanji || []) byChar.set(k.character, k);
}

/* 音 পরিবার বাদ; 叛 ডেটায় নেই তাই বাদ */
const DROP_FAMILIES = new Set(["音"]);
const MISSING_CHARS = new Set(["叛"]);

const out = [];
const stats = [];
for (const f of series) {
  if (DROP_FAMILIES.has(f.component)) continue;
  const chars = f.chars.filter((c) => !MISSING_CHARS.has(c));
  for (const c of chars) if (!byChar.has(c)) throw new Error(`kanji ডেটায় নেই: ${c} (${f.component})`);
  const claimed = String(f.reading).split("・").map((s) => s.trim()).filter(Boolean);
  const matched = [];
  const exceptions = [];
  for (const ch of chars) {
    const ons = String(byChar.get(ch).on_reading || "").split(/,\s*/).map((s) => s.trim()).filter(Boolean);
    if (ons.some((o) => claimed.includes(o))) matched.push(ch);
    else exceptions.push({ char: ch, on: ons.join("・") });
  }
  const total = chars.length;
  const romaji = f.romaji || "";
  let tipBn;
  if (!exceptions.length) {
    tipBn = `এই পরিবারের সব কাঞ্জিতেই (${matched.length}/${total}) On'yomi ${f.reading}${romaji ? ` (${romaji})` : ""} মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।`;
  } else {
    const exText = exceptions.map((x) => `${x.char} (${x.on})`).join(", ");
    tipBn = `বেশিরভাগ ক্ষেত্রে (${matched.length}/${total}) On'yomi ${f.reading}${romaji ? ` (${romaji})` : ""} মেলে; ব্যতিক্রম: ${exText}।`;
  }
  for (const bad of ["সবসময়", "নিশ্চিতভাবে", "চোখ বন্ধ করে"]) {
    if (tipBn.includes(bad)) throw new Error(`নরম করা হয়নি (${bad}): ${f.component}`);
  }
  out.push({ ...f, chars, tipBn });
  stats.push({ component: f.component, reading: f.reading, total, matched: matched.length, failed: exceptions.length, exceptions: exceptions.map((x) => `${x.char}(${x.on})`) });
}

if (out.length !== 42) throw new Error(`নতুন পরিবার সংখ্যা 42 নয়: ${out.length}`);
const lines = out.map((e) => {
  return `  { component: ${JSON.stringify(e.component)}, reading: ${JSON.stringify(e.reading)}, romaji: ${JSON.stringify(e.romaji)}, meaning_bn: ${JSON.stringify(e.meaning_bn)}, chars: [${e.chars.map((c) => JSON.stringify(c)).join(", ")}], tipBn: ${JSON.stringify(e.tipBn)} },`;
});
const newBlock = `const PHONETIC_SERIES = [\n${lines.join("\n")}\n];`;
fs.writeFileSync(viewsPath, views.replace(blockRe, newBlock), "utf8");

const totalChars = stats.reduce((s, x) => s + x.total, 0);
const totalMatch = stats.reduce((s, x) => s + x.matched, 0);
const totalFail = stats.reduce((s, x) => s + x.failed, 0);
console.log(JSON.stringify({
  families: out.length,
  totalChars,
  totalMatch,
  totalFail,
  familiesWithExceptions: stats.filter((x) => x.failed > 0).length,
  dropped: { family: "音", reason: "৫টির মধ্যে মাত্র ২টি মেলে (意/億/憶 মেলে না)" },
  removedMissing: "叛 (反 পরিবার, ডেটায় নেই)",
  stats,
}, null, 2));

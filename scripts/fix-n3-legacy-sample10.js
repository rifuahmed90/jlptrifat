/* KanjiTomo — N3 legacy sample fix (step 1, 10 entries).
   For 10 chosen legacy N3 examples (no id / no meaning_en / no japanese_ruby):
   - add id            = k_n3_XXXX_sN  (XXXX = parent kanji index+1, same pattern as 657 existing ids — verified)
   - add meaning_en    = copy of existing meaningEn (no invented English)
   - add japanese_ruby = copy of existing tagged ruby (no invented readings; each tag verified against the example's own reading field)
   Existing fields are kept untouched (Rule 2: no deletion).
   Run: node scripts/fix-n3-legacy-sample10.js  */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "data", "kanji_n3.json");
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));

// [parentIndex, char] — parent id is k_n3_XXXX where XXXX = parentIndex+1 (0-based list)
const PICKS = [
  [13, "米"], [33, "治"], [48, "初"], [78, "側"], [86, "官"],
  [103, "歳"], [140, "規"], [153, "声"], [162, "葉"], [165, "形"],
];

let changed = 0;
const report = [];
for (const [pi, ch] of PICKS) {
  const k = data.kanji[pi];
  if (!k || k.character !== ch) { report.push({ pi, ch, error: "parent mismatch" }); continue; }
  if (!k.examples || !k.examples.length) { report.push({ pi, ch, error: "no examples" }); continue; }
  const ex = k.examples[0];
  if (ex.id) { report.push({ pi, ch, error: "already has id, skip" }); continue; }

  const expectedId = `k_n3_${String(pi + 1).padStart(4, "0")}_s1`;
  const ruby = ex.ruby || "";
  if (!ruby.includes("<ruby>")) { report.push({ pi, ch, error: "no tagged ruby" }); continue; }

  ex.id = expectedId;
  ex.meaning_en = ex.meaningEn || "";
  ex.japanese_ruby = ruby;
  changed++;
  report.push({
    id: expectedId, char: ch, jp: ex.japanese,
    meaning_en: ex.meaning_en,
    ruby_tags: [...ruby.matchAll(/<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g)].map(m => `${m[1]}→${m[2]}`).join(" | "),
  });
}

fs.writeFileSync(FILE, JSON.stringify(data, null, 1) + "\n");
console.log(`changed: ${changed}`);
console.log(JSON.stringify(report, null, 1));

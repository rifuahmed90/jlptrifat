/* KanjiTomo — N3 legacy fix step 2 (remaining 48 entries).
   Same method as step 1 (scripts/fix-n3-legacy-sample10.js):
   - id            = k_n3_XXXX_sN (parent index+1 + example position; pattern verified against 657 existing ids)
   - meaning_en    = copy of existing meaningEn (no invented English)
   - japanese_ruby = copy of existing tagged ruby (no invented readings)
   - situation_bn  = copy of existing situationBn (bundle mapping reads snake_case; old field kept)
   Every ruby tag is verified against the example's own reading field before writing;
   any example that fails verification is skipped and reported.
   Existing fields are never deleted (Rule 2).
   Run: node scripts/fix-n3-legacy-rest48.js  */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "data", "kanji_n3.json");
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));

const legacy = [];
for (let i = 0; i < data.kanji.length; i++) {
  const k = data.kanji[i];
  for (let j = 0; j < (k.examples || []).length; j++) {
    const ex = k.examples[j];
    if (!ex.id && ex.japanese_ruby === undefined && (ex.ruby || "").includes("<ruby>")) {
      legacy.push({ pi: i, ei: j, ex, char: k.character });
    }
  }
}

/* Verification: every <ruby>base<rt>reading</rt></ruby> tag must satisfy
   1) base appears in the japanese sentence, and
   2) reading appears inside the example's own reading field
      (substring match — handles okurigana like お茶→ちゃ inside token おちゃ,
       and いけません-style continuations, since the reading stream is a superset). */
function verifyReading(ex) {
  const tags = [...(ex.ruby || "").matchAll(/<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g)].map(m => [m[1], m[2]]);
  const toks = (ex.reading || "").split(/\s+/).filter(Boolean);
  const joined = toks.join("");
  const missingBase = tags.filter(([b]) => !ex.japanese.includes(b)).map(([b]) => b);
  const badRead = tags.filter(([, rt]) => {
    const kana = rt.replace(/[^ぁ-んァ-ンー]/g, "");
    return !kana || !joined.includes(kana);
  }).map(([b, rt]) => `${b}→${rt}`);
  return { missingBase, badRead };
}

let fixed = 0;
const skipped = [];
const samples = [];
for (const { pi, ei, ex, char } of legacy) {
  const { missingBase, badRead } = verifyReading(ex);
  if (missingBase.length || badRead.length) {
    skipped.push({ parent: data.kanji[pi].id, char, jp: ex.japanese, missingBase, badRead, reason: "ruby unverifiable against reading field" });
    continue;
  }
  const expectedId = `k_n3_${String(pi + 1).padStart(4, "0")}_s${ei + 1}`;
  ex.id = expectedId;
  ex.meaning_en = ex.meaningEn || "";
  ex.japanese_ruby = ex.ruby || "";
  if (ex.situationBn && !ex.situation_bn) ex.situation_bn = ex.situationBn;
  fixed++;
  if (samples.length < 5) {
    samples.push({
      id: expectedId, char, jp: ex.japanese,
      meaning_en: ex.meaning_en,
      ruby: [...(ex.japanese_ruby).matchAll(/<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g)].map(m => `${m[1]}→${m[2]}`).join(" | "),
      situation_bn: ex.situation_bn || "",
    });
  }
}

fs.writeFileSync(FILE, JSON.stringify(data, null, 1) + "\n");
console.log(`fixed: ${fixed}, skipped: ${skipped.length}`);
if (skipped.length) console.log("SKIPPED:\n" + JSON.stringify(skipped, null, 1));
console.log("SAMPLES:\n" + JSON.stringify(samples, null, 1));

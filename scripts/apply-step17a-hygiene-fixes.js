/* Step 17(a): Data hygiene fixes
   1. Fix k_n1_0208 (徹) meaning_bn "贯" -> Bengali meaning from its own meaning_en/story_bn.
   2. Replace 15 Chinese simplified characters with Japanese forms in components.component & story_bn.
   3. Merge 4 duplicate (word+reading) pairs (女子, 少女, 夜中, 工場) following Step 11 rules.
   Preserves 2-space JSON indent and trailing newline style of each file.
*/
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const LEVEL_FILES = ["kanji_n5.json", "kanji_n4.json", "kanji_n3.json", "kanji_n2.json", "kanji_n1.json"];

const CN_TO_JP = {
  "讠": "言",
  "开": "開",
  "关": "関",
  "门": "門",
  "长": "長",
  "贝": "貝",
  "齿": "歯",
  "页": "頁",
  "齐": "斉",
  "龟": "亀",
  "杀": "殺",
  "离": "離",
  "显": "顕",
  "维": "維",
  "厉": "厲",
};

const CN_RE = new RegExp("[" + Object.keys(CN_TO_JP).join("") + "]", "g");

function replaceCnChars(str, counts) {
  return str.replace(CN_RE, (ch) => {
    counts[ch] = (counts[ch] || 0) + 1;
    return CN_TO_JP[ch];
  });
}

function joinUnique(values, sep = "; ") {
  const out = [];
  const seen = new Set();
  for (const val of values) {
    if (!val || typeof val !== "string") continue;
    for (const part of val.split(";")) {
      const clean = part.trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(clean);
    }
  }
  return out.join(sep);
}

// Load all 5 files preserving trailing newline info
const fileData = {};
const hasTrailingNewline = {};
for (const f of LEVEL_FILES) {
  const raw = fs.readFileSync(path.join(DATA_DIR, f), "utf8");
  hasTrailingNewline[f] = raw.endsWith("\n");
  fileData[f] = JSON.parse(raw);
}

// Track changes
let k208Fixed = false;
let k208Before = null;
let k208After = null;
const cnCompCounts = {};
const cnStoryCounts = {};
let compFieldsChanged = 0;
let storyFieldsChanged = 0;
const touchedFiles = new Set();

// --- (1) Fix k_n1_0208 (徹) meaning_bn & meaning_display ---
for (const k of fileData["kanji_n1.json"].kanji || []) {
  if (k.id === "k_n1_0208") {
    if (k.character !== "徹") throw new Error(`Expected k_n1_0208 to be 徹, got ${k.character}`);
    k208Before = { meaning_bn: k.meaning_bn, meaning_display: k.meaning_display };
    const newBn = "ভেদ করা, স্পষ্ট, সম্পূর্ণভাবে করা, রাত জাগা";
    k.meaning_bn = newBn;
    k.meaning_display = `${newBn} (${k.meaning_en})`;
    k208After = { meaning_bn: k.meaning_bn, meaning_display: k.meaning_display };
    k208Fixed = true;
    touchedFiles.add("kanji_n1.json");
  }
}
if (!k208Fixed) throw new Error("k_n1_0208 not found");

// --- (2) Replace Chinese simplified chars in components.component & story_bn ---
for (const f of LEVEL_FILES) {
  for (const k of fileData[f].kanji || []) {
    if (typeof k.story_bn === "string" && CN_RE.test(k.story_bn)) {
      CN_RE.lastIndex = 0;
      k.story_bn = replaceCnChars(k.story_bn, cnStoryCounts);
      storyFieldsChanged++;
      touchedFiles.add(f);
    }
    CN_RE.lastIndex = 0;
    if (Array.isArray(k.components)) {
      for (const c of k.components) {
        if (c && typeof c.component === "string" && CN_RE.test(c.component)) {
          CN_RE.lastIndex = 0;
          c.component = replaceCnChars(c.component, cnCompCounts);
          compFieldsChanged++;
          touchedFiles.add(f);
        }
        CN_RE.lastIndex = 0;
      }
    }
  }
}

// --- (3) Merge 4 duplicate (word+reading) pairs ---
const MERGE_SPECS = [
  { word: "女子", reading: "じょし", keepId: "w_n5_0063", keepFile: "kanji_n5.json", dropId: "w_n3_0774", dropFile: "kanji_n3.json" },
  { word: "少女", reading: "しょうじょ", keepId: "w_n4_0044", keepFile: "kanji_n4.json", dropId: "w_n3_0745", dropFile: "kanji_n3.json" },
  { word: "夜中", reading: "よなか", keepId: "w_n4_0182", keepFile: "kanji_n4.json", dropId: "w_n3_1605", dropFile: "kanji_n3.json" },
  { word: "工場", reading: "こうじょう", keepId: "w_n4_0006", keepFile: "kanji_n4.json", dropId: "w_n4_0270", dropFile: "kanji_n4.json" },
];

const mergeResults = [];
let totalLinksRemapped = 0;

for (const spec of MERGE_SPECS) {
  const keepVocab = fileData[spec.keepFile].vocabulary;
  const dropVocab = fileData[spec.dropFile].vocabulary;
  const keep = keepVocab.find((w) => w.id === spec.keepId);
  const dropIdx = dropVocab.findIndex((w) => w.id === spec.dropId);
  if (!keep) throw new Error(`Keeper ${spec.keepId} not found in ${spec.keepFile}`);
  if (dropIdx === -1) throw new Error(`Drop ${spec.dropId} not found in ${spec.dropFile}`);
  const drop = dropVocab[dropIdx];
  if (keep.word !== spec.word || keep.reading !== spec.reading) throw new Error(`Keeper mismatch for ${spec.keepId}`);
  if (drop.word !== spec.word || drop.reading !== spec.reading) throw new Error(`Drop mismatch for ${spec.dropId}`);

  const beforeKeep = {
    meaning_bn: keep.meaning_bn,
    meaning_en: keep.meaning_en,
    type: keep.type,
    part_of_speech: keep.part_of_speech,
    topics: [...(keep.topics || [])],
  };

  keep.meaning_bn = joinUnique([keep.meaning_bn, drop.meaning_bn]);
  keep.meaning_en = joinUnique([keep.meaning_en, drop.meaning_en]);
  keep.type = joinUnique([keep.type, drop.type]);
  keep.part_of_speech = joinUnique([keep.part_of_speech, drop.part_of_speech]);
  const topicSet = new Set([...(keep.topics || []), ...(drop.topics || [])]);
  keep.topics = Array.from(topicSet);
  if (!keep.word_ruby && drop.word_ruby) keep.word_ruby = drop.word_ruby;

  // Remap all kanji links across all 5 files from dropId -> keepId
  let remappedForPair = 0;
  for (const f of LEVEL_FILES) {
    for (const k of fileData[f].kanji || []) {
      if (!Array.isArray(k.vocabulary)) continue;
      let hasKeep = false;
      const newVocab = [];
      for (const v of k.vocabulary) {
        const vid = typeof v === "string" ? v : v.id;
        if (vid === spec.keepId) {
          hasKeep = true;
          newVocab.push(v);
        } else if (vid === spec.dropId) {
          remappedForPair++;
          totalLinksRemapped++;
          if (hasKeep) {
            // Merge situation_tags / situation_bn if object
            const existing = newVocab.find((x) => (typeof x === "string" ? x : x.id) === spec.keepId);
            if (existing && typeof existing === "object" && typeof v === "object") {
              const tags = new Set([...(existing.situation_tags || []), ...(v.situation_tags || [])]);
              if (tags.size) existing.situation_tags = Array.from(tags);
              if (v.situation_bn) {
                existing.situation_bn = joinUnique([existing.situation_bn, v.situation_bn]);
              }
            }
          } else {
            hasKeep = true;
            if (typeof v === "string") newVocab.push(spec.keepId);
            else newVocab.push({ ...v, id: spec.keepId });
          }
          touchedFiles.add(f);
        } else {
          newVocab.push(v);
        }
      }
      k.vocabulary = newVocab;
    }
  }

  // Remove dropped entry
  dropVocab.splice(dropIdx, 1);
  touchedFiles.add(spec.keepFile);
  touchedFiles.add(spec.dropFile);

  mergeResults.push({
    ...spec,
    remappedLinks: remappedForPair,
    before: beforeKeep,
    after: {
      meaning_bn: keep.meaning_bn,
      meaning_en: keep.meaning_en,
      type: keep.type,
      part_of_speech: keep.part_of_speech,
      topics: keep.topics,
    },
  });
}

// Write back touched files with exact 2-space indent & original trailing newline
for (const f of LEVEL_FILES) {
  if (!touchedFiles.has(f)) continue;
  const out = JSON.stringify(fileData[f], null, 2) + (hasTrailingNewline[f] ? "\n" : "");
  fs.writeFileSync(path.join(DATA_DIR, f), out, "utf8");
}

console.log("=== STEP 17(a) APPLIED ===");
console.log("Touched files:", Array.from(touchedFiles));
console.log("1. k_n1_0208 (徹):", { before: k208Before, after: k208After });
console.log("2. Simplified chars replaced:", {
  compFieldsChanged,
  storyFieldsChanged,
  totalCompChars: Object.values(cnCompCounts).reduce((a, b) => a + b, 0),
  totalStoryChars: Object.values(cnStoryCounts).reduce((a, b) => a + b, 0),
  cnCompCounts,
  cnStoryCounts,
});
console.log("3. Merged pairs (totalLinksRemapped=" + totalLinksRemapped + "):");
for (const m of mergeResults) {
  console.log(`  - ${m.word} (${m.reading}): kept ${m.keepId} (${m.keepFile}), dropped ${m.dropId} (${m.dropFile}), remapped=${m.remappedLinks}`);
  console.log(`    meaning_bn: "${m.before.meaning_bn}" -> "${m.after.meaning_bn}"`);
  console.log(`    meaning_en: "${m.before.meaning_en}" -> "${m.after.meaning_en}"`);
  console.log(`    type: "${m.before.type}" -> "${m.after.type}" | pos: "${m.before.part_of_speech}" -> "${m.after.part_of_speech}"`);
}

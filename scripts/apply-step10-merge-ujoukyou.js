/* Step 10 (B): merge the duplicate 上京 vocabulary entry w_n3_0739 into w_n4_0179.
   Run once: node scripts/apply-step10-merge-ujoukyou.js
   Only the two 上京 entries are touched; every distinct meaning/field value is preserved. */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const KEEP_FILE = "data/kanji_n4.json";
const DROP_FILE = "data/kanji_n3.json";
const KEEP_ID = "w_n4_0179";
const DROP_ID = "w_n3_0739";

function load(name) {
  const raw = fs.readFileSync(path.join(ROOT, name), "utf8");
  const obj = JSON.parse(raw);
  if (JSON.stringify(obj, null, 2) !== raw) {
    throw new Error(`${name} is not exact 2-space JSON — aborting to preserve formatting`);
  }
  return { obj, raw };
}

const keep = load(KEEP_FILE);
const drop = load(DROP_FILE);

const keepIdx = keep.obj.vocabulary.findIndex((v) => v.id === KEEP_ID);
const dropIdx = drop.obj.vocabulary.findIndex((v) => v.id === DROP_ID);
if (keepIdx < 0 || dropIdx < 0) throw new Error("Expected 上京 entries not found");
const target = keep.obj.vocabulary[keepIdx];
const donor = drop.obj.vocabulary[dropIdx];
if (target.word !== "上京" || donor.word !== "上京") throw new Error("Entry word mismatch");

/* Remove donor from source arrays first so links are checked against the deck without it. */
const sharedKeys = ["word", "reading", "romaji", "word_ruby", "tts", "jlpt"];
for (const key of sharedKeys) {
  if (String(target[key] ?? "") !== String(donor[key] ?? "")) {
    throw new Error(`Shared field "${key}" differs — refusing to merge`);
  }
}
for (const name of [KEEP_FILE, DROP_FILE]) {
  const obj = name === KEEP_FILE ? keep.obj : drop.obj;
  for (const lvl of obj.kanji || []) {
    for (const link of lvl.vocabulary || []) {
      if (link.id === DROP_ID) {
        throw new Error(`${DROP_ID} is linked from kanji ${lvl.id} in ${name} — cannot remove`);
      }
    }
  }
}

function mergeValue(oldVal, newVal) {
  if (newVal === undefined || newVal === null || newVal === "") return oldVal;
  if (oldVal === undefined || oldVal === null || oldVal === "") return newVal;
  if (Array.isArray(oldVal) || Array.isArray(newVal)) {
    return [...new Set([...(Array.isArray(oldVal) ? oldVal : [oldVal]), ...(Array.isArray(newVal) ? newVal : [newVal])])];
  }
  const a = String(oldVal), b = String(newVal);
  if (a === b) return oldVal;
  const parts = a.split("; ").filter(Boolean);
  if (!parts.includes(b)) parts.push(b);
  return parts.join("; ");
}

const changed = {};
for (const [key, val] of Object.entries(donor)) {
  if (key === "id" || sharedKeys.includes(key)) continue;
  const merged = mergeValue(target[key], val);
  if (JSON.stringify(merged) !== JSON.stringify(target[key])) {
    changed[key] = { before: target[key], after: merged };
    target[key] = merged;
  }
}

drop.obj.vocabulary.splice(dropIdx, 1);

fs.writeFileSync(path.join(ROOT, KEEP_FILE), JSON.stringify(keep.obj, null, 2));
fs.writeFileSync(path.join(ROOT, DROP_FILE), JSON.stringify(drop.obj, null, 2));

console.log(`Merged ${DROP_ID} -> ${KEEP_ID} (上京)`);
console.log("Changed fields:", JSON.stringify(changed, null, 2));
console.log(`${DROP_FILE} vocabulary: ${drop.obj.vocabulary.length + 1} -> ${drop.obj.vocabulary.length}`);

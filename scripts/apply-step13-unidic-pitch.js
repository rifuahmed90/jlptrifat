/* Step 13 (one-shot data application):
   Copy the exact UniDic 2.1.2 aType lookup into reference/unidic-pitch.json.
   Source: UniDic 2.1.2 via unidic-lite (BSD 3-Clause, The UniDic Consortium).
   Extraction (read-only, dictionary lookup only — no prediction):
     pip install fugashi unidic-lite
     tagger = fugashi.Tagger("-d " + unidic_lite.DICDIR)
     for each VOCAB item: parse with MeCab; accept only when the parse is a
     single node whose orth == word and kana/pron/lForm == reading (normalized),
     then take that node's aType numbers verbatim.
   Run: node scripts/apply-step13-unidic-pitch.js <extracted-json-path>
   Then: node scripts/build-data.js (merges into compiled VOCAB by id). */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const src = process.argv[2];
if (!src) throw new Error("Usage: node scripts/apply-step13-unidic-pitch.js <extracted-json-path>");
const raw = JSON.parse(fs.readFileSync(src, "utf8"));

const noop = () => {};
const ctx = {
  console, setTimeout: noop, clearTimeout: noop, setInterval: () => 123, clearInterval: noop,
  window: { scrollTo: noop, print: noop, focus: noop, addEventListener: noop },
  document: {
    getElementById: () => ({ dataset: {}, classList: { toggle: noop, remove: noop, add: noop }, style: {}, innerHTML: "", addEventListener: noop, setAttribute: noop, removeAttribute: noop, querySelector: () => null, querySelectorAll: () => [] }),
    querySelectorAll: () => [], querySelector: () => null, addEventListener: noop,
    body: { classList: { toggle: noop, remove: noop, add: noop } },
  },
  localStorage: { getItem: () => null, setItem: noop },
  navigator: {}, location: { protocol: "http:" }, speakJapanese: noop,
};
vm.createContext(ctx); ctx.globalThis = ctx;
for (const f of ["js/data-core.js", "js/kanji-extra-loader.js", "js/data-vocab.js"]) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx);
}
vm.runInContext("VocabDataLoader.mergeChunk(VOCAB_CHUNK)", ctx);
const vocabIds = new Set(vm.runInContext("Object.keys(VOCAB)", ctx));

const out = {};
for (const [id, rec] of Object.entries(raw)) {
  if (!vocabIds.has(id)) throw new Error(`Unknown VOCAB id in UniDic lookup: ${id}`);
  if (!Array.isArray(rec.accents) || !rec.accents.length) throw new Error(`Empty accents for ${id}`);
  // Preserve UniDic aType order: the first listed accent is the primary one.
  const accents = [...new Set(rec.accents.map(Number))];
  if (accents.some((n) => !Number.isInteger(n) || n < 0 || n > 30)) {
    throw new Error(`Invalid aType value for ${id}: ${rec.accents}`);
  }
  out[id] = accents;
}
const dest = path.join(ROOT, "reference", "unidic-pitch.json");
fs.writeFileSync(dest, JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote reference/unidic-pitch.json: ${Object.keys(out).length} entries (VOCAB total: ${vocabIds.size})`);

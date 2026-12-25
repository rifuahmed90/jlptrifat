/* Step 11: merge the 282 same-reading duplicate vocabulary groups; keep 116 homographs intact.
   Run once: node scripts/apply-step11-merge-duplicates.js
   All kanji vocabulary links from dropped ids are remapped to the keeper id,
   with situation tags/notes unioned; nothing is guessed and no formatting is changed. */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const LEVELS = ["kanji_n5.json", "kanji_n4.json", "kanji_n3.json", "kanji_n2.json", "kanji_n1.json"];
const RANK = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 };
const levelRank = (lv) => (lv in RANK ? RANK[lv] : 9);
const normText = (s) => String(s || "").trim().replace(/\s+/g, " ");
const normRomaji = (s) => String(s || "").replace(/['\-]/g, "").trim().toLowerCase();

function load(name) {
  const raw = fs.readFileSync(path.join(ROOT, "data", name), "utf8");
  const obj = JSON.parse(raw);
  const canonical = JSON.stringify(obj, null, 2);
  if (canonical !== raw && canonical + "\n" !== raw) {
    throw new Error(`${name} is not exact 2-space JSON — aborting to preserve formatting`);
  }
  return { obj, raw, trailingNewline: raw.length > canonical.length };
}

const files = LEVELS.map((name) => load(name));
const effective = new Map(); // id -> { entry, fileIdx, vocabIdx } (last occurrence wins, as in build-data.js)
const originalLinks = []; // { fileIdx, kanjiIdx, linkIdx, id, tags, note }
let sourceVocabCount = 0;
files.forEach(({ obj }, fileIdx) => {
  (obj.vocabulary || []).forEach((v, vocabIdx) => {
    sourceVocabCount++;
    effective.set(v.id, { entry: v, fileIdx, vocabIdx });
  });
  (obj.kanji || []).forEach((k, kanjiIdx) => {
    (k.vocabulary || []).forEach((l, linkIdx) => {
      originalLinks.push({
        fileIdx, kanjiIdx, linkIdx,
        kanjiId: k.id,
        id: l.id,
        tags: Array.isArray(l.situation_tags) ? l.situation_tags.slice() : [],
        note: l.situation_bn || "",
      });
    });
  });
});

const linkCountById = new Map();
for (const l of originalLinks) linkCountById.set(l.id, (linkCountById.get(l.id) || 0) + 1);

const byWord = new Map();
for (const [id, rec] of effective) {
  if (!byWord.has(rec.entry.word)) byWord.set(rec.entry.word, []);
  byWord.get(rec.entry.word).push(rec.entry);
}
const duplicateGroups = [...byWord.entries()].filter(([, a]) => a.length > 1);

function unionStr(values) {
  const out = [];
  for (const raw of values) {
    const s = normText(raw);
    if (s && !out.includes(s)) out.push(s);
  }
  return out.join("; ");
}
function unionArr(values) {
  const out = [];
  for (const arr of values) {
    for (const v of (Array.isArray(arr) ? arr : [])) {
      if (!out.includes(v)) out.push(v);
    }
  }
  return out;
}

const mergeable = [];
const homograph = [];
for (const [word, entries] of duplicateGroups) {
  const readings = [...new Set(entries.map((v) => normText(v.reading)).filter(Boolean))];
  const romajis = [...new Set(entries.map((v) => normRomaji(v.romaji)).filter(Boolean))];
  if (readings.length > 1 || romajis.length > 1) {
    homograph.push({ word, entries });
    continue;
  }
  const bn = [...new Set(entries.map((v) => normText(v.meaning_bn)))];
  const en = [...new Set(entries.map((v) => normText(v.meaning_en)))];
  mergeable.push({ word, entries, isExact: bn.length === 1 && en.length === 1 });
}

/* Keeper: most kanji links, then easiest JLPT, then richest Bengali meaning, then lowest id. */
const donorToKeeper = new Map();
const mergedEntries = new Map(); // keeperId -> merged source entry
const originalGroupInfo = [];
for (const g of mergeable) {
  const ranked = g.entries.slice().sort((a, b) => {
    const la = linkCountById.get(a.id) || 0, lb = linkCountById.get(b.id) || 0;
    return lb - la
      || levelRank(a.jlpt) - levelRank(b.jlpt)
      || normText(b.meaning_bn).length - normText(a.meaning_bn).length
      || a.id.localeCompare(b.id);
  });
  const keeper = ranked[0];
  const donors = ranked.slice(1);
  if (!(linkCountById.get(keeper.id) > 0)) {
    throw new Error(`No kanji-linked keeper for "${g.word}"`);
  }
  const jlpts = g.entries.map((v) => v.jlpt).filter(Boolean);
  const jlpt = jlpts.length ? jlpts.slice().sort((a, b) => levelRank(a) - levelRank(b))[0] : null;
  const combined = {
    ...keeper,
    meaning_bn: unionStr(g.entries.map((v) => v.meaning_bn)),
    meaning_en: unionStr(g.entries.map((v) => v.meaning_en)),
    type: unionStr(g.entries.map((v) => v.type)),
    part_of_speech: unionStr(g.entries.map((v) => v.part_of_speech)),
    topics: unionArr(g.entries.map((v) => v.topics)),
    jlpt,
  };
  // Romaji: prefer the non-apostrophe spelling when variants differ only by apostrophe.
  const romajis = g.entries.map((v) => normText(v.romaji)).filter(Boolean);
  if (romajis.length) {
    combined.romaji = romajis.find((r) => !r.includes("'")) || romajis[0];
  }
  // Shared fields must agree (empty on one side is filled from the other; never invented).
  for (const key of ["word", "reading", "tts"]) {
    const vals = [...new Set(g.entries.map((v) => normText(v[key])).filter(Boolean))];
    if (vals.length > 1) throw new Error(`Conflicting "${key}" in mergeable group "${g.word}"`);
    if (vals.length === 1 && !normText(combined[key])) combined[key] = vals[0];
  }
  // Ruby markup varies (55 groups: plain word vs <ruby>); keep a real original ruby, prefer keeper's.
  const rubies = [...new Set(g.entries.map((v) => normText(v.word_ruby)).filter(Boolean))];
  if (rubies.length) {
    combined.word_ruby = rubies.includes(normText(keeper.word_ruby))
      ? normText(keeper.word_ruby)
      : rubies.slice().sort((a, b) => b.length - a.length)[0];
  }
  mergedEntries.set(keeper.id, combined);
  for (const d of donors) donorToKeeper.set(d.id, keeper.id);
  originalGroupInfo.push({ word: g.word, keeper, entries: g.entries, isExact: g.isExact, jlpt });
}

/* Apply merged keeper values to the effective source entry and remove donor entries. */
let sourceRemoved = 0;
for (const { obj } of files) {
  const kept = [];
  for (const v of obj.vocabulary || []) {
    if (donorToKeeper.has(v.id)) { sourceRemoved++; continue; }
    if (mergedEntries.has(v.id)) {
      const merged = mergedEntries.get(v.id);
      const rec = effective.get(v.id);
      if (rec.entry === v) Object.assign(v, merged); // update only the effective copy
    }
    kept.push(v);
  }
  obj.vocabulary = kept;
}

/* Remap all kanji links from donor ids to keeper ids, merging situation tags/notes. */
let linksRemapped = 0, linksDeduped = 0;
for (const { obj } of files) {
  for (const k of obj.kanji || []) {
    const seenLink = new Map();
    const next = [];
    for (const l of k.vocabulary || []) {
      if (donorToKeeper.has(l.id)) {
        l.id = donorToKeeper.get(l.id);
        linksRemapped++;
      }
      const tags = Array.isArray(l.situation_tags) ? l.situation_tags : [];
      const note = l.situation_bn || "";
      if (seenLink.has(l.id)) {
        const prev = seenLink.get(l.id);
        prev.situation_tags = unionArr([prev.situation_tags, tags]);
        prev.situation_bn = unionStr([prev.situation_bn, note]);
        linksDeduped++;
      } else {
        const copy = { ...l, situation_tags: unionArr([tags]), situation_bn: note };
        seenLink.set(l.id, copy);
        next.push(copy);
      }
    }
    k.vocabulary = next;
  }
}

/* Verify final dataset BEFORE writing: zero broken links, zero info loss, homographs intact. */
const finalVocab = new Map();
for (const { obj } of files) for (const v of obj.vocabulary || []) finalVocab.set(v.id, v);
const finalLinks = [];
for (const { obj } of files) {
  for (const k of obj.kanji || []) {
    for (const l of k.vocabulary || []) finalLinks.push({ kanjiId: k.id, id: l.id, tags: l.situation_tags || [], note: l.situation_bn || "" });
  }
}
const brokenLinks = finalLinks.filter((l) => !finalVocab.has(l.id));
if (brokenLinks.length) throw new Error(`Broken kanji links: ${brokenLinks.length}`);

const finalByWord = new Map();
for (const v of finalVocab.values()) {
  if (!finalByWord.has(v.word)) finalByWord.set(v.word, []);
  finalByWord.get(v.word).push(v);
}
const remainingDupGroups = [...finalByWord.entries()].filter(([, a]) => a.length > 1);
if (remainingDupGroups.length !== homograph.length) {
  throw new Error(`Expected ${homograph.length} homograph groups, got ${remainingDupGroups.length}`);
}
for (const g of homograph) {
  if ((finalByWord.get(g.word) || []).length !== g.entries.length) {
    throw new Error(`Homograph changed: ${g.word}`);
  }
}

/* Detail checks: every distinct meaning/info value from the original group survives. */
for (const info of originalGroupInfo) {
  const m = finalVocab.get(info.keeper.id);
  if (!m) throw new Error(`Keeper missing: ${info.keeper.id}`);
  const all = (key) => [...new Set(info.entries.map((e) => normText(e[key])).filter(Boolean))];
  for (const key of ["meaning_bn", "meaning_en", "type", "part_of_speech", "reading", "tts"]) {
    for (const val of all(key)) {
      if (!normText(m[key]).includes(val)) throw new Error(`Lost "${key}" value "${val}" for ${info.word}`);
    }
  }
  const origRubies = all("word_ruby");
  if (origRubies.length && !origRubies.includes(normText(m.word_ruby))) {
    throw new Error(`Invented or lost ruby for ${info.word}`);
  }
  for (const val of unionArr(info.entries.map((e) => e.topics))) {
    if (!(m.topics || []).includes(val)) throw new Error(`Lost topic "${val}" for ${info.word}`);
  }
  if (info.jlpt === null && m.jlpt !== null) throw new Error(`Guessed jlpt for ${info.word}`);
  if (info.jlpt !== null && m.jlpt !== info.jlpt) throw new Error(`Wrong jlpt for ${info.word}`);
}
/* Situation tags/notes from every original link must survive on its kanji's remapped link. */
const origSituations = new Map(); // kanjiId -> Map(vocabId -> {tags, notes})
for (const l of originalLinks) {
  if (!origSituations.has(l.kanjiId)) origSituations.set(l.kanjiId, new Map());
  const km = origSituations.get(l.kanjiId);
  const rec = km.get(l.id) || { tags: [], notes: [] };
  rec.tags = unionArr([rec.tags, l.tags]);
  if (l.note) rec.notes = unionArr([rec.notes, [l.note]]);
  km.set(l.id, rec);
}
for (const [kanjiId, km] of origSituations) {
  const finalForKanji = finalLinks.filter((l) => l.kanjiId === kanjiId);
  for (const [origId, rec] of km) {
    const targetId = donorToKeeper.get(origId) || origId;
    const dest = finalForKanji.find((l) => l.id === targetId);
    if (!dest) throw new Error(`Lost link ${kanjiId} -> ${targetId}`);
    for (const tag of rec.tags) if (!dest.tags.includes(tag)) throw new Error(`Lost tag "${tag}" on ${kanjiId} -> ${targetId}`);
    for (const note of rec.notes) if (!dest.note.includes(note)) throw new Error(`Lost note "${note}" on ${kanjiId} -> ${targetId}`);
  }
}

files.forEach(({ obj, trailingNewline }, idx) => {
  fs.writeFileSync(path.join(ROOT, "data", LEVELS[idx]), JSON.stringify(obj, null, 2) + (trailingNewline ? "\n" : ""));
});

console.log("Mergeable groups:", mergeable.length, "| Exact-meaning:", mergeable.filter((g) => g.isExact).length,
  "| Different-meaning:", mergeable.filter((g) => !g.isExact).length);
console.log("Homograph groups kept intact:", homograph.length);
console.log("Source vocabulary entries:", sourceVocabCount, "->", files.reduce((s, f) => s + f.obj.vocabulary.length, 0),
  `(removed ${sourceRemoved}; effective ${8324} -> ${finalVocab.size})`);
console.log("Unique words:", finalByWord.size, "| Duplicate groups:", remainingDupGroups.length);
console.log("Kanji links:", originalLinks.length, "->", finalLinks.length,
  `| remapped ${linksRemapped}, deduped ${linksDeduped}, linked unique ids ${new Set(finalLinks.map((l) => l.id)).size}`);
console.log("Broken kanji links:", brokenLinks.length, "| All VOCAB ids referenced:", [...new Set(finalLinks.map((l) => l.id))].every((id) => finalVocab.has(id)));
console.log("Meaning/info/situation preservation: PASS");

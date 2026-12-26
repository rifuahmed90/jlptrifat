/* Build the app dataset from the JLPT JSON files in /data.
   Run: node scripts/build-data.js */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const read = (name) => JSON.parse(fs.readFileSync(path.join(ROOT, "data", name), "utf8"));

const n5 = read("kanji_n5.json");
const n4 = read("kanji_n4.json");
const n3 = fs.existsSync(path.join(ROOT, "data", "kanji_n3.json")) ? read("kanji_n3.json") : null;
const n2 = fs.existsSync(path.join(ROOT, "data", "kanji_n2.json")) ? read("kanji_n2.json") : null;
const n1 = fs.existsSync(path.join(ROOT, "data", "kanji_n1.json")) ? read("kanji_n1.json") : null;
const legacyN3 = n3 ? [] : read("legacy_n3.json");
const radicalsRaw = read("radicals.json");
const grammarRaw = fs.existsSync(path.join(ROOT, "data", "grammar.json")) ? read("grammar.json") : [];

const allLevels = [n5, n4, n3, n2, n1].filter(Boolean);

const splitReadings = (value) => String(value || "")
  .split(/[,、]\s*/)
  .map((part) => part.trim())
  .filter(Boolean);

/* One shared vocabulary registry: N5 through N1. */
const vocab = new Map();
/* Duplicate vocab guard: id ও natural key (word+reading) দুটোতেই ডুপ্লিকেট নিষিদ্ধ */
const allVocabList = allLevels.flatMap((lvl) => lvl.vocabulary || []);
{
  const seenIds = new Set();
  const seenWordReading = new Map();
  for (const item of allVocabList) {
    if (seenIds.has(item.id)) throw new Error(`Duplicate vocab id: ${item.id}`);
    seenIds.add(item.id);
    const key = `${item.word}|${item.reading || ""}`;
    if (seenWordReading.has(key)) throw new Error(`Duplicate vocab (word+reading): ${key} (${seenWordReading.get(key)} / ${item.id})`);
    seenWordReading.set(key, item.id);
  }
}
for (const item of allVocabList) {
  vocab.set(item.id, {
    id: item.id,
    word: item.word,
    reading: item.reading || "",
    romaji: item.romaji || "",
    meaning: item.meaning_en || item.meaning_bn || "",
    meaning_bn: item.meaning_bn || "",
    meaningEn: item.meaning_en || "",
    type: item.word_type || item.type || "",
    pos: item.part_of_speech || "",
    topics: item.topics || [],
    jlpt: item.jlpt || null,
    ruby: item.word_ruby || "",
    tts: item.tts || item.reading || item.word,
    ...(item.kanji_form ? { kanjiForm: item.kanji_form } : {}),
  });
}

/* Step 13: exact UniDic 2.1.2 (BSD 3-Clause) aType lookup, word+reading only.
   No prediction or guessing: entries absent from reference/unidic-pitch.json stay empty. */
const unidicPitch = JSON.parse(fs.readFileSync(path.join(ROOT, "reference", "unidic-pitch.json"), "utf8"));
for (const [id, accents] of Object.entries(unidicPitch)) {
  if (vocab.has(id)) vocab.get(id).pitchAccent = { accents, source: "unidic" };
}

/* Step 14 (ক): Life track domain tags derived from existing data only
   (reference/life-domains.json is produced by scripts/apply-step14-life-tags.js).
   No words, readings or meanings are invented. */
const lifeDomains = JSON.parse(fs.readFileSync(path.join(ROOT, "reference", "life-domains.json"), "utf8"));
for (const [id, domains] of Object.entries(lifeDomains.wordDomainMap)) {
  if (vocab.has(id)) vocab.get(id).lifeDomains = domains;
}

/* Step 15: 110 new Life words from JMdict (EDRDG, CC BY-SA 4.0), each with a
   Bangla meaning and an authored example sentence (ruby + Bangla translation).
   jlpt is null (never guessed); pitchAccent is attached only on exact UniDic match. */
const lifeWords = read("life-words.json");
if (lifeWords.wordCount !== 110) throw new Error(`Expected 110 Step-15 words, got ${lifeWords.wordCount}`);
const lifeSentences = lifeWords.words.map((w) => ({
  ...w.example,
  wordId: w.id,
  word: w.word,
  reading: "",
  meaningEn: "",
}));
for (const w of lifeWords.words) {
  if (vocab.has(w.id)) throw new Error(`Step-15 word id collides with existing VOCAB: ${w.id}`);
  vocab.set(w.id, {
    id: w.id,
    word: w.word,
    reading: w.reading,
    romaji: w.romaji,
    meaning: w.meaning_en,
    meaning_bn: w.meaning_bn,
    meaningEn: w.meaning_en,
    type: "",
    pos: w.pos || "",
    topics: [],
    jlpt: null,
    ruby: w.ruby,
    tts: w.tts,
    lifeDomains: w.lifeDomains,
    source: "JMdict (EDRDG, CC BY-SA 4.0)",
    ...(w.pitchAccent ? { pitchAccent: w.pitchAccent } : {}),
  });
}

/* Step 12: data-derived primary reading.
   Count which reading of a kanji actually occurs in its linked vocabulary words;
   examples are a fallback only when vocabulary alone gives no reading at least
   twice. At least 2 distinct supporting items are required, otherwise null
   (never guess a reading). Ties break by the order in the source reading lists. */
const READING_HIRA = (s) => String(s || "")
  .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
const READING_NORM = (s) => READING_HIRA(s).replace(/[.\-\s]/g, "");
const IS_KANJI_CHAR = (ch) => /[\u3400-\u9fff]/.test(ch);
const IS_KANA_CHAR = (ch) => /[\u3040-\u30ff]/.test(ch);

function readingCandidates(entry) {
  const on = splitReadings(entry.on_reading);
  const onTts = Array.isArray(entry.on_tts) ? entry.on_tts : [];
  const onRomaji = splitReadings(entry.on_romaji);
  const kun = splitReadings(entry.kun_reading);
  const kunTts = Array.isArray(entry.kun_tts) ? entry.kun_tts : [];
  const kunRomaji = splitReadings(entry.kun_romaji);
  const byKana = new Map();

  const add = (kana, display, romaji, type) => {
    if (!kana || byKana.has(kana)) return;
    byKana.set(kana, { kana, display, romaji: romaji || "", type, order: byKana.size });
  };
  on.forEach((r, i) => {
    const kana = READING_NORM(onTts[i] || r);
    if (kana) add(kana, r, onRomaji[i] || "", "on");
  });
  kun.forEach((r, i) => {
    const full = READING_NORM(kunTts[i] || r);
    const cut = r.search(/[.\-]/);
    const kana = cut >= 0 ? READING_NORM(r.slice(0, cut)) : full;
    if (kana) add(kana, r, (kunRomaji[i] || "").split(".")[0], "kun");
  });
  return byKana;
}

function alignWordReading(word, reading, known) {
  const w = [...String(word || "")];
  const r = [...READING_NORM(reading)];
  const n = w.length, m = r.length, INF = 1e9;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(INF));
  const back = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
  dp[0][0] = 0;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (dp[i][j] === INF || i === n) continue;
      const ch = w[i];
      if (IS_KANJI_CHAR(ch)) {
        for (let len = 1; j + len <= m && len <= 10; len++) {
          const seg = r.slice(j, j + len).join("");
          const cost = known.has(seg) ? 0 : 2;
          if (dp[i][j] + cost < dp[i + 1][j + len]) {
            dp[i + 1][j + len] = dp[i][j] + cost;
            back[i + 1][j + len] = { i, j, seg };
          }
        }
      } else if (IS_KANA_CHAR(ch)) {
        if (j < m && READING_NORM(ch) === r[j] && dp[i][j] < dp[i + 1][j + 1]) {
          dp[i + 1][j + 1] = dp[i][j];
          back[i + 1][j + 1] = { i, j, seg: r[j] };
        }
      } else {
        if (dp[i][j] < dp[i + 1][j]) {
          dp[i + 1][j] = dp[i][j];
          back[i + 1][j] = { i, j, seg: "" };
        }
        if (j < m && dp[i][j] + 2 < dp[i + 1][j + 1]) {
          dp[i + 1][j + 1] = dp[i][j] + 2;
          back[i + 1][j + 1] = { i, j, seg: r[j] };
        }
      }
    }
  }
  let bestJ = -1, best = INF;
  for (let j = 0; j <= m; j++) {
    if (dp[n][j] < best) { best = dp[n][j]; bestJ = j; }
  }
  if (bestJ < 0) return null;
  const segs = [];
  let ci = n, cj = bestJ;
  while (ci > 0 || cj > 0) {
    const step = back[ci][cj];
    if (!step) return null;
    segs.push(step);
    ci = step.i; cj = step.j;
  }
  return segs.reverse();
}

function tallyReadingEvidence(entry, items, byKana, known) {
  const counts = new Map();
  const char = entry.character;
  for (const [word, reading] of items) {
    const w = [...String(word || "")];
    const segs = alignWordReading(word, reading, known);
    if (!segs) continue;
    const hits = new Set();
    for (const s of segs) {
      if (s.i != null && w[s.i] === char && byKana.has(s.seg)) hits.add(s.seg);
    }
    for (const kana of hits) counts.set(kana, (counts.get(kana) || 0) + 1);
  }
  return counts;
}

function rankReadingCounts(counts, byKana) {
  return [...counts.entries()].sort((a, b) =>
    b[1] - a[1] || byKana.get(a[0]).order - byKana.get(b[0]).order);
}

function derivePrimaryReading(entry, vocabMap) {
  const byKana = readingCandidates(entry);
  if (!byKana.size) return null;
  const known = new Set(byKana.keys());
  const vocabItems = (entry.vocabulary || [])
    .map((link) => vocabMap.get(link.id))
    .filter((v) => v && v.word && v.reading)
    .map((v) => [v.word, v.reading]);
  const exampleItems = (entry.examples || [])
    .filter((ex) => ex && ex.japanese && ex.reading)
    .map((ex) => [ex.japanese, ex.reading]);

  const vocabCounts = tallyReadingEvidence(entry, vocabItems, byKana, known);
  const vocabRanked = rankReadingCounts(vocabCounts, byKana);
  if (vocabRanked.length && vocabRanked[0][1] >= 2) {
    const pick = byKana.get(vocabRanked[0][0]);
    return {
      display: pick.display,
      kana: pick.kana,
      romaji: pick.romaji,
      type: pick.type,
      evidence: vocabRanked[0][1],
      source: "vocab",
    };
  }
  const combined = new Map(vocabCounts);
  const exampleCounts = tallyReadingEvidence(entry, exampleItems, byKana, known);
  for (const [kana, count] of exampleCounts) combined.set(kana, (combined.get(kana) || 0) + count);
  const combinedRanked = rankReadingCounts(combined, byKana);
  if (combinedRanked.length && combinedRanked[0][1] >= 2) {
    const pick = byKana.get(combinedRanked[0][0]);
    return {
      display: pick.display,
      kana: pick.kana,
      romaji: pick.romaji,
      type: pick.type,
      evidence: combinedRanked[0][1],
      source: "vocab+examples",
    };
  }
  return null;
}

function convert(entry) {
  const vocabIds = (entry.vocabulary || []).map((link) => link.id);
  const first = vocab.get(vocabIds[0]);

  return {
    id: entry.id,
    primaryReading: derivePrimaryReading(entry, vocab),
    char: entry.character,
    meaning: entry.meaning_en || entry.meaning_bn || "",
    meaning_bn: entry.meaning_bn || "",
    meaningEn: entry.meaning_en || "",
    level: entry.jlpt_level,
    listSource: entry.list_source || "core",
    strokes: entry.strokes,
    categories: entry.categories || [],
    on: splitReadings(entry.on_reading),
    kun: splitReadings(entry.kun_reading),
    onRomaji: entry.on_romaji || "",
    kunRomaji: entry.kun_romaji || "",
    readingType: entry.reading_type || "",
    radical: entry.radicals || entry.radical_info?.radical_character || "",
    radicalInfo: entry.radical_info ? {
      character: entry.radical_info.radical_character || "",
      nameBn: entry.radical_info.radical_name_bn || "",
      nameEn: entry.radical_info.radical_name_en || "",
      number: entry.radical_info.radical_number || null,
      explanationBn: entry.radical_info.explanation_bn || "",
    } : null,
    components: (entry.components || []).map((part) => ({
      char: part.component,
      meaning_bn: part.meaning_bn || "",
      roleBn: part.role_bn || "",
    })),
    storyBn: entry.story_bn || "",
    storyNoteBn: entry.story_note_bn || "",
    usageBn: entry.usage_note_bn || "",
    onTts: entry.on_tts || [],
    kunTts: entry.kun_tts || [],
    vocabIds,
    example: first ? {
      word: first.word,
      reading: first.reading,
      meaning: first.meaning,
      meaning_bn: first.meaning_bn,
    } : { word: entry.character, reading: entry.kun_reading || entry.on_reading || "", meaning: entry.meaning_en || "" },
    examples: (entry.examples || []).map((ex, idx) => ({
      japanese: ex.japanese || "",
      reading: ex.reading || "",
      romaji: ex.romaji || "",
      meaning_bn: ex.meaning_bn || "",
      meaningEn: ex.meaning_en || "",
      ruby: ex.japanese_ruby || "",
      tts: ex.tts || ex.reading || ex.japanese || "",
      situationBn: ex.situation_bn || "",
      ...(lifeDomains.exampleDomainMap[`${entry.id}::${idx}`]
        ? { lifeDomains: lifeDomains.exampleDomainMap[`${entry.id}::${idx}`] }
        : {}),
    })),
    strokeOrder: entry.stroke_order?.paths?.length ? {
      types: entry.stroke_order.types || [],
      paths: entry.stroke_order.paths,
    } : null,
  };
}

const allRichKanji = allLevels.flatMap((lvl) => lvl.kanji || []);
const rich = allRichKanji.map(convert);
const legacy = legacyN3.map((entry, index) => ({
  ...entry,
  id: entry.id || `k_legacy_n3_${String(index + 1).padStart(4, "0")}`,
  meaning_bn: entry.meaning_bn || "",
  meaningEn: entry.meaningEn || entry.meaning || "",
  vocabIds: [],
  examples: [],
  components: [],
  storyBn: "",
  usageBn: "",
  strokeOrder: null,
}));

const kanji = [...rich, ...legacy];
const vocabObject = Object.fromEntries([...vocab.entries()].sort(([a], [b]) => a.localeCompare(b)));

/* Vocabulary use-cases come from the kanji links (situation tags + notes). */
const vocabSituations = new Map();
for (const entry of allRichKanji) {
  for (const link of entry.vocabulary || []) {
    const rec = vocabSituations.get(link.id) || { tags: new Set(), notes: new Set() };
    for (const tag of link.situation_tags || []) rec.tags.add(tag);
    if (link.situation_bn) rec.notes.add(link.situation_bn);
    vocabSituations.set(link.id, rec);
  }
}
for (const [id, item] of vocab) {
  const rec = vocabSituations.get(id);
  item.situations = rec ? [...rec.tags] : [];
  item.situationBn = rec ? [...rec.notes][0] || "" : "";
}

const taxonomy = {
  kanjiCategories: Object.assign({}, ...allLevels.map((lvl) => lvl.taxonomy?.kanji_categories || {})),
  wordTopics: n5.taxonomy?.word_topics || {},
  situations: n5.taxonomy?.situations || {},
  partsOfSpeech: n5.taxonomy?.part_of_speech || {},
  wordType: n5.taxonomy?.word_type || {},
  lifeTrackMeta: (() => {
    const allExamples = [...kanji.flatMap((k) => k.examples || []), ...lifeSentences];
    const taggedWords = [...vocab.values()].filter((w) => (w.lifeDomains || []).length);
    const taggedSentences = allExamples.filter((e) => (e.lifeDomains || []).length);
    return {
      uniqueWords: taggedWords.length,
      uniqueSentences: taggedSentences.length,
      totalWords: lifeDomains.domains.reduce((s, d) => s + taggedWords.filter((w) => (w.lifeDomains || []).includes(d.id)).length, 0),
      totalSentences: lifeDomains.domains.reduce((s, d) => s + taggedSentences.filter((e) => (e.lifeDomains || []).includes(d.id)).length, 0),
    };
  })(),
  lifeDomains: lifeDomains.domains.map((d) => {
    const wordsIn = [...vocab.values()].filter((w) => (w.lifeDomains || []).includes(d.id));
    const sentencesIn = [...kanji.flatMap((k) => k.examples || []), ...lifeSentences]
      .filter((e) => (e.lifeDomains || []).includes(d.id));
    const kanjiSet = new Set([...d.kanji, ...wordsIn.flatMap((w) => [...String(w.word)].filter((c) => /[\u3400-\u9fff]/.test(c)))]);
    return {
      id: d.id,
      bn: d.bn,
      hintBn: d.hintBn,
      wordCount: wordsIn.length,
      sentenceCount: sentencesIn.length,
      kanjiCount: kanjiSet.size,
      kanji: [...kanjiSet].sort(),
    };
  }),
};

/* RADICAL FAMILIES: the source radicals.json carries no `kanji` lists, so compute each
   radical's family from the kanji's own radical_info.radical_number. This yields
   "the JLPT kanji in this app that use this radical" — the correct framing for a JLPT
   deck. Keyed by radical number; values are [{char, level}]. */
const radicalFamilies = new Map();
for (const entry of allRichKanji) {
  const num = Number(entry.radical_info?.radical_number) || 0;
  if (!num) continue;
  const list = radicalFamilies.get(num) || [];
  list.push({ char: entry.character, level: entry.jlpt_level || "" });
  radicalFamilies.set(num, list);
}

/* SELF-GLYPH PASS: a few radicals (齊#210, 龍#212, 龜#213) have their own in-kanji glyph
   present in the deck (斉/竜/亀, N1) but that kanji is classified under a different
   radical number, so the number-based match above misses it. For any radical whose char or
   variant is itself a deck kanji, add that kanji to this radical's family (deduped by char).
   Mutates the shared arrays in place, so the radicals mapping below picks them up. */
const deckGlyphs = new Map();
for (const entry of allRichKanji) {
  if (!deckGlyphs.has(entry.character)) {
    deckGlyphs.set(entry.character, entry.jlpt_level || "");
  }
}
const srcRadicals = Array.isArray(radicalsRaw) ? radicalsRaw : radicalsRaw.radicals || [];
srcRadicals.forEach((row, index) => {
  const num = Array.isArray(row) ? index + 1 : row.number || index + 1;
  const char = Array.isArray(row) ? row[0] : row.char;
  const variant = Array.isArray(row) ? row[1] : row.variant;
  let list = radicalFamilies.get(num);
  if (!list) {
    list = [];
    radicalFamilies.set(num, list);
  }
  for (const g of [char, variant]) {
    if (g && deckGlyphs.has(g) && !list.some((k) => k.char === g)) {
      list.push({ char: g, level: deckGlyphs.get(g) });
    }
  }
});

/* COMPONENT GLYPH PASS: ৩টি র‍্যাডিক্যাল (#90 爿, #97 瓜, #193 鬲)-এর নিজস্ব গ্লাইফ
   ডেকের কাঞ্জির components-এ আছে, কিন্তু তাদের radical_info অন্য নম্বরে — সেই প্রমাণিত
   কাঞ্জিগুলো ওই র‍্যাডিক্যালের পরিবারে যোগ করা হয় (কোনো তথ্য উদ্ভাবন নয়)। */
for (const num of [90, 97, 193]) {
  const row = srcRadicals.find((r) => (r.number || 0) === num);
  if (!row) continue;
  const glyphs = [row.char, row.variant].filter(Boolean);
  const list = radicalFamilies.get(num) || [];
  for (const entry of allRichKanji) {
    const hasGlyph = (entry.components || []).some((c) => glyphs.includes(c.component));
    if (hasGlyph && !list.some((k) => k.char === entry.character)) {
      list.push({ char: entry.character, level: entry.jlpt_level || "" });
    }
  }
  radicalFamilies.set(num, list);
}

/* RADICALS: source is an array of objects {number, char, variant, strokes, reading, romaji, meaning_bn}.
   Tolerate legacy array-of-arrays rows [char, variant, strokes, reading, romaji, meaning_bn, [kanji refs]] too. */
const radicalsArr = Array.isArray(radicalsRaw) ? radicalsRaw : radicalsRaw.radicals || [];
const radicals = radicalsArr.map((row, index) => {
  if (Array.isArray(row)) {
    return {
      number: index + 1,
      char: row[0] || "",
      variant: row[1] || "",
      strokes: Number(row[2]) || 0,
      reading: row[3] || "",
      romaji: row[4] || "",
      meaning_bn: row[5] || "",
      meaning_en: row[7] || "",
      position: row[8] || "",
      kanji: (row[6] || []).map((item) => ({ char: item[0], level: item[1] || "" })),
    };
  }
  return {
    number: row.number || index + 1,
    char: row.char || "",
    variant: row.variant || "",
    strokes: Number(row.strokes) || 0,
    reading: row.reading || "",
    romaji: row.romaji || "",
    meaning_bn: row.meaning_bn || row.meaning_bn || "",
    meaning_en: row.meaning_en || "",
    position: row.position || "",
    kanji: Array.isArray(row.kanji) && row.kanji.length
      ? row.kanji.map((item) => ({
          char: typeof item === "string" ? item : item.char || item[0],
          level: typeof item === "object" ? item.level || "" : item[1] || "",
        }))
      : (radicalFamilies.get(row.number || index + 1) || []),
  };
});

const banner = `/* Generated by scripts/build-data.js — do not edit by hand.
   Source: data/kanji_n5.json, data/kanji_n4.json, data/kanji_n3.json, data/kanji_n2.json, data/kanji_n1.json */\n`;

/* Progressive split (step 9a + 9b):
   - data-core.js: first paint, kanji list index, taxonomy, radicals, metadata.
   - data-kanji-extra.js: heavy per-kanji details (examples, stroke paths, stories,
     components, radicalInfo), keyed by unique kanji id, loaded after first paint.
   - data-vocab.js / data-grammar.js: VOCAB and GRAMMAR, loaded on first use.
   Every key of every kanji must belong to exactly one of the two kanji lists. */
const CORE_KANJI_FIELDS = [
  "id", "char", "meaning", "meaning_bn", "meaningEn", "level", "listSource",
  "strokes", "categories", "on", "kun", "onRomaji", "kunRomaji", "readingType", "primaryReading",
  "radical", "onTts", "kunTts", "vocabIds", "example",
];
const EXTRA_KANJI_FIELDS = [
  "examples", "strokeOrder", "storyBn", "storyNoteBn", "usageBn",
  "components", "radicalInfo",
];
const knownFields = new Set([...CORE_KANJI_FIELDS, ...EXTRA_KANJI_FIELDS]);
for (const k of kanji) {
  for (const field of Object.keys(k)) {
    if (!knownFields.has(field)) {
      throw new Error(`Unknown kanji field "${field}" — add it to CORE_KANJI_FIELDS or EXTRA_KANJI_FIELDS`);
    }
  }
}
const ids = new Set(kanji.map((k) => k.id));
if (ids.size !== kanji.length) {
  throw new Error(`Duplicate kanji id: ${kanji.length} entries but ${ids.size} unique ids`);
}

const coreKanji = kanji.map((k) => {
  const out = {};
  for (const field of CORE_KANJI_FIELDS) {
    if (field in k) out[field] = k[field];
  }
  return out;
});
const extraKanji = {};
for (const k of kanji) {
  const detail = {};
  for (const field of EXTRA_KANJI_FIELDS) {
    if (field in k) detail[field] = k[field];
  }
  extraKanji[k.id] = detail;
}

const metaLevels = {};
for (const lvl of allLevels) {
  if (lvl.meta && lvl.meta.jlpt_level) {
    metaLevels[lvl.meta.jlpt_level.toLowerCase()] = lvl.meta;
  }
}

const coreBody = `${banner}
var DATA_META = globalThis.DATA_META = ${JSON.stringify({
  ...metaLevels,
  radicals: { count: radicals.length },
  words: vocab.size,
  generated: new Date().toISOString(),
}, null, 2)};

var TAXONOMY = globalThis.TAXONOMY = ${JSON.stringify(taxonomy, null, 2)};

var VOCAB = globalThis.VOCAB = {}; /* loaded on demand from js/data-vocab.js */

var RADICALS = globalThis.RADICALS = [
${radicals.map((item) => `  ${JSON.stringify(item)},`).join("\n")}
];

var GRAMMAR = globalThis.GRAMMAR = []; /* loaded on demand from js/data-grammar.js */

var KANJI = globalThis.KANJI = [
${coreKanji.map((item) => `  ${JSON.stringify(item)},`).join("\n")}
];
`;

const extraBody = `/* Generated by scripts/build-data.js — do not edit by hand.
   Heavy per-kanji details loaded after first paint; keyed by kanji id.
   Merged into KANJI by js/kanji-extra-loader.js. */
globalThis.KANJI_EXTRA = {
${Object.entries(extraKanji).map(([id, item]) => `  ${JSON.stringify(id)}: ${JSON.stringify(item)},`).join("\n")}
};
`;

/* Progressive split (step 9b): VOCAB and GRAMMAR leave data-core.js and become
   on-demand chunks, keeping their full original shape. */
const vocabBody = `/* Generated by scripts/build-data.js — do not edit by hand.
   Vocabulary loaded on demand; merged into VOCAB by js/data-chunks-loader.js. */
globalThis.VOCAB_CHUNK = {
${Object.entries(vocabObject).map(([id, item]) => `  ${JSON.stringify(id)}: ${JSON.stringify(item)},`).join("\n")}
};

/* Step 15: authored example sentences for the 110 JMdict Life words. */
globalThis.LIFE_SENTENCES = [
${lifeSentences.map((item) => `  ${JSON.stringify(item)},`).join("\n")}
];
`;

const grammarBody = `/* Generated by scripts/build-data.js — do not edit by hand.
   Grammar loaded on demand; assigned to GRAMMAR by js/data-chunks-loader.js. */
globalThis.GRAMMAR_CHUNK = [
${grammarRaw.map((item) => `  ${JSON.stringify(item)},`).join("\n")}
];
`;

const outputs = [
  ["data-core.js", coreBody],
  ["data-kanji-extra.js", extraBody],
  ["data-vocab.js", vocabBody],
  ["data-grammar.js", grammarBody],
];
for (const [name, body] of outputs) {
  const out = path.join(ROOT, "js", name);
  fs.writeFileSync(out, body);
  console.log(`Wrote js/${name} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
}
const summaryLevels = allLevels.map((lvl) => `${lvl.meta?.jlpt_level || "Level"} ${lvl.kanji?.length || 0}`).join(", ");
console.log(`Kanji: ${kanji.length} (${summaryLevels})`);
console.log(`Vocabulary: ${vocab.size}`);
console.log(`Grammar: ${grammarRaw.length}`);
console.log(`Radicals: ${radicals.length}`);
console.log(`Kanji examples: ${kanji.reduce((s, k) => s + (k.examples || []).length, 0)}`);
console.log(`Size (core + extra + vocab + grammar): ${(outputs.reduce((s, [n]) => s + fs.statSync(path.join(ROOT, "js", n)).size, 0) / 1024).toFixed(0)} KB`);

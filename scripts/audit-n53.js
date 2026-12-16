/* N5–N3 ডেটা অডিট — আমাদের ডেটাকে OpenJLPT (JMdict-ভেরিফাইড) রেফারেন্সের সাথে তুলনা করে */
const path = require("path");
const DATA = (p) => require(path.join(__dirname, "..", "data", p));
const REF = (p) => require(path.join(__dirname, "..", "reference", "openjlpt", p));

const LEVELS = ["n5", "n4", "n3"];
const report = { levels: {}, vocab: {}, readings: {}, furigana: {}, grammar: {}, examples: {} };

/* ---------- 1. Kanji level audit ---------- */
const refKanjiByLevel = {};
const refCharToLevel = {};
for (const lv of LEVELS) {
  const arr = REF(`kanji-${lv}.json`);
  refKanjiByLevel[lv] = arr;
  for (const k of arr) refCharToLevel[k.character] = lv.toUpperCase();
}

for (const lv of LEVELS) {
  const ours = DATA(`kanji_${lv}.json`);
  const ourKanji = ours.kanji || ours;
  const ourChars = new Set(ourKanji.map((k) => k.character));
  const refChars = new Set(refKanjiByLevel[lv].map((k) => k.character));
  const missing = [...refChars].filter((c) => !ourChars.has(c));
  const extra = [...ourChars].filter((c) => !refChars.has(c));
  // extra গুলো অন্য লেভেলে আছে কিনা
  const extraElsewhere = extra.map((c) => `${c}(${refCharToLevel[c] || "বাইরে"})`);

  /* রিডিং যাচাই */
  const refByChar = Object.fromEntries(refKanjiByLevel[lv].map((k) => [k.character, k]));
  let readingChecked = 0, readingMismatch = 0;
  const mismatchSamples = [];
  for (const k of ourKanji) {
    const ref = refByChar[k.character];
    if (!ref) continue;
    const ourOn = String(k.on_reading || "").split(/[,、]\s*/).map((s) => s.trim()).filter(Boolean);
    const ourKun = String(k.kun_reading || "").split(/[,、]\s*/).map((s) => s.trim()).filter(Boolean);
    const refOn = (ref.onyomi || []).map((s) => s.trim());
    const refKun = (ref.kunyomi || []).map((s) => s.trim());
    const norm = (arr) => new Set(arr.map((s) => s.replace(/[.\-]/g, "")));
    const on = norm(ourOn), kun = norm(ourKun), rOn = norm(refOn), rKun = norm(refKun);
    let bad = false;
    if (on.size && rOn.size && ![...on].some((s) => rOn.has(s))) bad = true;
    if (kun.size && rKun.size && ![...kun].some((s) => rKun.has(s))) bad = true;
    readingChecked++;
    if (bad) { readingMismatch++; if (mismatchSamples.length < 8) mismatchSamples.push(k.character + ` ours:${[...on].join("/") || "-"}|${[...kun].join("/") || "-"} ref:${[...rOn].join("/") || "-"}|${[...rKun].join("/") || "-"}`); }
  }
  report.levels[lv.toUpperCase()] = { ours: ourChars.size, ref: refChars.size, missing, extraElsewhere, readingChecked, readingMismatch, mismatchSamples };
}

/* ---------- 2. Vocab registry audit ---------- */
const refVocabByWordReading = new Set();
const refVocabByWord = {};
for (const lv of LEVELS) {
  const arr = REF(`vocab-${lv}.json`);
  for (const v of arr) {
    refVocabByWordReading.add(`${v.word}|${v.reading}`);
    (refVocabByWord[v.word] ||= []).push(v.reading);
  }
}
for (const lv of LEVELS) {
  const ours = DATA(`kanji_${lv}.json`);
  const vocab = ours.vocabulary || [];
  let match = 0, readingWrong = 0, notInRef = 0;
  const readingWrongSamples = [], notInRefSamples = [];
  for (const v of vocab) {
    if (refVocabByWordReading.has(`${v.word}|${v.reading}`)) { match++; continue; }
    const readings = refVocabByWord[v.word];
    if (readings && readings.length) {
      readingWrong++;
      if (readingWrongSamples.length < 6) readingWrongSamples.push(`${v.word} ours:${v.reading} ref:${readings.join("/")}`);
    } else {
      notInRef++;
      if (notInRefSamples.length < 6) notInRefSamples.push(`${v.word}(${v.reading})`);
    }
  }
  const withRuby = vocab.filter((v) => v.word_ruby && v.word_ruby.trim()).length;
  report.vocab[lv.toUpperCase()] = { total: vocab.length, match, readingWrong, notInRef, readingWrongSamples, notInRefSamples };
  report.furigana[lv.toUpperCase()] = { withRuby, total: vocab.length };
}

/* ---------- 3. উদাহরণ বাক্য + ফুরিগান কভারেজ ---------- */
for (const lv of LEVELS) {
  const ours = DATA(`kanji_${lv}.json`);
  const ourKanji = ours.kanji || ours;
  const totalEx = ourKanji.reduce((a, k) => a + (k.examples ? k.examples.length : 0), 0);
  const exWithReading = ourKanji.reduce((a, k) => a + (k.examples || []).filter((e) => e.reading && e.reading.trim()).length, 0);
  // OpenJLPT vocab-এ ফুরিগানসহ বাক্য কত (রেফারেন্সের পুল)
  const refV = REF(`vocab-${lv}.json`);
  const refEx = refV.reduce((a, v) => a + (v.examples ? v.examples.length : 0), 0);
  const refExFuri = refV.reduce((a, v) => a + (v.examples || []).filter((e) => e.furigana).length, 0);
  report.examples[lv.toUpperCase()] = { oursTotalEx: totalEx, oursWithReading: exWithReading, perKanji: (totalEx / ourKanji.length).toFixed(2), refSentences: refEx, refWithFurigana: refExFuri };
}

/* ---------- 4. Grammar ---------- */
const ourG = DATA("grammar.json");
const ourGrammar = Array.isArray(ourG) ? ourG : (ourG.grammar || ourG.items || []);
report.grammar = { ours: ourGrammar.length, refN5: REF("grammar-n5.json").length, refN4: REF("grammar-n4.json").length, refN3: REF("grammar-n3.json").length };

/* ---------- রিপোর্ট ---------- */
console.log("========== KANJI LEVEL AUDIT ==========");
for (const [lv, r] of Object.entries(report.levels)) {
  console.log(`\n[${lv}] ours=${r.ours} ref=${r.ref} | missing=${r.missing.length} extra=${r.extraElsewhere.length} | reading checked=${r.readingChecked} mismatch=${r.readingMismatch}`);
  if (r.missing.length) console.log("  MISSING KANJI:", r.missing.join(" "));
  if (r.extraElsewhere.length) console.log("  EXTRA:", r.extraElsewhere.slice(0, 20).join(" "));
  if (r.mismatchSamples.length) console.log("  READING MISMATCH SAMPLES:\n   " + r.mismatchSamples.join("\n   "));
}
console.log("\n========== VOCAB REGISTRY AUDIT ==========");
for (const [lv, r] of Object.entries(report.vocab)) {
  console.log(`\n[${lv}] total=${r.total} matched=${r.match} readingWrong=${r.readingWrong} notInRef=${r.notInRef}`);
  if (r.readingWrongSamples.length) console.log("  READING WRONG:\n   " + r.readingWrongSamples.join("\n   "));
  if (r.notInRefSamples.length) console.log("  NOT IN REF:\n   " + r.notInRefSamples.join("\n   "));
}
console.log("\n========== FURIGANA (word_ruby) ==========");
for (const [lv, r] of Object.entries(report.furigana)) console.log(`[${lv}] ${r.withRuby}/${r.total} (${(100 * r.withRuby / r.total).toFixed(0)}%)`);
console.log("\n========== EXAMPLE SENTENCES ==========");
for (const [lv, r] of Object.entries(report.examples)) console.log(`[${lv}] ours: ${r.oursTotalEx} sentences (${r.perKanji}/kanji, ${r.oursWithReading} with reading) | ref pool: ${r.refSentences} sentences, ${r.refWithFurigana} with furigana`);
console.log("\n========== GRAMMAR ==========");
console.log(`ours=${report.grammar.ours} | ref: N5=${report.grammar.refN5} N4=${report.grammar.refN4} N3=${report.grammar.refN3} (N5–N3 total=${report.grammar.refN5 + report.grammar.refN4 + report.grammar.refN3})`);

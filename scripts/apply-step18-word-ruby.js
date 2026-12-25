/* Step 18: fill word_ruby (N1/N2 kanji-containing words) and Life word ruby
   from existing `word` + `reading` ONLY via strict kana-anchor alignment.
   - No external reading guesses: only unique, unambiguous alignments accepted.
   - Preserves JSON 2-space indent, trailing newline and every other field.
   Run once: node scripts/apply-step18-word-ruby.js */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const FILES = {
  n1: path.join(ROOT, "data", "kanji_n1.json"),
  n2: path.join(ROOT, "data", "kanji_n2.json"),
  life: path.join(ROOT, "data", "life-words.json"),
};

const KATA2HIRA = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const isKanaChar = (c) => /[\u3040-\u309f\u30a0-\u30ffー]/.test(c);
const hasKanji = (s) => /[\u3400-\u9fff]/.test(s || "");
const stripRuby = (ruby) => ruby.replace(/<ruby>(.*?)<rt>.*?<\/rt><\/ruby>/g, "$1");

function segmentWord(word) {
  const segs = [];
  let cur = "", curKana = null;
  for (const ch of word) {
    const k = isKanaChar(ch);
    if (curKana === null || k === curKana) { cur += ch; curKana = k; }
    else { segs.push({ text: cur, kana: curKana }); cur = ch; curKana = k; }
  }
  if (cur) segs.push({ text: cur, kana: curKana });
  return segs;
}

function alignRuby(word, readingRaw) {
  const reading = String(readingRaw || "").trim();
  if (!reading || !word) return { ok: false, reason: "empty word/reading" };
  if (/\s/.test(reading)) return { ok: false, reason: "whitespace in reading" };
  const nR = KATA2HIRA(reading);
  if (!/^[ぁ-ゖー]+$/.test(nR)) return { ok: false, reason: `non-hiragana char in normalized reading: ${nR}` };

  const segs = segmentWord(word);
  const nSegs = segs.map((s) => KATA2HIRA(s.text));
  const minRest = new Array(segs.length + 1).fill(0);
  for (let i = segs.length - 1; i >= 0; i--) {
    minRest[i] = minRest[i + 1] + (segs[i].kana ? nSegs[i].length : 1);
  }

  const memo = new Map();
  function solve(i, pos) {
    const key = `${i}:${pos}`;
    if (memo.has(key)) return memo.get(key);
    if (pos > nR.length || nR.length - pos < minRest[i]) { memo.set(key, []); return []; }
    if (i === segs.length) {
      const r = pos === nR.length ? [[]] : [];
      memo.set(key, r);
      return r;
    }
    const out = [];
    if (segs[i].kana) {
      const ns = nSegs[i];
      if (nR.startsWith(ns, pos)) {
        for (const tail of solve(i + 1, pos + ns.length)) { out.push(tail); if (out.length >= 200) break; }
      }
    } else {
      const maxEnd = nR.length - minRest[i + 1];
      for (let end = pos + 1; end <= maxEnd; end++) {
        const rt = nR.slice(pos, end);
        if (/^[ぁぃぅぇぉゃゅょゎっ]/.test(rt)) continue;
        for (const tail of solve(i + 1, end)) {
          out.push([rt, ...tail]);
          if (out.length >= 200) break;
        }
        if (out.length >= 200) break;
      }
    }
    memo.set(key, out);
    return out;
  }

  const uniq = [...new Set(solve(0, 0).map((a) => JSON.stringify(a)))].map((s) => JSON.parse(s));
  if (uniq.length !== 1) {
    return {
      ok: false,
      reason: uniq.length === 0 ? "no exact alignment" : `ambiguous (${uniq.length} candidates)`,
      candidates: uniq.slice(0, 4),
    };
  }

  const rts = uniq[0];
  let ri = 0, ruby = "";
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (s.kana) ruby += s.text;
    else ruby += `<ruby>${s.text}<rt>${rts[ri++]}</rt></ruby>`;
  }

  // Strict round-trip checks: stripped text == word; rt + outer kana == reading
  const reconstructed = ruby.replace(/<ruby>.*?<rt>(.*?)<\/rt><\/ruby>/g, "$1");
  if (stripRuby(ruby) !== word || KATA2HIRA(reconstructed) !== nR || !/^[ぁ-ゖー]+$/.test(reconstructed)) {
    return { ok: false, reason: "round-trip verification failed" };
  }
  return { ok: true, ruby };
}

function loadExact(filePath) {
  const rawText = fs.readFileSync(filePath, "utf8");
  const parsed = JSON.parse(rawText);
  if (JSON.stringify(parsed, null, 2) + "\n" !== rawText) {
    throw new Error(`Byte-exact 2-space serialization check failed for ${filePath}`);
  }
  return { rawText, parsed };
}

const n1File = loadExact(FILES.n1);
const n2File = loadExact(FILES.n2);
const lifeFile = loadExact(FILES.life);
const n1Before = JSON.parse(n1File.rawText);
const n2Before = JSON.parse(n2File.rawText);
const lifeBefore = JSON.parse(lifeFile.rawText);

const withTag = (list, field) => list.filter((v) => String(v[field] || "").includes("<ruby>")).length;
const kanjiNoTag = (list, field) => list.filter((v) => !String(v[field] || "").includes("<ruby>") && hasKanji(v.word)).length;

const summary = {
  before: {
    n1: { total: n1Before.vocabulary.length, withRubyTag: withTag(n1Before.vocabulary, "word_ruby"), kanjiWithoutTag: kanjiNoTag(n1Before.vocabulary, "word_ruby") },
    n2: { total: n2Before.vocabulary.length, withRubyTag: withTag(n2Before.vocabulary, "word_ruby"), kanjiWithoutTag: kanjiNoTag(n2Before.vocabulary, "word_ruby") },
    life: { total: lifeBefore.words.length, withRubyTag: withTag(lifeBefore.words, "ruby"), emptyRuby: lifeBefore.words.filter((w) => !w.ruby).length, kanjiWithoutTag: kanjiNoTag(lifeBefore.words, "ruby") },
  },
  applied: { n1: 0, n2: 0, life: 0, total: 0 },
  excluded: [],
};

// Rule 9 gate: expected task counts must match before applying
const expectedBefore = { n1KanjiNoTag: 1718, n2KanjiNoTag: 863, lifeEmpty: 99 };
if (summary.before.n1.kanjiWithoutTag !== expectedBefore.n1KanjiNoTag
  || summary.before.n2.kanjiWithoutTag !== expectedBefore.n2KanjiNoTag
  || summary.before.life.emptyRuby !== expectedBefore.lifeEmpty) {
  throw new Error(`Before-count mismatch with approved task expectation: ${JSON.stringify(summary.before)}`);
}

function processList(list, field, group, fileLabel) {
  for (const item of list) {
    const cur = item[field];
    const needs = field === "ruby" ? !cur : !String(cur || "").includes("<ruby>") && hasKanji(item.word);
    if (!needs) continue;
    const res = alignRuby(item.word, item.reading);
    if (!res.ok) {
      summary.excluded.push({
        group, file: fileLabel, id: item.id || null, field,
        word: item.word, reading: item.reading, reason: res.reason, candidates: res.candidates || [],
      });
      continue;
    }
    item[field] = res.ruby;
    summary.applied[group] += 1;
    summary.applied.total += 1;
  }
}

processList(n1File.parsed.vocabulary, "word_ruby", "n1", "data/kanji_n1.json");
processList(n2File.parsed.vocabulary, "word_ruby", "n2", "data/kanji_n2.json");
processList(lifeFile.parsed.words, "ruby", "life", "data/life-words.json");

// Expected after-apply counts from approved sample (2,679 applied, 1 excluded)
if (summary.applied.n1 !== 1718 || summary.applied.n2 !== 862 || summary.applied.life !== 99
  || summary.applied.total !== 2679 || summary.excluded.length !== 1 || summary.excluded[0].word !== "好き嫌い") {
  throw new Error(`Post-apply expectation mismatch, refusing to write: ${JSON.stringify({ applied: summary.applied, excluded: summary.excluded })}`);
}

// Prove ONLY the named fields changed on ONLY the targeted entries
function assertOnlyNamedFieldChanged(beforeObj, afterObj, listKey, field, allowedPred) {
  if (Object.keys(beforeObj).length !== Object.keys(afterObj).length) throw new Error("Top-level keys changed");
  for (let i = 0; i < beforeObj[listKey].length; i++) {
    const b = beforeObj[listKey][i], a = afterObj[listKey][i];
    const bKeys = Object.keys(b), aKeys = Object.keys(a);
    if (JSON.stringify(bKeys) !== JSON.stringify(aKeys)) throw new Error(`Item keys/order changed at ${listKey}[${i}]`);
    for (const k of bKeys) {
      if (k === field) continue;
      if (JSON.stringify(b[k]) !== JSON.stringify(a[k])) throw new Error(`Non-target field "${k}" changed at ${b.id}`);
    }
    if (b[field] !== a[field] && !allowedPred(b)) throw new Error(`Disallowed entry modified: ${b.id}`);
  }
}
assertOnlyNamedFieldChanged(n1Before, n1File.parsed, "vocabulary", "word_ruby", (b) => !String(b.word_ruby || "").includes("<ruby>") && hasKanji(b.word));
assertOnlyNamedFieldChanged(n2Before, n2File.parsed, "vocabulary", "word_ruby", (b) => !String(b.word_ruby || "").includes("<ruby>") && hasKanji(b.word));
assertOnlyNamedFieldChanged(lifeBefore, lifeFile.parsed, "words", "ruby", (b) => !b.ruby);

summary.after = {
  n1: { total: n1File.parsed.vocabulary.length, withRubyTag: withTag(n1File.parsed.vocabulary, "word_ruby"), kanjiWithoutTag: kanjiNoTag(n1File.parsed.vocabulary, "word_ruby") },
  n2: { total: n2File.parsed.vocabulary.length, withRubyTag: withTag(n2File.parsed.vocabulary, "word_ruby"), kanjiWithoutTag: kanjiNoTag(n2File.parsed.vocabulary, "word_ruby") },
  life: { total: lifeFile.parsed.words.length, withRubyTag: withTag(lifeFile.parsed.words, "ruby"), emptyRuby: lifeFile.parsed.words.filter((w) => !w.ruby).length },
};

// Write once per file (3 files total in one single script command), exact 2-space + trailing newline
fs.writeFileSync(FILES.n1, JSON.stringify(n1File.parsed, null, 2) + "\n", "utf8");
fs.writeFileSync(FILES.n2, JSON.stringify(n2File.parsed, null, 2) + "\n", "utf8");
fs.writeFileSync(FILES.life, JSON.stringify(lifeFile.parsed, null, 2) + "\n", "utf8");

console.log(JSON.stringify(summary, null, 2));

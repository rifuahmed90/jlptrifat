/* KanjiTomo — N2 ruby ধাপ ২ (bulk): বাকি no-tag + partial উদাহরণে word-level
   furigana, owner-নির্দেশ অনুযায়ী (2026-12-21)।

   Verification sources (নিজে থেকে কোনো পড়া বানানো হয়নি):
     R  = vocab registry (n5..n1 vocabulary, সরাসরি শব্দ)
     I  = registry শব্দ + প্রমিত infulection (て/た/ます/ない/すぎて ইত্যাদি)
     C  = registry অংশের যৌগিক বিভাজন — প্রতিটি এক-কানজি অংশের একটাই on/kun পড়া
     S  = একক কানজি, on/kun তালিকায় ঠিক একটাই পড়া
     O  = মালিকের দেওয়া পড়া (নিচে OWNER তালিকা)
     F  = উদাহরণের নিজের reading ফিল্ড থেকে যাচাই (鞄/人々/木々)
   যাচাই অসম্ভব (on/kun দ্ব্যর্থবোধক, কনটেক্সটে নিশ্চিত করা যায় না) →
   সেই শব্দ ট্যাগ হয় না, স্কিপ-তালিকায় যায় ("মানব যাচাই দরকার")।

   এছাড়া: ২টা #hex rt বাগ ফিক্স (前=まえ, 度=ど — মালিক-নির্দেশ ৪)।
   Run: node scripts/fill-n2-ruby-bulk.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { applyRuby, isKana } = require('./lib-n3-ruby');

const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, 'data', 'kanji_n2.json');
const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));

// ---------- verification maps ----------
const reg = new Map(); // word -> Set(readings)
for (const lv of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_' + lv + '.json'), 'utf8'));
  for (const v of j.vocabulary || []) {
    if (!v.word || !v.reading) continue;
    if (!reg.has(v.word)) reg.set(v.word, new Set());
    reg.get(v.word).add(v.reading);
  }
}
const onkun = new Map(); // char -> Set(hiragana readings)
const kata2hira = s => s.replace(/[ァ-ン]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
for (const lv of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_' + lv + '.json'), 'utf8'));
  for (const k of j.kanji || []) {
    const list = [];
    if (k.on_reading) list.push(String(k.on_reading));
    if (k.kun_reading) list.push(String(k.kun_reading));
    for (const raw of list) {
      for (const part of raw.split(/[,、・\s]+/)) {
        const clean = kata2hira(part.replace(/[（）()]/g, '').replace(/\..*$/, '').replace(/^-/, '').trim());
        if (clean && /^[ぁ-んー]+$/.test(clean)) {
          if (!onkun.has(k.character)) onkun.set(k.character, new Set());
          onkun.get(k.character).add(clean);
        }
      }
    }
  }
}

// ---------- owner-given readings (নির্দেশ ৫ + reading-field যাচাই) ----------
const OWNER = {
  '奴等': 'やつら', '多く': 'おおく', '６月２２日': 'ろくがつにじゅうににち',
  '閃き': 'ひらめき', '素晴らしい': 'すばらしい', '生み出した': 'うみだした',
};

// ---------- inflection derivation ----------
const GODAN_TE = { 'く': 'いて', 'ぐ': 'いで', 'す': 'して', 'つ': 'って', 'る': 'って', 'う': 'って', 'む': 'んで', 'ぶ': 'んで' };
const GODAN_TA = { 'く': 'いた', 'ぐ': 'いだ', 'す': 'した', 'つ': 'った', 'る': 'った', 'う': 'った', 'む': 'んだ', 'ぶ': 'んだ' };
const OK_TAILS = new Set(['て', 'た', 'で', 'だ', 'ない', 'ます', 'ました', 'ません', 'たり', 'れば', 'よう', 'たい', 'ながら', 'なくて', 'ないで', 'すぎて', 'すぎた', 'すぎ', 'ますか', 'ています', 'ていない', 'ていた', 'たがる', 'たがらない', 'れる', 'せる', 'られる', 'させる']);
function deriveReading(dictForm, dictReading, word) {
  const km = /(^[一-龯々〆ヶ]+)/.exec(dictForm);
  if (!km) return null;
  const klen = km[1].length;
  if (!word.startsWith(dictForm.slice(0, klen))) return null;
  const dictKana = dictForm.slice(klen), wordKana = word.slice(klen);
  if (!dictKana || !wordKana) return null;
  let c = 0;
  while (c < dictKana.length && c < wordKana.length && dictKana[c] === wordKana[c]) c++;
  const dictTail = dictKana.slice(c), wordTail = wordKana.slice(c);
  if (!dictTail || !wordTail) return null;
  if (dictTail.length !== 1) return null;
  if (!dictReading.endsWith(dictTail)) return null;
  const baseReading = dictReading.slice(0, -1);
  if (GODAN_TE[dictTail] && wordTail === GODAN_TE[dictTail]) return baseReading + wordTail;
  if (GODAN_TA[dictTail] && wordTail === GODAN_TA[dictTail]) return baseReading + wordTail;
  if (OK_TAILS.has(wordTail)) return baseReading + wordTail;
  return null;
}
function findInflected(word) {
  for (let cut = word.length - 1; cut >= 2; cut--) {
    const head = word.slice(0, cut);
    for (const end of ['る', 'い', 'う', 'く', 'す', 'つ', 'ぬ', 'ぶ', 'む', 'ぐ']) {
      if (reg.has(head + end)) {
        for (const dr of reg.get(head + end)) {
          const r = deriveReading(head + end, dr, word);
          if (r) return r;
        }
      }
    }
  }
  return null;
}
function compoundStrict(w) {
  function rec(pos, acc) {
    if (pos === w.length) return acc.length ? acc : null;
    for (let len = Math.min(8, w.length - pos); len >= 1; len--) {
      const part = w.slice(pos, pos + len);
      if (!reg.has(part)) continue;
      // এক-কানজি অংশের পড়া একাধিক হলে বিভাজন যাচাই করা যায় না
      if ([...part].length === 1 && (onkun.get(part) || []).length !== 1) continue;
      const r = rec(pos + len, acc.concat([[part, [...reg.get(part)][0]]]));
      if (r) return r;
    }
    return null;
  }
  return rec(0, []);
}
function resolveWord(w) {
  if (reg.has(w)) return [[w, [...reg.get(w)][0], 'R']];
  const infl = findInflected(w);
  if (infl) return [[w, infl, 'I']];
  if (OWNER[w]) return [[w, OWNER[w], 'O']];
  const comp = compoundStrict(w);
  if (comp) return comp.map(([p, r]) => [p, r, 'C']);
  return null;
}

// ---------- worklists ----------
const notagList = JSON.parse(fs.readFileSync(path.join(ROOT, 'n2-notag-list.json'), 'utf8'));
const runs = JSON.parse(fs.readFileSync(path.join(ROOT, 'n2-partial-runs.json'), 'utf8'));
const byIdWords = new Map();
for (const [w, ids] of Object.entries(runs)) {
  for (const id of ids) {
    if (!byIdWords.has(id)) byIdWords.set(id, new Set());
    byIdWords.get(id).add(w);
  }
}

const byId = new Map();
for (const k of data.kanji) for (const ex of k.examples || []) byId.set(ex.id, { ex, k });

const skipped = [];   // { id, char, words: [...] } — মানব যাচাই দরকার
const report = [];
let noTagDone = 0, partialDone = 0, hexFixed = 0;

// ---------- step A: hex rt fixes (নির্দেশ ৪) ----------
const HEX_FIX = [
  { id: 'k_n2_0051_s2', from: '<ruby>前<rt>#1392580</rt></ruby>', to: '<ruby>前<rt>まえ</rt></ruby>' },
  { id: 'k_n2_0159_s2', from: '<ruby>度<rt>#1445160</rt></ruby>', to: '<ruby>度<rt>ど</rt></ruby>' },
];
for (const f of HEX_FIX) {
  const hit = byId.get(f.id);
  if (!hit) { skipped.push({ id: f.id, reason: 'not found' }); continue; }
  const r = hit.ex.japanese_ruby || '';
  if (!r.includes(f.from)) { skipped.push({ id: f.id, reason: 'hex pattern not found' }); continue; }
  hit.ex.japanese_ruby = r.split(f.from).join(f.to);
  hexFixed++;
  report.push({ id: f.id, char: hit.k.character, fix: 'rt ' + f.from + ' → ' + f.to });
}

// ---------- step B: no-tag sentences (নির্দেশ ২) ----------
function segment(jp) {
  const words = [], ambiguous = [];
  let i = 0;
  while (i < jp.length) {
    let done = false;
    for (let len = 12; len >= 2; len--) {
      if (i + len > jp.length) continue;
      const w = jp.slice(i, i + len);
      const r = resolveWord(w);
      if (r) { words.push(...r); i += len; done = true; break; }
    }
    if (done) continue;
    const c = jp[i];
    if (/[一-龯々〆ヶ]/.test(c)) {
      const rs = [...(onkun.get(c) || [])];
      if (rs.length === 1) words.push([c, rs[0], 'S']);
      else ambiguous.push(c);
    }
    i++;
  }
  return { words, ambiguous };
}

for (const id of notagList) {
  const hit = byId.get(id);
  if (!hit) { skipped.push({ id, reason: 'not found' }); continue; }
  const ex = hit.ex;
  if ((ex.japanese_ruby || '').includes('<ruby')) continue; // already done
  if (!/[一-龯々〆ヶ]/.test(ex.japanese)) continue;          // kana-only, nothing to tag
  const { words, ambiguous } = segment(ex.japanese);
  // পড়া যাচাই-অযোগ্য কানজি থাকলে পুরো বাক্য স্কিপ (আংশিক বাক্য পড়া অসম্পূর্ণ দেখাবে)
  if (ambiguous.length > 0) {
    skipped.push({ id, char: hit.k.character, kind: 'no-tag', ambiguous, taggable_words: words.map(w => w[0]).join(' ') });
    continue;
  }
  try {
    const { out, used } = applyRuby(ex.japanese, words.map(([w, r]) => [w, r]));
    ex.japanese_ruby = out;
    noTagDone++;
    report.push({ id, char: hit.k.character, src: words.map(w => w[2]).join(''), ruby: used.join(' | ') });
  } catch (e) {
    skipped.push({ id, char: hit.k.character, kind: 'no-tag', reason: e.message });
  }
}

// ---------- step C: partial sentences — বাদ পড়া শব্দ (নির্দেশ ৩) ----------
for (const [id, ws] of byIdWords) {
  const hit = byId.get(id);
  if (!hit) { skipped.push({ id, reason: 'not found' }); continue; }
  const ex = hit.ex;
  const plan = [];
  const unres = [];
  for (const w of ws) {
    const r = resolveWord(w);
    if (r) plan.push(...r); else unres.push(w);
  }
  if (unres.length > 0) {
    skipped.push({ id, char: hit.k.character, kind: 'partial', unresolved: unres });
    continue;
  }
  try {
    const { out, used } = applyRuby(ex.japanese, plan.map(([w, r]) => [w, r]));
    ex.japanese_ruby = out;
    partialDone++;
    report.push({ id, char: hit.k.character, src: plan.map(p => p[2]).join(''), ruby: used.join(' | ') });
  } catch (e) {
    skipped.push({ id, char: hit.k.character, kind: 'partial', reason: e.message });
  }
}

fs.writeFileSync(FILE, JSON.stringify(data, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, 'n2-ruby-bulk-report.json'), JSON.stringify({ report, skipped }, null, 1));
console.log('hex fixed:', hexFixed, '| no-tag newly tagged:', noTagDone, '| partial completed:', partialDone, '| skipped:', skipped.length);
console.log('report → n2-ruby-bulk-report.json');

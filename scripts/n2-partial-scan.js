// KanjiTomo — N2 আংশিক ruby সম্পূর্ণ করার স্ক্যান ধাপ (2026-12-21)।
// ২২৯টা আংশিক বাক্যে ট্যাগের বাইরে থাকা কানজি টেক্সট বের করে শব্দে ভাগ করে
// প্রতিটা শব্দের পড়া যাচাই করে প্ল্যান তৈরি করে। কোনো ডেটা বদলায় না —
// শুধু n2-partial-plans.json লেখে (tag-যোগ্য + মানব-যাচাই দরকার)।
//
// যাচাই-উৎস (আগের ধাপের মতোই, কিছুই বানানো হয় না):
//   R  = vocab registry (n5..n1) সরাসরি শব্দ
//   I  = registry শব্দ + প্রমিত inflection (て/た/ます/ない ইত্যাদি)
//   C  = strict compound split — প্রতিটি এক-কানজি অংশের ঠিক একটাই on/kun পড়া
//   S  = একক কানজি, on/kun তালিকায় ঠিক একটাই পড়া
//   F  = উদাহরণের নিজের reading ফিল্ডে পড়াটা অক্ষরে অক্ষরে আছে
// Run: node scripts/n2-partial-scan.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ---------- registry: word -> readings ----------
const reg = new Map();
for (const lv of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_' + lv + '.json'), 'utf8'));
  for (const v of j.vocabulary || []) {
    if (!v.word || !v.reading) continue;
    if (!reg.has(v.word)) reg.set(v.word, new Set());
    reg.get(v.word).add(v.reading);
  }
}
// ---------- on/kun: char -> readings (hiragana) ----------
const kata2hira = s => s.replace(/[ァ-ン]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const onkun = new Map();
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

// ---------- inflection derivation (fill-n2-ruby-bulk.js থেকে একই) ----------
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
  const comp = compoundStrict(w);
  if (comp) return comp.map(([p, r]) => [p, r, 'C']);
  return null;
}

// ---------- collect partial examples ----------
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_n2.json'), 'utf8'));
const partials = [];
for (const k of data.kanji) {
  for (const ex of k.examples || []) {
    const ruby = ex.japanese_ruby || '';
    if (!ruby) continue;
    const stripped = ruby.replace(/<ruby>[^<]*<rt>[^<]*<\/rt><\/ruby>/g, '');
    const outKanji = [...stripped].filter(c => /[一-龯々〆ヶ]/.test(c));
    if (outKanji.length > 0) partials.push({ ex, k, outKanji });
  }
}

// ---------- segment the OUTSIDE-tag text of each partial ----------
// কৌশল: ট্যাগের বাইরের অংশগুলো আলাদা করে segment করি।
function outsideSegments(ruby) {
  // <ruby>…</ruby> span-এর বাইরের টেক্সট জোড়া দিয়ে দেই — applyRuby
  // untagged occurrence খোঁজে তাই যৌগ দুই টুকরো হলেও আলাদা আলাদা হ্যান্ডেল হবে।
  return ruby.split(/<ruby>[^<]*<rt>[^<]*<\/rt><\/ruby>/).filter(s => /[一-龯々〆ヶ]/.test(s));
}

function segmentText(jp, readingField) {
  // jp = outside-tag text only (kanji + kana mixed)
  const words = [], unresolved = [];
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
      else if (readingField && !/[一-龯々〆ヶ]/.test(readingField)) {
        // F-উৎস: reading ফিল্ডে কানজি নেই → পুরো reading কানা; একক কানজির
        // পড়া ফিল্ডে আছে কিনা দেখি (কনটেক্সট ছাড়া অনিশ্চিত → unresolved)
        unresolved.push(c);
      } else unresolved.push(c);
    }
    i++;
  }
  return { words, unresolved };
}

const plans = {}, needsHuman = [];
for (const { ex, k } of partials) {
  const segs = outsideSegments(ex.japanese_ruby || '');
  const words = [], unresolved = [];
  for (const seg of segs) {
    const { words: ws, unresolved: un } = segmentText(seg, ex.reading || '');
    words.push(...ws);
    unresolved.push(...un);
  }
  // F-উৎস: unresolved একক কানজির পড়া reading ফিল্ড থেকে যাচাই
  const plan = [], human = [];
  for (const w of words) plan.push([w[0], w[1], w[2]]);
  for (const c of unresolved) {
    // কনটেক্সট জানা নেই — শুধু reading ফিল্ডে অনুমান করা যায় না, মানব-যাচাই
    human.push(c);
  }
  if (human.length > 0) {
    needsHuman.push({ id: ex.id, char: k.character, sentence: ex.japanese, outside: segs.map(s => s.trim()).join(' ⧸ '), blocked: human });
  } else if (plan.length > 0) {
    plans[ex.id] = plan.map(([w, r, s]) => [w, r]);
  } else {
    // প্ল্যান খালি কিন্তু কানজি বাইরে ছিল — কিছু মেলেনি, মানব-যাচাই
    needsHuman.push({ id: ex.id, char: k.character, sentence: ex.japanese, outside: segs.map(s => s.trim()).join(' ⧸ '), blocked: ['(segment-খালি)'] });
  }
}

fs.writeFileSync(path.join(ROOT, 'n2-partial-plans.json'), JSON.stringify({ plans, needsHuman }, null, 1));
console.log('partial মোট:', partials.length, '| সম্পূর্ণ-ট্যাগযোগ্য:', Object.keys(plans).length, '| মানব-যাচাই দরকার:', needsHuman.length);
console.log('plans → n2-partial-plans.json');

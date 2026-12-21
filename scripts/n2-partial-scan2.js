// KanjiTomo — N2 আংশিক ruby সম্পূর্ণ করা: স্ক্যান v2 (2026-12-21)।
// ২২৯টা আংশিক বাক্যের প্রতিটা ট্যাগ-বহির্ভূত কানজির পড়া যাচাই করে প্ল্যান।
// ডেটা বদলায় না — n2-partial-plans.json লেখে।
//
// যাচাই-উৎস (ক্রম): R registry → I inflection → C strict-compound →
//   S একক কানজি (একটাই on/kun) → F reading-ফিল্ড alignment (কেবল যখন পুরো
//   বাক্যের rebuild হুবহু মেলে) → কিছুই না মিললে বাক্য স্কিপ (মানব-যাচাই)।
// কিছুই বানানো হয় না; কিছু মুছে ফেলা হয় না; অন্য লেভেলে হাত দেওয়া হয় না।
// Run: node scripts/n2-partial-scan2.js
'use strict';
const fs = require('fs');
const path = require('path');
const { splitOkurigana } = require('./lib-n3-ruby');

const ROOT = path.resolve(__dirname, '..');

// ---------- registry ----------
const reg = new Map();
for (const lv of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_' + lv + '.json'), 'utf8'));
  for (const v of j.vocabulary || []) {
    if (!v.word || !v.reading) continue;
    if (!reg.has(v.word)) reg.set(v.word, new Set());
    reg.get(v.word).add(v.reading);
  }
}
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

// ---------- inflection ----------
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

// ---------- alignment (reading-ফিল্ড F-উৎস) ----------
// japanese-কে টোকেনে ভাগ করে reading-ফিল্ডে কানা-টোকেন মিলিয়ে প্রতিটা
// কানজি-রানের পড়া-টুকরো বের করে; rebuild হুবহু মিললেই বিশ্বাসযোগ্য।
const KANA_CLASS = 'ぁ-んーァ-ンヴ・';
function alignReading(japanese, reading) {
  const rd = reading.replace(/\s+/g, '');
  if (!rd || /[一-龯々〆ヶ]/.test(rd)) return null;
  const tokens = japanese.match(new RegExp(`[一-龯々〆ヶ]+|[${KANA_CLASS}]+|[^一-龯々〆ヶ${KANA_CLASS}]+`, 'g')) || [];
  let ok = true, pp = 0, recon = '';
  const kanaMarks = []; // কানা-টোকেনের reading-অবস্থান
  for (const t of tokens) {
    if (new RegExp(`^[${KANA_CLASS}]+$`).test(t)) {
      const tt = kata2hira(t);
      const idx = rd.indexOf(tt, pp);
      if (idx === -1) { ok = false; break; }
      kanaMarks.push(idx); pp = idx + t.length;
    }
  }
  if (!ok) return null;
  pp = 0; let ki = 0;
  const piece = new Map(); // কানজি-রান টোকেন-সূচি → পড়া-টুকরো
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^[一-龯々〆ヶ]+$/.test(t)) {
      const ne = ki < kanaMarks.length ? kanaMarks[ki] : rd.length;
      piece.set(i, rd.slice(pp, ne));
      pp = ne;
    } else if (new RegExp(`^[${KANA_CLASS}]+$`).test(t)) {
      recon += kata2hira(t); pp = kanaMarks[ki] + t.length; ki++;
    }
  }
  recon += rd.slice(pp);
  if (recon !== rd) return null; // হুবহু না মিললে F অবিশ্বাস্য
  return { piece, tokens, rd };
}

// ---------- আংশিক বাক্য সংগ্রহ ----------
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_n2.json'), 'utf8'));
const partials = [];
for (const k of data.kanji) {
  for (const ex of k.examples || []) {
    const ruby = ex.japanese_ruby || '';
    if (!ruby) continue;
    const stripped = ruby.replace(/<ruby>[^<]*<rt>[^<]*<\/rt><\/ruby>/g, '');
    const hasOutside = [...stripped].some(c => /[一-龯々〆ヶ]/.test(c));
    if (hasOutside) partials.push({ ex, k, stripped });
  }
}

// ---------- প্রতিটা আংশিকের জন্য প্ল্যান ----------
const plans = {}, needsHuman = [];
let fUsed = 0;
for (const { ex, k } of partials) {
  const ruby = ex.japanese_ruby || '';
  // ট্যাগ-বহির্ভূত অংশগুলো আলাদা করি — এগুলোর মধ্যেই কানজি বাকি
  const segments = ruby.split(/<ruby>[^<]*<rt>[^<]*<\/rt><\/ruby>/).filter(s => /[一-龯々〆ヶ]/.test(s));
  // পুরো japanese-এর সাথে reading alignment (F-উৎসের জন্য)
  const al = alignReading(ex.japanese, ex.reading || '');
  const plan = [], blocked = [];
  for (const seg of segments) {
    // সেগমেন্টের ভিতরের কানজি-রানগুলো খুঁজি
    const runs = seg.match(/[一-龯々〆ヶ]+/g) || [];
    for (const run of runs) {
      const r = resolveWord(run);
      if (r) { plan.push(...r.map(([w, rr, s]) => [w, rr, s])); continue; }
      // F-উৎস: alignment থেকে এই কানজি-রানের পড়া খুঁজি
      let fHit = null;
      if (al) {
        for (const [ti, pc] of al.piece) {
          if (al.tokens[ti] === run && pc && /^[ぁ-んー]+$/.test(pc)) { fHit = pc; break; }
        }
      }
      if (fHit) { plan.push([run, fHit, 'F']); continue; }
      // একক কানজি যার ঠিক একটাই পড়া (S) — resolveWord এ ছিল না, এখানে
      if ([...run].length === 1) {
        const rs = [...(onkun.get(run) || [])];
        if (rs.length === 1) { plan.push([run, rs[0], 'S']); continue; }
      }
      blocked.push(run);
    }
  }
  if (blocked.length > 0) {
    needsHuman.push({
      id: ex.id, char: k.character, sentence: ex.japanese,
      reading_field: ex.reading || '(নেই)',
      outside: segments.map(s => s.trim()).join(' ⧸ '),
      blocked,
    });
  } else {
    plans[ex.id] = plan.map(([w, r]) => [w, r]);
  }
}

fs.writeFileSync(path.join(ROOT, 'n2-partial-plans.json'), JSON.stringify({ plans, needsHuman }, null, 1));
const srcCount = {};
for (const p of Object.values(plans)) for (const [w, r] of p) { void w; void r; }
console.log('আংশিক মোট:', partials.length, '| প্ল্যান-তৈরি:', Object.keys(plans).length, '| মানব-যাচাই দরকার:', needsHuman.length);
console.log('plans + needsHuman → n2-partial-plans.json');

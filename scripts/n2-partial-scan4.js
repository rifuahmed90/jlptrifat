// KanjiTomo — N2 আংশিক ruby সম্পূর্ণ করা: স্ক্যান v4 (2026-12-21)।
// v3-এর ওপর: (১) findInflected cut>=1 — এক-কানজি হেড (見ました→見る),
// (২) প্রমিত passive/causative/negative রূপান্তর টেবিল (I-উৎসের বিস্তার),
// (৩) কানা-টেইল প্রিফিক্স-চেইন (んでいます = んで + います),
// (৪) F-ম্যাচ সম্প্রসারণ: আংশিক রান+পরের ট্যাগের কানজি-রান ও তার rt দিয়ে
//     প্রিফিক্স-পড়া যাচাই (千葉|県(けん) → ちば),
// (৫) ব্লকড রান থাকলেও বাকি রান প্ল্যানে — বাক্য যতটা সম্ভব সম্পূর্ণ হয়,
//     ব্লকডগুলো মানব-যাচাই তালিকায়।
// (৬) ফিল্ড-চেক: reading-ফিল্ড থাকলে R/I/C/S-পিক অবশ্যই ফিল্ডে থাকবে (এক-অপশন হলেও) —
//     না মিললে পিক বাদ, F/fSplit ওই বাক্যের আসল পড়া দেয় (型=がた, 水管=すい, 一隻=いっ...)।
// ডেটা বদলায় না — n2-partial-plans.json লেখে।
// Run: node scripts/n2-partial-scan4.js
'use strict';
const fs = require('fs');
const path = require('path');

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

// ---------- প্রমিত রূপান্তর টেবিল (godan শেষ-অক্ষর → রূপের শুরু) ----------
const GODAN_TE = { 'く': 'いて', 'ぐ': 'いで', 'す': 'して', 'つ': 'って', 'る': 'って', 'う': 'って', 'む': 'んで', 'ぶ': 'んで' };
const GODAN_TA = { 'く': 'いた', 'ぐ': 'いだ', 'す': 'した', 'つ': 'った', 'る': 'った', 'う': 'った', 'む': 'んだ', 'ぶ': 'んだ' };
const GODAN_A = { 'く': 'か', 'ぐ': 'が', 'す': 'さ', 'つ': 'た', 'る': 'ら', 'う': 'わ', 'む': 'ま', 'ぶ': 'ば' }; // ない/れる/せる ধাপ
const GODAN_I = { 'く': 'き', 'ぐ': 'ぎ', 'す': 'し', 'つ': 'ち', 'る': 'り', 'う': 'い', 'む': 'み', 'ぶ': 'び' }; // ます/たい ধাপ
const A_TAILS = ['ない', 'なかった', 'ないで', 'なくて', 'ず', 'れる', 'れた', 'れます', 'れない', 'られました', 'られます', 'られない', 'せます', 'せた', 'させる', 'させた', 'させます', 'させて', 'せず'];
const I_TAILS = ['ます', 'ました', 'ません', 'ますか', 'たい', 'たかった', 'たくて', 'ながら'];
const OK_TAILS = new Set(['て', 'た', 'で', 'だ', 'ない', 'ます', 'ました', 'ません', 'たり', 'れば', 'よう', 'たい', 'ながら', 'なくて', 'ないで', 'すぎて', 'すぎた', 'すぎ', 'ますか', 'ています', 'ていない', 'ていた', 'たがる', 'たがらない', 'れる', 'せる', 'られる', 'させる']);
const RENYO_SEEDS = ['て', 'た', 'で', 'だ', 'ば', 'ながら', 'つつ', 'ます', 'ましょう', 'ました', 'ません', 'たい', 'たかった', 'たくない', 'そう', 'やすい', 'にくい', 'がたい'];
function tailOK(tail) {
  if (OK_TAILS.has(tail)) return true;
  // প্রিফিক্স-চেইন: んで+います, いで+ました ইত্যাদি
  for (const seed of [...RENYO_SEEDS, ...A_TAILS.map(t => t)]) {
    if (tail.startsWith(seed) && tail.length > seed.length) {
      const rest = tail.slice(seed.length);
      if (OK_TAILS.has(rest) || /^(います|いました|いません|いますか|ました|ません|ますか|ない|なかった|れば|よう)$/.test(rest)) return true;
    }
  }
  return false;
}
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
  // প্রমিত রূপান্তর: অ-ধাপ (ない/れる/せる/ず), い-ধাপ (ます/たい)
  for (const t of A_TAILS) if (wordTail === GODAN_A[dictTail] + t) return baseReading + GODAN_A[dictTail] + t;
  for (const t of I_TAILS) if (wordTail === GODAN_I[dictTail] + t) return baseReading + GODAN_I[dictTail] + t;
  if (tailOK(wordTail)) {
    // 連用形-শুরু: く→き ইত্যাদি + কানা-টেইল (て/た/ます...)
    for (const seed of RENYO_SEEDS) {
      if (wordTail.startsWith(GODAN_I[dictTail] + seed) || wordTail.startsWith(GODAN_TE[dictTail] || '\0')) {
        break;
      }
    }
    // GODAN_TE/TA প্রয়োগে যেকোনো প্রিফিক্স-ম্যাচ: いて/って/んで... দিয়ে শুরু
    const te = GODAN_TE[dictTail], ta = GODAN_TA[dictTail];
    if (te && wordTail.startsWith(te) && tailOK(wordTail)) return baseReading + wordTail;
    if (ta && wordTail.startsWith(ta) && tailOK(wordTail)) return baseReading + wordTail;
    // 連用形 + OK টেইল (き+ます): GODAN_I দিয়ে শুরু
    if (wordTail.startsWith(GODAN_I[dictTail]) && tailOK(wordTail)) return baseReading + wordTail;
    // A-ধাপ + OK টেইল (か+れます)
    if (wordTail.startsWith(GODAN_A[dictTail]) && tailOK(wordTail)) return baseReading + wordTail;
  }
  if (OK_TAILS.has(wordTail)) return baseReading + wordTail;
  return null;
}
function findInflected(word) {
  for (let cut = word.length - 1; cut >= 1; cut--) {
    const head = word.slice(0, cut);
    for (const end of ['る', 'い', 'う', 'く', 'す', 'つ', 'ぬ', 'ぶ', 'む', 'ぐ', 'るう', 'じる', 'ずる']) {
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

// ফিল্ড-চেক: reading-ফিল্ড থাকলে পিক (হিরাগানা) ফিল্ডে আছে কি? না থাকলে null।
// ফিল্ডের যতচিহ্ন/স্পেস সরানো দরকার (শব্দ পুরো ফিল্ডে সাবস্ট্রিং হিসেবে খোঁজা হয়)।
function fieldCheck(fieldRd, rd) {
  if (!fieldRd) return true; // ফিল্ড নেই → আটকাবে না (F-এর সুযোগও নেই, R/I/C/S-ই ভরসা)
  return fieldRd.includes(kata2hira(String(rd || '')));
}

// ---------- alignment ----------
const KANA_CLASS = 'ぁ-んーァ-ンヴ・';
// যতচিহ্ন দুই দিকেই সরিয়ে নিই — reading-ফিল্ডে যতচিহ্ন থাকে, থাকে না, দুটোই দেখা যায়
const PUNC_RE = /[、。!！?？…「」『』（）()]/g;
function alignReading(japanese, reading) {
  const rd = reading.replace(/\s+/g, '').replace(PUNC_RE, '');
  if (!rd || /[一-龯々〆ヶ]/.test(rd)) return null;
  const jpClean = japanese.replace(PUNC_RE, '');
  const kanaRe = new RegExp(`^[${KANA_CLASS}]+$`);
  const tokens = jpClean.match(new RegExp(`[一-龯々〆ヶ]+|[${KANA_CLASS}]+`, 'g')) || [];
  let ok = true, pp = 0, recon = '';
  const kanaMarks = [];
  for (const t of tokens) {
    if (kanaRe.test(t)) {
      const tt = kata2hira(t);
      const idx = rd.indexOf(tt, pp);
      if (idx === -1) { ok = false; break; }
      kanaMarks.push(idx); pp = idx + t.length;
    }
  }
  if (!ok) return null;
  pp = 0; let ki = 0; recon = '';
  const piece = new Map();
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (/^[一-龯々〆ヶ]+$/.test(t)) {
      const ne = ki < kanaMarks.length ? kanaMarks[ki] : rd.length;
      const pc = rd.slice(pp, ne);
      piece.set(i, pc);
      recon += pc; // কানজি-পড়াও reconstruction-এ যায় — নইলে কানজি-বাক্যে কখনো মেলে না
      pp = ne;
    } else {
      recon += kata2hira(t); pp = kanaMarks[ki] + t.length; ki++;
    }
  }
  recon += rd.slice(pp);
  if (recon !== rd) return null;
  return { piece, tokens, rd };
}

// F-সহায়ক: মার্জড টোকেন (যেমন 朝山頂) থেকে ruby-রানের পড়া বের করা।
// টোকেন-এর ভেতরে রানের আগের অংশ প্ল্যানে সমাধান হয়ে থাকলে (R/I/C/S দিয়ে),
// piece থেকে তার পড়া কেটে রানের পড়া পাওয়া যায় (প্রিফিক্স-কাট)।
// রান টোকেনের শেষে বসতে হবে (পরের অংশের পড়া আলাদাভাবে কাটা যায় না বলে)।
// prevKanji/prevRt: রানের ঠিক আগের ট্যাগ-কানজি ও তার rt (三分間: head=三分 =
// প্ল্যানের 三(さん) + আগের ট্যাগ 分(ぷん) → rest=かん)।
function fSplit(al, run, resolvedSoFar, prevKanji, prevRt) {
  for (const [ti, pc] of al.piece) {
    const tok = al.tokens[ti];
    if (!pc || !/^[ぁ-んー]+$/.test(pc) || tok === run || !tok.endsWith(run)) continue;
    let head = tok.slice(0, tok.length - run.length);
    if (!/^[一-龯々〆ヶ]+$/.test(head)) continue;
    // আগের ট্যাগ-কানজি head-এর শেষে থাকলে সেটাও ঢাকা-যোগ্য (পড়া = rt)
    let prevPart = null;
    if (prevKanji && prevRt && head.endsWith(prevKanji)) {
      prevPart = [prevKanji, prevRt];
      head = head.slice(0, head.length - prevKanji.length);
    }
    // বাকি head প্ল্যানে সমাধান-হওয়া রানগুলো দিয়ে হুবহু ঢাকা পড়ে কি না (ক্রমে)
    const inTok = head.length ? resolvedSoFar.filter(([w]) => head.includes(w)) : [];
    let hp = 0; const parts = [];
    for (const [w, r] of inTok) {
      if (tok.indexOf(w, hp) !== hp) { parts.length = 0; break; } // ক্রম না মিললে
      parts.push([w, r]); hp += w.length;
    }
    if (head.length && (!parts.length || hp !== head.length)) continue;
    const all = prevPart ? [...parts, prevPart] : parts;
    if (!all.length) continue;
    let consumed = 0;
    for (const [, r] of all) consumed += r.length;
    if (consumed >= pc.length) continue;
    const pre = pc.slice(0, consumed);
    let acc = '', okp = true;
    for (const [, r] of all) { acc += r; if (!pre.startsWith(acc)) { okp = false; break; } }
    if (!okp) continue;
    const rest = pc.slice(consumed);
    if (rest && /^[ぁ-んー]+$/.test(rest)) return [[run, rest]];
  }
  return null;
}

// ---------- আংশিক বাক্য + প্ল্যান ----------
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_n2.json'), 'utf8'));
const partials = [];
for (const k of data.kanji) {
  for (const ex of k.examples || []) {
    const ruby = ex.japanese_ruby || '';
    if (!ruby) continue;
    const stripped = ruby.replace(/<ruby>[^<]*<rt>[^<]*<\/rt><\/ruby>/g, '');
    if ([...stripped].some(c => /[一-龯々〆ヶ]/.test(c))) partials.push({ ex, k });
  }
}

const plans = {}, needsHuman = [];
for (const { ex, k } of partials) {
  const ruby = ex.japanese_ruby || '';
  const al = alignReading(ex.japanese, ex.reading || '');
  const plan = [], blocked = [];
  const parts = ruby.split(/(<ruby>[^<]*<rt>[^<]*<\/rt><\/ruby>)/);
  for (let pi = 0; pi < parts.length; pi++) {
    if (parts[pi].startsWith('<ruby>')) continue;
    const seg = parts[pi];
    const runs = [...seg.matchAll(/[一-龯々〆ヶ]+/g)];
    for (const m of runs) {
      const run = m[0];
      const afterKana = seg.slice(m.index + run.length).match(/^[ぁ-んー・]*/)[0];
      // পরের ট্যাগ-ব্লক (প্রতিবেশী কানজি + তার rt)
      let nextKanji = '', nextRt = '';
      if (parts[pi + 1] && parts[pi + 1].startsWith('<ruby>')) {
        const t = parts[pi + 1].match(/^<ruby>([^<]+)<rt>([^<]*)<\/rt><\/ruby>$/);
        if (t) { nextKanji = t[1]; nextRt = t[2]; }
      }
      // আগের ট্যাগ-ব্লক (রানের ঠিক আগের কানজি + তার rt) — fSplit-এর জন্য
      let prevKanji = '', prevRt = '';
      if (pi > 0 && parts[pi - 1].startsWith('<ruby>')) {
        const t = parts[pi - 1].match(/^<ruby>([^<]+)<rt>([^<]*)<\/rt><\/ruby>$/);
        if (t) { prevKanji = t[1]; prevRt = t[2]; }
      }
      let resolved = null;
      // R-উৎসে বহু-পড়া শব্দ: এই বাক্যের reading-ফিল্ড যে পড়া বলছে সেটাই নিই
      const fieldRd = (ex.reading || '').replace(/\s+/g, '').replace(PUNC_RE, '').replace(/[ァ-ン]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
      const regPick = (word) => {
        const opts = [...(reg.get(word) || [])];
        if (opts.length === 0) return null;
        const cand = opts.length === 1 ? opts[0] : (() => {
          if (!fieldRd) return opts[0];
          const hOpts = opts.map(o => kata2hira(o));
          const inField = opts.filter((o, i) => fieldRd.includes(hOpts[i]));
          // ফিল্ডে কোনো অপশনই নেই → এই বাক্যে ভিন্ন পড়া (যেমন 間=かん) — R অবিশ্বাস্য, F-কে দেখতে দাও
          if (inField.length === 0) return null;
          return inField.length === 1 ? inField[0] : opts[0];
        })();
        if (cand == null) return null;
        // এক-অপশন হলেও ফিল্ড-চেক: ফিল্ড আছে কিন্তু পড়াটা ফিল্ডে নেই → এই পিক ভুল (描く=えがく কিন্তু ফিল্ড かいて)
        if (!fieldCheck(fieldRd, cand)) return null;
        return cand;
      };
      // ১) রান+কানা-প্রিফিক্স পুরো শব্দ (R/I) — দীর্ঘতম আগে।
      //    কানা-মাত্র অংশ প্ল্যানে যায় না (ট্যাগ করার কানজিই নেই)।
      for (let l = afterKana.length; l >= 0 && !resolved; l--) {
        const cand = run + afterKana.slice(0, l);
        if (!cand) continue;
        if (reg.has(cand)) {
          const pick = regPick(cand);
          if (pick) { resolved = [[cand, pick, 'R']].filter(([w]) => /[一-龯々〆ヶ]/.test(w)); break; }
        }
        const infl = findInflected(cand);
        if (infl && fieldCheck(fieldRd, infl)) { resolved = [[cand, infl, 'I']]; break; }
        const comp = compoundStrict(cand);
        if (comp && comp.every(([p, r]) => fieldCheck(fieldRd, r))) {
          resolved = comp.map(([p, r]) => [p, r, 'C']).filter(([w]) => /[一-龯々〆ヶ]/.test(w));
          break;
        }
      }
      if (resolved && resolved.length === 0) resolved = null;
      // ২) রান+পরের ট্যাগ-কানজি যৌগ (R/I/C) — 千葉|県 ধরন
      if (!resolved && nextKanji) {
        const cand = run + nextKanji;
        if (reg.has(cand)) {
          // রান-অংশের পড়া: reading-এর সাফিক্স = nextRt হলে প্রিফিক্স নিই
          const full = regPick(cand);
          if (full && full.endsWith(nextRt) && fieldCheck(fieldRd, full)) resolved = [[run, full.slice(0, -nextRt.length), 'F', full]];
        }
        if (!resolved) {
          const infl = findInflected(cand);
          if (infl && infl.endsWith(nextRt) && fieldCheck(fieldRd, infl)) resolved = [[run, infl.slice(0, -nextRt.length), 'F', infl]];
        }
      }
      // ৩) F: alignment — হুবহু রান-ম্যাচ
      if (!resolved && al) {
        for (const [ti, pc] of al.piece) {
          if (al.tokens[ti] === run && pc && /^[ぁ-んー]+$/.test(pc)) { resolved = [[run, pc, 'F']]; break; }
        }
        // প্রিফিক্স-কেস: রান টোকেন-রানের প্রিফিক্স + বাকিটা nextRt
        if (!resolved && nextKanji) {
          for (const [ti, pc] of al.piece) {
            if (al.tokens[ti] === run + nextKanji && pc && pc.endsWith(nextRt)) {
              const pre = pc.slice(0, -nextRt.length);
              if (pre && /^[ぁ-んー]+$/.test(pre)) { resolved = [[run, pre, 'F']]; break; }
            }
          }
        }
        // মার্জড-টোকেন কেস (朝山頂): রান টোকেনের সাফিক্স, আগের অংশ প্ল্যানে সমাধান হলে
        if (!resolved) {
          const sp = fSplit(al, run, plan.map(([w, r]) => [w, r]), prevKanji, prevRt);
          if (sp) resolved = sp.map(([w, r]) => [w, r, 'F']);
        }
        // ৩বি) সিস্টার-প্রিফিক্স (昨夜|空 → টোকেন 昨夜空, পিস さくやそら):
        // রান টোকেনের প্রিফিক্স, বাকি অংশ একই সেগমেন্টের পরের এক-কানজি রান;
        // ওই কানজির onkun-পড়ার মধ্যে পিসের সাফিক্স হিসেবে ঠিক একটাই মানলে
        //  →  রান = পিস − ওই সাফিক্স
        if (!resolved) {
          for (const [ti, pc] of al.piece) {
            const tok = al.tokens[ti];
            if (!pc || !/^[ぁ-んー]+$/.test(pc) || !tok.startsWith(run) || tok.length === run.length) continue;
            const restTok = tok.slice(run.length);
            if ([...restTok].length !== 1) continue;
            if (!runs.some(r2 => r2[0] === restTok && r2.index > m.index)) continue;
            const fits = [...(onkun.get(restTok) || [])].filter(sr => pc.endsWith(sr) && pc.length > sr.length);
            if (fits.length === 1) {
              const pre = pc.slice(0, -fits[0].length);
              if (pre && /^[ぁ-んー]+$/.test(pre)) { resolved = [[run, pre, 'F']]; break; }
            }
          }
        }
      }
      // ৪) S: একক কানজি, একটাই পড়া
      if (!resolved && [...run].length === 1) {
        const rs = [...(onkun.get(run) || [])];
        if (rs.length === 1 && fieldCheck(fieldRd, rs[0])) resolved = [[run, rs[0], 'S']];
      }
      if (resolved) plan.push(...resolved.map(([w, r, s, x]) => [w, r, s]));
      else blocked.push(run + (afterKana ? '(' + afterKana + ')' : ''));
    }
  }
  if (blocked.length > 0) {
    needsHuman.push({
      id: ex.id, char: k.character, sentence: ex.japanese,
      reading_field: ex.reading || '(নেই)',
      blocked,
      taggable: plan.map(([w, r]) => w + '=' + r),
    });
  } else if (plan.length > 0) {
    plans[ex.id] = plan.map(([w, r]) => [w, r]);
  }
}

fs.writeFileSync(path.join(ROOT, 'n2-partial-plans.json'), JSON.stringify({ plans, needsHuman }, null, 1));
console.log('আংশিক মোট:', partials.length, '| সম্পূর্ণ-প্ল্যান:', Object.keys(plans).length, '| আংশিক-প্ল্যান (ব্লকড থাকলেও):', needsHuman.length);
let withPartial = 0, totalBlocked = 0;
for (const h of needsHuman) { if (h.taggable && h.taggable.length > 0) withPartial++; totalBlocked += h.blocked.length; }
console.log('যেসব বাক্যে ট্যাগ-যোগ্য অংশও আছে:', withPartial, '| মোট ব্লকড রান:', totalBlocked);

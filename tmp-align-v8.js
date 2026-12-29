// tmp-align-v8.js — robust backtracking word-level ruby aligner
// Handles punctuation mismatches, spaces, and Katakana/Hiragana normalization.

const fs = require('fs');
const file = 'data/kanji_n1.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = json.kanji;

const isK = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF);
};

// Normalize Katakana to Hiragana for matching
function toHira(ch) {
  const c = ch.codePointAt(0);
  // Katakana block: 0x30A0-0x30FF, offset to Hiragana is -0x60
  if (c >= 0x30A1 && c <= 0x30F6) {
    return String.fromCodePoint(c - 0x60);
  }
  // Special cases: ー (prolonged sound) -> keep as is
  // Small katakana (ァィゥェォ etc) also handled by offset
  return ch;
}

// Punctuation/symbols that might be missing in reading or replaced by space
const isPunc = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x3000 && c <= 0x303F) || // Japanese punctuation
         (c >= 0x20 && c <= 0x2F) || (c >= 0x3A && c <= 0x40) || // ASCII punc
         (c >= 0x5B && c <= 0x60) || (c >= 0x7B && c <= 0x7E);
};

function buildRuby(S, R) {
  if (!R || !R.trim() || !S || !S.trim()) return null;
  const reading = R.replace(/\s+/g, ''); // flat reading chars for matching
  const n = S.length, m = reading.length;
  const memo = new Map();
  const choice = new Map();

  // Normalize S for matching: Katakana -> Hiragana
  const Snorm = S.split('').map(toHira).join('');

  function canMatch(si, ri) {
    if (si === n) return ri === m;
    const key = si + ',' + ri;
    if (memo.has(key)) return memo.get(key);

    const ch = Snorm[si];
    let res = false;

    if (isPunc(ch)) {
      // 1. Try matching punctuation 1:1
      if (ri < m && reading[ri] === ch) {
        if (canMatch(si + 1, ri + 1)) res = true;
      }
      // 2. Try skipping punctuation in S (if not in R)
      if (!res && canMatch(si + 1, ri)) res = true;
    } else if (!isK(ch)) {
      // Hiragana/Katakana (normalized): must match 1:1
      if (ri < m && reading[ri] === ch) {
        res = canMatch(si + 1, ri + 1);
      }
    } else {
      // Kanji run
      let j = si;
      while (j < n && isK(Snorm[j])) j++;
      const runLen = j - si;
      const maxF = m - ri;
      for (let f = 1; f <= maxF; f++) {
        if (canMatch(j, ri + f)) {
          res = true;
          choice.set(key, f);
          break;
        }
      }
    }

    memo.set(key, res);
    return res;
  }

  if (!canMatch(0, 0)) return null;

  // Reconstruct using original S for output
  let si = 0, ri = 0;
  let out = '';
  while (si < n) {
    const chNorm = Snorm[si];
    const chOrig = S[si];
    const key = si + ',' + ri;
    if (isPunc(chNorm)) {
      if (ri < m && reading[ri] === chNorm) {
        out += chOrig;
        si++; ri++;
      } else {
        out += chOrig;
        si++;
      }
    } else if (!isK(chNorm)) {
      out += chOrig;
      si++; ri++;
    } else {
      let j = si;
      while (j < n && isK(Snorm[j])) j++;
      const run = S.slice(si, j); // original S for output
      const f = choice.get(key);
      if (f === undefined) return null;
      const rt = reading.slice(ri, ri + f);
      out += `<ruby>${run}<rt>${rt}</rt></ruby>`;
      si = j;
      ri += f;
    }
  }
  return out;
}

const work = [];
list.forEach(item => {
  if (!item.examples) return;
  item.examples.forEach(ex => {
    const v = ex.japanese_ruby;
    const isEmpty = !v || String(v).trim() === '';
    const isPlain = !isEmpty && !String(v).includes('<ruby>');
    const hasReading = ex.reading && String(ex.reading).trim() !== '';
    if ((isEmpty || isPlain) && hasReading) work.push({ item, ex, kind: isEmpty ? 'empty' : 'plain' });
  });
});

console.log('Work list (empty+plain with reading):', work.length);

const mode = process.argv[2] || 'test';
const limit = parseInt(process.argv[3] || '500', 10);
const batch = work.slice(0, limit);
let okCount = 0;
const failures = [];
const sampleOut = [];

batch.forEach(({ item, ex, kind }) => {
  const ruby = buildRuby(ex.japanese, ex.reading);
  if (mode === 'test') {
    sampleOut.push({ exId: ex.id, kind, S: ex.japanese, R: ex.reading, ruby: ruby || null });
    if (ruby) okCount++; else failures.push(ex);
    return;
  }
  if (ruby) {
    ex.japanese_ruby = ruby;
    if (ex.ruby !== undefined) ex.ruby = ruby;
    okCount++;
  } else {
    failures.push({ exId: ex.id, kind, S: ex.japanese, R: ex.reading, kanji: item.id });
  }
});

if (mode === 'test') {
  console.log('Would succeed:', okCount, '/', batch.length, '| fail:', batch.length - okCount);
  console.log(JSON.stringify(sampleOut.slice(0, 30), null, 1));
} else {
  fs.writeFileSync(file, JSON.stringify(json, null, 2), 'utf8');
  console.log('Applied:', okCount, '/', batch.length, '| failures:', (batch.length - okCount));
  fs.writeFileSync('tmp-human-check-v8.json', JSON.stringify(failures, null, 2), 'utf8');
}
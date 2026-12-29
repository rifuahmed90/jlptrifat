// tmp-align-v7.js — robust backtracking word-level ruby aligner
// Handles punctuation mismatches and spaces.

const fs = require('fs');
const file = 'data/kanji_n1.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = json.kanji;

const isK = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF);
};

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

  function canMatch(si, ri) {
    if (si === n) return ri === m;
    const key = si + ',' + ri;
    if (memo.has(key)) return memo.get(key);

    const ch = S[si];
    let res = false;

    if (isPunc(ch)) {
      // 1. Try matching punctuation 1:1
      if (ri < m && reading[ri] === ch) {
        if (canMatch(si + 1, ri + 1)) res = true;
      }
      // 2. Try skipping punctuation in S (if not in R)
      if (!res && canMatch(si + 1, ri)) res = true;
    } else if (!isK(ch)) {
      // Hiragana/Katakana: must match 1:1
      if (ri < m && reading[ri] === ch) {
        res = canMatch(si + 1, ri + 1);
      }
    } else {
      // Kanji run
      let j = si;
      while (j < n && isK(S[j])) j++;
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

  // Reconstruct
  let si = 0, ri = 0;
  let out = '';
  while (si < n) {
    const ch = S[si];
    const key = si + ',' + ri;
    if (isPunc(ch)) {
      if (ri < m && reading[ri] === ch) {
        out += ch;
        si++; ri++;
      } else {
        out += ch;
        si++;
      }
    } else if (!isK(ch)) {
      out += ch;
      si++; ri++;
    } else {
      let j = si;
      while (j < n && isK(S[j])) j++;
      const run = S.slice(si, j);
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
  fs.writeFileSync('tmp-human-check-v7.json', JSON.stringify(failures, null, 2), 'utf8');
}

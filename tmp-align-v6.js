// tmp-align-v6.js — improved backtracking aligner with space handling
// Removes spaces from reading for matching, but preserves them in output

const fs = require('fs');
const file = 'data/kanji_n1.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = json.kanji;

function isK(ch) {
  const c = ch.codePointAt(0);
  return (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF);
}

function cleanReading(R) {
  // Remove all spaces from reading for matching
  return R.replace(/\s+/g, '');
}

function buildRuby(S, R) {
  if (!R || !R.trim() || !S || !S.trim()) return null;
  const reading = cleanReading(R); // strip spaces for matching
  const n = S.length, m = reading.length;
  const memo = new Map();
  const choice = new Map();

  function canMatch(si, ri) {
    if (si === n) return ri === m;
    if (ri > m) return false;
    const key = si + ',' + ri;
    if (memo.has(key)) return memo.get(key);
    const ch = S[si];
    let res;
    if (!isK(ch)) {
      // non-kanji: match 1:1
      if (ri === m || reading[ri] !== ch) { res = false; }
      else { res = canMatch(si + 1, ri + 1); }
    } else {
      // kanji run
      let j = si;
      while (j < n && isK(S[j])) j++;
      const runLen = j - si;
      res = false;
      const maxF = m - ri;
      for (let f = 1; f <= maxF; f++) {
        if (canMatch(j, ri + f)) { res = true; choice.set(key, f); break; }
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
    if (!isK(ch)) {
      // non-kanji: match 1:1
      if (ri < m && reading[ri] === ch) {
        out += ch;
        si++; ri++;
      } else {
        // find next matching char in reading (skip spaces in original reading)
        let found = false;
        for (let k = ri; k < m; k++) {
          if (reading[k] === ch) {
            out += ch;
            si++; ri = k + 1;
            found = true;
            break;
          }
        }
        if (!found) return null;
      }
    } else {
      let j = si;
      while (j < n && isK(S[j])) j++;
      const run = S.slice(si, j);
      const key = si + ',' + ri;
      const f = choice.get(key);
      if (f === undefined) return null;
      // Extract furigana from original reading (with spaces)
      const originalReading = R;
      let rtStart = 0;
      for (let k = 0; k < ri; k++) {
        if (originalReading[k] === ' ') continue;
        if (reading[k] === ch) {
          // Found start of furigana
          let rtEnd = k;
          while (rtEnd < m && reading[rtEnd] === reading[k]) {
            rtEnd++;
            if (originalReading[rtEnd] === ' ') break;
          }
          const rt = originalReading.slice(rtStart, rtEnd);
          out += `<ruby>${run}<rt>${rt}</rt></ruby>`;
          si = j;
          ri = rtEnd;
          found = true;
          break;
        }
      }
      if (!found) return null;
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
  fs.writeFileSync('tmp-human-check-v6.json', JSON.stringify(failures, null, 2), 'utf8');
  console.log('Failure list written to tmp-human-check-v6.json');
}
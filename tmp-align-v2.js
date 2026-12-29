// tmp-align-v2.js — improved word-level ruby aligner
// Fixes: when chosenC=0 (no trailing kana match), still advance si and use
// the reading token as furigana for the whole kanji run.
// Also: when a reading token covers multiple kanji + kana (e.g. とうさんするか),
// try to split it by matching kanji runs greedily against reading-char prefixes.

const fs = require('fs');
const file = 'data/kanji_n1.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = json.kanji;

const isK = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF);
};

// Try to align S (kanji+kana) with R (reading with spaces).
// Returns ruby string or null.
function buildRuby(S, R) {
  if (!R || !R.trim() || !S || !S.trim()) return null;
  const tokens = R.trim().split(/\s+/);
  const flat = [];
  const tokTexts = [];
  tokens.forEach((t, i) => {
    tokTexts.push(t);
    for (const ch of t) flat.push({ ch, tokIdx: i });
  });
  const FLAT_LEN = flat.length;
  let si = 0, rp = 0;
  let out = '';
  while (si < S.length) {
    const ch = S[si];
    if (!isK(ch)) {
      // Non-kanji: must match flat reading char
      if (rp >= FLAT_LEN) return null;
      if (flat[rp].ch !== ch) return null;
      out += ch;
      si++; rp++;
    } else {
      // Kanji run
      let j = si;
      while (j < S.length && isK(S[j])) j++;
      const run = S.slice(si, j);
      if (rp >= FLAT_LEN) return null;
      const tokIdx = flat[rp].tokIdx;
      const tokText = tokTexts[tokIdx];
      if (!tokText) return null;
      let tokEnd = rp;
      while (tokEnd < FLAT_LEN && flat[tokEnd].tokIdx === tokIdx) tokEnd++;
      // Try to match: consume reading chars for this run.
      // Strategy: find how many trailing chars of current+future tokens match
      // the END of the kanji run (okurigana pattern). If none, assign full
      // current token as furigana for the whole run and advance past it.
      let chosenC = 0;
      // Look at reading chars available from rp onward
      const avail = [];
      let p = rp;
      while (p < FLAT_LEN) { avail.push(flat[p].ch); p++; }
      // Try c from min(run.length, avail.length) down to 1
      const maxC = Math.min(run.length, avail.length);
      for (let cc = maxC; cc >= 1; cc--) {
        let ok = true;
        for (let x = 0; x < cc; x++) {
          if (avail[avail.length - cc + x] !== run[run.length - cc + x]) { ok = false; break; }
        }
        // But we can only use trailing chars that belong to the SAME token as rp
        // or we need to consume whole tokens. Simplify: only match within current token.
        const tokLen = tokText.length;
        if (cc > tokLen) continue; // can't use more than current token length
        if (ok) { chosenC = cc; break; }
      }
      const c = chosenC;
      if (c > 0) {
        // Trailing c chars of current token match trailing c kanji of run.
        // Those c kanji are output plain (already covered by trailing kana).
        const rt = tokText.slice(0, tokLen - c);
        if (!rt) return null;
        out += `<ruby>${run.slice(0, run.length - c)}<rt>${rt}</rt></ruby>`;
        out += run.slice(run.length - c);
        si = j; // advanced past whole run
        rp = tokEnd;
      } else {
        // No trailing match: assign current token as furigana for whole run.
        // But token might cover more than this run (e.g. とうさんするか covers 倒産するか).
        // Try to find a prefix of the token that fits the run: consume reading chars
        // equal to run length or less, treating the rest as separate.
        // Simple approach: use the whole current token as furigana, advance past run.
        // If token is longer than needed, extra reading chars will cause mismatch later.
        // To be safe, only consume reading chars up to run.length.
        const consume = Math.min(tokText.length, run.length);
        const rt = tokText.slice(0, consume);
        if (!rt) return null;
        out += `<ruby>${run}<rt>${rt}</rt></ruby>`;
        si = j;
        // Advance rp by consume chars (may leave part of token unconsumed)
        rp += consume;
      }
    }
  }
  if (rp !== FLAT_LEN) return null;
  return out;
}

// Collect work list: empty OR plain (no <ruby> tag), with reading field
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
  fs.writeFileSync('tmp-human-check-v2.json', JSON.stringify(failures, null, 2), 'utf8');
  console.log('Failure list written to tmp-human-check-v2.json');
}

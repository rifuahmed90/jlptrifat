// tmp-align-v3.js — simplified word-level ruby aligner (v3)
// Rule: walk the Japanese sentence, tokenizing kanji runs.
// For each kanji run, find the current reading token(s). The reading token
// whose characters (in reverse) match the END of the kanji run gives the
// furigana split. Otherwise, assign the whole current token as the furigana
// for the kanji run, and continue.

const fs = require('fs');
const file = 'data/kanji_n1.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = json.kanji;

const isK = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF);
};

// Build flat reading char list with token boundaries
function buildFlat(R) {
  const tokens = R.trim().split(/\s+/);
  const flat = [];
  const tokTexts = [];
  tokens.forEach((t, i) => {
    tokTexts.push(t);
    for (const ch of t) flat.push({ ch, tokIdx: i });
  });
  return { flat, tokTexts };
}

// Attempt alignment. Returns ruby string or null.
function buildRuby(S, R) {
  if (!R || !R.trim() || !S || !S.trim()) return null;
  const { flat, tokTexts } = buildFlat(R);
  if (flat.length === 0) return null;
  const FLAT_LEN = flat.length;
  let si = 0, rp = 0;
  let out = '';
  let progress = true;
  while (si < S.length) {
    const ch = S[si];
    if (!isK(ch)) {
      if (rp >= FLAT_LEN) return null;
      if (flat[rp].ch !== ch) return null;
      out += ch;
      si++; rp++;
    } else {
      // kanji run
      let j = si;
      while (j < S.length && isK(S[j])) j++;
      const run = S.slice(si, j);
      if (rp >= FLAT_LEN) return null;
      // Find current token index from rp
      let tokIdx = flat[rp].tokIdx;
      const tokText = tokTexts[tokIdx];
      // Try to match trailing c chars of run against tail of tokText
      // Compute max c such that tokText ends with the last c chars of run
      let c = 0;
      for (let cc = Math.min(tokText.length, run.length); cc >= 1; cc--) {
        const tail = run.slice(run.length - cc);
        if (tokText.endsWith(tail)) { c = cc; break; }
      }
      if (c > 0) {
        // trailing c kanji are already covered by kana in tokText
        const rt = tokText.slice(0, tokText.length - c);
        if (!rt) return null;
        // remaining part of run before those c
        const pre = run.slice(0, run.length - c);
        if (!pre) return null;
        out += `<ruby>${pre}<rt>${rt}</rt></ruby>`;
        // The last c kanji are output plain (they match trailing kana)
        // Actually we need to output the c kanji as plain too:
        // Wait: the structure is <ruby>pre + rt</rt></ruby> then the c kanji chars follow.
        // Hmm: standard pattern: <ruby>kanji+okurigana<rt>reading</rt></ruby> kanji_okurigana
        // For our purpose: if c>0, the last c kanji chars of run are "covered" by
        // the trailing kana of tokText. So we output the first (run.length - c)
        // kanji in a ruby tag with rt = tokText minus trailing c.
        // The c kanji are output as plain text (they appear in S but their
        // readings are the trailing kana of tokText).
        // So:
        out += run.slice(run.length - c); // plain
        si = j;
        // advance rp past the token's consumed chars (all of tokText consumed? we
        // only used trailing c; the rest tokText minus trailing c was used as rt,
        // so whole token consumed)
        let tokEnd = rp;
        while (tokEnd < FLAT_LEN && flat[tokEnd].tokIdx === tokIdx) tokEnd++;
        rp = tokEnd;
      } else {
        // no trailing match: whole current token is the furigana for the run
        // consume tokText as rt, advance rp past token
        const rt = tokText;
        out += `<ruby>${run}<rt>${rt}</rt></ruby>`;
        si = j;
        let tokEnd = rp;
        while (tokEnd < FLAT_LEN && flat[tokEnd].tokIdx === tokIdx) tokEnd++;
        rp = tokEnd;
      }
    }
  }
  // Remaining flat chars should be consumed by trailing kana in S already?
  // For simplicity, check rp <= FLAT_LEN
  if (rp > FLAT_LEN) return null;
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
  fs.writeFileSync('tmp-human-check-v3.json', JSON.stringify(failures, null, 2), 'utf8');
  console.log('Failure list written to tmp-human-check-v3.json');
}

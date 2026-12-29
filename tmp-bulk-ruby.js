// tmp-bulk-ruby.js — word-level ruby generator (v2, work list = empty + plain)
// Work list: japanese_ruby empty OR set to plain text with NO <ruby> tag.
// Uses `reading` as ground truth. Any mismatch/uncertainty => null (human check).
const fs = require('fs');
const file = 'data/kanji_n1.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = Array.isArray(json) ? json : (json.kanji || json.entries || Object.values(json));

const mode = process.argv[2] || 'test';
const limit = parseInt(process.argv[3] || '200', 10);

const isK = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF);
};

function buildStream(R) {
  const tokens = R.trim().split(/\s+/);
  const flat = [];
  const tokTexts = [];
  tokens.forEach((t, i) => {
    tokTexts.push(t);
    for (const ch of t) flat.push({ ch, tokIdx: i });
  });
  return { flat, tokTexts };
}

function buildRuby(S, R) {
  if (!R || !R.trim() || !S || !S.trim()) return null;
  const { flat, tokTexts } = buildStream(R);
  const FLAT_LEN = flat.length;
  let si = 0, rp = 0;
  let out = '';
  while (si < S.length) {
    const ch = S[si];
    if (!isK(ch)) {
      if (rp >= FLAT_LEN) return null;
      if (flat[rp].ch !== ch) return null;
      out += ch;
      si++; rp++;
    } else {
      let j = si;
      while (j < S.length && isK(S[j])) j++;
      const run = S.slice(si, j);
      if (rp >= FLAT_LEN) return null;
      const tokIdx = flat[rp].tokIdx;
      const tokText = tokTexts[tokIdx];
      if (!tokText) return null;
      let tokEnd = rp;
      while (tokEnd < FLAT_LEN && flat[tokEnd].tokIdx === tokIdx) tokEnd++;
      const tokLen = tokText.length;
      const maxC = Math.min(tokLen - 1, S.length - j);
      let chosenC = 0;
      for (let cc = maxC; cc >= 1; cc--) {
        let ok = true;
        for (let x = 0; x < cc; x++) {
          if (tokText[tokLen - cc + x] !== S[j + x]) { ok = false; break; }
        }
        if (ok) { chosenC = cc; break; }
      }
      const c = chosenC;
      const rt = tokText.slice(0, tokLen - c);
      if (!rt) return null;
      out += `<ruby>${run}<rt>${rt}</rt></ruby>`;
      out += S.slice(j, j + c);
      si = j + c;
      rp = tokEnd;
    }
  }
  if (rp !== FLAT_LEN) return null;
  return out;
}

// Collect work list: empty OR plain (no <ruby> tag)
const work = [];
list.forEach(item => {
  if (!item.examples) return;
  item.examples.forEach(ex => {
    const v = ex.japanese_ruby;
    const isEmpty = !v || String(v).trim() === '';
    const isPlain = !isEmpty && !String(v).includes('<ruby>');
    if (isEmpty || isPlain) work.push({ item, ex, kind: isEmpty ? 'empty' : 'plain' });
  });
});

console.log('Total work list (empty + plain):', work.length);
const withReading = work.filter(w => w.ex.reading && String(w.ex.reading).trim() !== '');
console.log('With reading (fillable):', withReading.length, '| without reading (plain, human check):', work.length - withReading.length);

// Items without a `reading` field can never be aligned (ground truth = reading).
// Batch over the fillable subset; plain no-reading items remain queued for human check.
const batch = withReading.slice(0, limit);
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
  console.log(JSON.stringify(sampleOut.slice(0, 25), null, 1));
} else {
  fs.writeFileSync(file, JSON.stringify(json, null, 2), 'utf8');
  console.log('Applied:', okCount, '/', batch.length, '| failures:', (batch.length - okCount));
  fs.writeFileSync('C:\\Users\\hp\\Downloads\\jlptrifat-main\\tmp-human-check.json', JSON.stringify(failures, null, 2), 'utf8');
  console.log('Failure list written to tmp-human-check.json');
}

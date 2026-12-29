// tmp-listN.js — page through the N1 ruby work list (empty + plain, in file order)
// Usage: node tmp-listN.js <start> <count>   (start = 0-based index into work list)
const fs = require('fs');
const start = parseInt(process.argv[2] || '0', 10);
const count = parseInt(process.argv[3] || '100', 10);
const json = JSON.parse(fs.readFileSync('data/kanji_n1.json', 'utf8'));
const list = Array.isArray(json) ? json : (json.kanji || json.entries || Object.values(json));
const work = [];
let plain = 0, empty = 0;
list.forEach(item => {
  if (!item.examples) return;
  item.examples.forEach(ex => {
    const v = ex.japanese_ruby;
    const isEmpty = !v || String(v).trim() === '';
    const isPlain = !isEmpty && !String(v).includes('<ruby>');
    if (isEmpty) { empty++; work.push({ item, ex, kind: 'empty' }); }
    else if (isPlain) { plain++; work.push({ item, ex, kind: 'plain' }); }
  });
});
console.log('WORK_TOTAL', work.length, '| plain(no-reading-or-plain)', plain, '| empty(with-reading)', empty);
console.log('PAGE', start, '+', count, '=', Math.min(start + count, work.length));
work.slice(start, start + count).forEach((w, i) => {
  const g = w.ex.reading && String(w.ex.reading).trim() !== '' ? w.ex.reading : '(none)';
  console.log(JSON.stringify({
    i: start + i,
    id: w.ex.id,
    kind: w.kind,
    kanji: w.item.id,
    ch: w.item.character,
    japanese: w.ex.japanese,
    reading: g,
  }));
});

// tmp-list50.js — list first N work-list items (empty+plain, file order)
const fs = require('fs');
const N = parseInt(process.argv[2] || '50', 10);
const json = JSON.parse(fs.readFileSync('data/kanji_n1.json', 'utf8'));
const list = Array.isArray(json) ? json : (json.kanji || json.entries || Object.values(json));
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
console.log('work total:', work.length, '| showing first', N);
work.slice(0, N).forEach((w, i) => {
  console.log([i + 1, w.ex.id, w.kind, w.item.id, w.item.character || '?'].join('\t'));
  console.log('  J:', w.ex.japanese);
  console.log('  R:', (w.ex.reading && String(w.ex.reading).trim() !== '') ? w.ex.reading : '(no reading)');
});

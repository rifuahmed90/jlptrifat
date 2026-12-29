// tmp-cp.js — dump codepoints of japanese source for given example ids (hex only, no kanji literals)
const fs = require('fs');
const ids = process.argv.slice(2);
const data = require('./data/kanji_n1.json');
const list = Array.isArray(data) ? data : (data.kanji || data.entries || Object.values(data));
const byId = {};
list.forEach(i => i.examples && i.examples.forEach(e => byId[e.id] = e));
for (const id of ids) {
  const ex = byId[id];
  if (!ex) { console.log(id + ' MISSING'); continue; }
  const cps = [...ex.japanese].map(c => c.codePointAt(0).toString(16));
  console.log(id + ' (' + ex.japanese.length + ' chars):');
  console.log('  ' + cps.join(' '));
}

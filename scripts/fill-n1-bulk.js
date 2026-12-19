// fill-n1-bulk.js — fill remaining empty meaning_bn in data/kanji_n1.json from
// n1-translations-unified.json (id -> Bengali). Safeguards:
//   - aborts if any target id is missing or already filled
//   - only meaning_bn is changed
//   - output written WITHOUT trailing newline (matches repo convention)
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data', 'kanji_n1.json');
const MAP = path.join(__dirname, '..', 'n1-translations-unified.json');

const d = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const map = JSON.parse(fs.readFileSync(MAP, 'utf8'));

// index all examples by id
const byId = new Map();
let total = 0, filledBefore = 0;
d.kanji.forEach(k => (k.examples || []).forEach(e => {
  total++;
  byId.set(e.id, e);
  if (e.meaning_bn && e.meaning_bn.trim()) filledBefore++;
}));

// pre-flight checks
const missing = [], alreadyFilled = [];
for (const id of Object.keys(map)) {
  const e = byId.get(id);
  if (!e) { missing.push(id); continue; }
  if (e.meaning_bn && e.meaning_bn.trim()) alreadyFilled.push(id);
}
if (missing.length) {
  console.error('ABORT: ids not found in data:', missing.join(', '));
  process.exit(1);
}
if (alreadyFilled.length) {
  console.error('ABORT: ids already filled:', alreadyFilled.join(', '));
  process.exit(1);
}

// apply
let applied = 0;
for (const [id, bn] of Object.entries(map)) {
  byId.get(id).meaning_bn = bn;
  applied++;
}

const filledAfter = filledBefore + applied;
const emptyAfter = total - filledAfter;
console.log(JSON.stringify({ total, filledBefore, applied, filledAfter, emptyAfter }, null, 2));

// sanity: no empty meaning_bn left anywhere
let stillEmpty = 0;
byId.forEach(e => { if (!(e.meaning_bn && e.meaning_bn.trim())) stillEmpty++; });
if (stillEmpty !== 0) {
  console.error('ABORT: still-empty meaning_bn after fill:', stillEmpty);
  process.exit(1);
}

// write without trailing newline
fs.writeFileSync(DATA, JSON.stringify(d, null, 2), 'utf8');
console.log('written', DATA);

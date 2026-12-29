// tmp-applyN.js — apply a {id: ruby} map to data/kanji_n1.json, validating that
// each ruby strips back to the exact japanese text. Refuses to write on any mismatch.
// Usage: node tmp-applyN.js <mapFile.json>
const fs = require('fs');
const mapFile = process.argv[2];
if (!mapFile) { console.error('usage: node tmp-applyN.js <mapFile.json>'); process.exit(2); }
const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const json = JSON.parse(fs.readFileSync('data/kanji_n1.json', 'utf8'));
const list = Array.isArray(json) ? json : (json.kanji || json.entries || Object.values(json));
const byId = {};
list.forEach(item => (item.examples || []).forEach(ex => { byId[ex.id] = ex; }));
const entries = Object.keys(map);
let applied = 0; const errors = [];
for (const id of entries) {
  const ex = byId[id];
  if (!ex) { errors.push(`MISSING id ${id}`); continue; }
  const ruby = map[id];
  const stripped = String(ruby).replace(/<rt>[^<]*<\/rt>/g, '').replace(/<\/?ruby>/g, '');
  if (stripped !== ex.japanese) { errors.push(`MISMATCH ${id}:\n  stripped: ${stripped}\n  japanese: ${ex.japanese}`); continue; }
  ex.japanese_ruby = ruby;
  applied++;
}
if (errors.length) {
  console.error('FAILED — not writing.');
  errors.forEach(e => console.error('  ' + e));
  process.exit(1);
}
fs.writeFileSync('data/kanji_n1.json', JSON.stringify(json, null, 2));
console.log(`applied: ${applied}/${entries.length} → data/kanji_n1.json`);

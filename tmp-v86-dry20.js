// Dry-run: 20 samples incl. all 7 named IDs — show before/after romaji
const fs = require('fs');
const path = require('path');
const { entryToRomaji } = require('./tmp-v86-romaji-conv.js');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/kanji_n2.json'), 'utf8'));
const gen454 = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'tmp-v86-gen454.json'), 'utf8')));

const named7 = ['k_n2_0140_s1','k_n2_0140_s2','k_n2_0003_s1','k_n2_0007_s1','k_n2_0009_s1','k_n2_0298_s1','k_n2_0142_s1'];
// pick 13 more generated spread across types
const extras = ['k_n2_0015_s2','k_n2_0023_s1','k_n2_0050_s1','k_n2_0067_s1','k_n2_0083_s1','k_n2_0103_s1','k_n2_0163_s1','k_n2_0197_s1','k_n2_0222_s1','k_n2_0274_s2','k_n2_0280_s2','k_n2_0301_s1','k_n2_0342_s2'];

const byId = {};
for (const k of data.kanji) for (const e of (k.examples||[])) byId[e.id] = { k, e };

for (const id of [...named7, ...extras]) {
  const item = byId[id];
  if (!item) { console.log(`${id}: NOT FOUND`); continue; }
  const { e } = item;
  const isGen = gen454.has(id);
  let after;
  try { after = entryToRomaji(e); } catch (err) { after = 'ERROR: ' + err.message; }
  const mark = isGen ? 'GEN' : 'HUMAN';
  console.log(`--- ${id} [${mark}]`);
  console.log(`  jp: ${e.japanese}`);
  console.log(`  rd: ${e.reading}`);
  console.log(`  old: "${e.romaji}"`);
  console.log(`  new: "${after}"`);
}

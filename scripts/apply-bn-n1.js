const fs = require('fs');
const path = require('path');

const n1Path = path.join(__dirname, '..', 'data', 'kanji_n1.json');
const mapPath = path.join(__dirname, 'bn_meanings_n1.json');

const kanjiData = JSON.parse(fs.readFileSync(n1Path, 'utf8'));
const bnMeanings = JSON.parse(fs.readFileSync(mapPath, 'utf8'));

let appliedCount = 0;
let missing = [];

kanjiData.kanji.forEach(k => {
  const bn = bnMeanings[k.character];
  if (bn) {
    k.meaning_bn = bn;
    k.meaning_display = `${bn} (${k.meaning_en})`;
    appliedCount++;
  } else {
    missing.push(k.character);
  }
});

console.log(`N1 kanji total: ${kanjiData.kanji.length}`);
console.log(`Updated: ${appliedCount}`);
console.log(`Missing from map: ${missing.length ? missing.join(', ') : 'none'}`);

if (missing.length === 0) {
  fs.writeFileSync(n1Path, JSON.stringify(kanjiData, null, 2), 'utf8');
  console.log('Successfully applied Bengali meanings to data/kanji_n1.json');
} else {
  console.error(`ERROR: ${missing.length} meanings missing. Did not update file.`);
  process.exit(1);
}

const fs = require('fs');
const path = require('path');

const base = 'C:/Users/hp/Downloads/jlptrifat-main';

function apply(level, mapFile) {
  const map = JSON.parse(fs.readFileSync(path.join(base, 'scripts/bn_work', mapFile), 'utf8'));
  const dataPath = path.join(base, 'data', 'kanji_' + level + '.json');
  const d = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  let applied = 0, missing = [];
  for (const id in map) {
    const v = (d.vocabulary || []).find(x => x.id === id);
    if (v) {
      v.meaning_bn = map[id];
      applied++;
    } else {
      missing.push(id);
    }
  }
  fs.writeFileSync(dataPath, JSON.stringify(d), 'utf8');
  console.log(level + ': applied ' + applied + ' / map ' + Object.keys(map).length + ' / vocab ' + (d.vocabulary || []).length + (missing.length ? ' MISSING: ' + missing.join(',') : ''));
}

apply('n2', 'bn_vocab_n2.json');
apply('n1', 'bn_vocab_n1.json');

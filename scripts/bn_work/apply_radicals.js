const fs = require('fs');
const path = require('path');
const base = 'C:/Users/hp/Downloads/jlptrifat-main';

const known = JSON.parse(fs.readFileSync(path.join(base, 'scripts/bn_work/radical_known_n3.json'), 'utf8'));
const extra = JSON.parse(fs.readFileSync(path.join(base, 'scripts/bn_work/radical_names_extra.json'), 'utf8'));
const names = Object.assign({}, known, extra);

for (const lv of ['n2', 'n1']) {
  const dataPath = path.join(base, 'data', 'kanji_' + lv + '.json');
  const d = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const arr = d.kanji || d;
  let rFixed = 0, cFixed = 0;
  for (const k of arr) {
    const r = k.radical_info;
    if (r && r.radical_character && names[r.radical_character]) {
      if (!r.radical_name_bn) { r.radical_name_bn = names[r.radical_character]; rFixed++; }
      if (!r.explanation_bn) {
        r.explanation_bn = 'এই কাঞ্জির মূল Radical হলো \'' + r.radical_character + '\' (' + r.radical_name_bn + ')।';
      }
    }
    for (const c of (k.components || [])) {
      if (!c.meaning_bn && names[c.component]) { c.meaning_bn = names[c.component]; cFixed++; }
      if (!c.role_bn && c.meaning_bn) {
        c.role_bn = 'কাঞ্জির অর্থ নির্মাণে ' + c.meaning_bn + ' এর ভূমিকা';
      }
    }
  }
  fs.writeFileSync(dataPath, JSON.stringify(d), 'utf8');
  console.log(lv + ': radical_name_bn fixed=' + rFixed + ', component meaning_bn fixed=' + cFixed);
}

// v86 step: regenerate romaji for the 454 generated entries only + apply 4 named-ID fixes.
const fs = require('fs');
const { entryToRomaji, finalize } = require('./tmp-v86-romaji-conv.js');
const gen = new Set(JSON.parse(fs.readFileSync('tmp-v86-gen454.json', 'utf8')));
const data = JSON.parse(fs.readFileSync('data/kanji_n2.json', 'utf8'));

let romajiChanged = 0, romajiSame = 0, skippedHuman = 0;
const byId = {};

for (const k of data.kanji) {
  for (const e of k.examples || []) {
    if (!gen.has(e.id)) continue;
    const oldRom = e.romaji;
    const newRom = finalize(e.reading, entryToRomaji(e));
    byId[e.id] = { old: oldRom, new: newRom };
    if (newRom !== oldRom) { e.romaji = newRom; romajiChanged++; }
    else romajiSame++;
  }
}

// --- 4 named-ID fixes (ruby/reading only; romaji regenerated above for the 3 GEN ones) ---
const fixes = {
  'k_n2_0140_s1': {
    reading: 'らいねん６がつ２２にちに かんそくされる かいきにっしょく。',
    rubyFrom: '<ruby>６月２２日<rt>ろくがつにじゅうににち</rt></ruby>',
    rubyTo: '<ruby>来年<rt>らいねん</rt></ruby><ruby>６月<rt>ろくがつ</rt></ruby><ruby>２２日<rt>にじゅうににち</rt></ruby>に<ruby>観測<rt>かんそく</rt></ruby>される<ruby>皆既日食<rt>かいきにっしょく</rt></ruby>。'
  },
  'k_n2_0007_s1': { rubyFrom: '新<rt>あたら</rt>しい<ruby>駅', rubyTo: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>駅' },
  'k_n2_0009_s1': { rubyFrom: '新<rt>あたら</rt>しい<ruby>法律', rubyTo: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>法律' },
  'k_n2_0298_s1': { rubyFrom: '新<rt>あたら</rt>しい<ruby>喫茶店', rubyTo: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>喫茶店' }
};
let fixApplied = 0;
for (const k of data.kanji) {
  for (const e of k.examples || []) {
    const f = fixes[e.id];
    if (!f) continue;
    if (f.reading) {
      e.reading = f.reading;
      e.romaji = finalize(e.reading, entryToRomaji(e));
    }
    if (f.rubyFrom && e.japanese_ruby.includes(f.rubyFrom)) {
      e.japanese_ruby = e.japanese_ruby.replace(f.rubyFrom, f.rubyTo);
      fixApplied++;
    }
  }
}

fs.writeFileSync('data/kanji_n2.json', JSON.stringify(data, null, 2) + '\n');
fs.writeFileSync('tmp-v86-apply-result.json', JSON.stringify({ romajiChanged, romajiSame, fixApplied }, null, 2));
console.log('romajiChanged:', romajiChanged, '| romajiSame (no-op):', romajiSame, '| rubyFixApplied:', fixApplied);
console.log('total GEN touched:', romajiChanged + romajiSame, '(expect 454)');
// spot print the 7 named IDs
for (const id of ['k_n2_0140_s1','k_n2_0140_s2','k_n2_0003_s1','k_n2_0007_s1','k_n2_0009_s1','k_n2_0298_s1','k_n2_0158_s1']) {
  for (const k of data.kanji) for (const e of k.examples || []) if (e.id === id) console.log(id, '|', e.romaji);
}

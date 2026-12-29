// v86 step: apply the 4 named-ID ruby/reading fixes (exact-match replaces against real markup).
const fs = require('fs');
const { entryToRomaji, finalize } = require('./tmp-v86-romaji-conv.js');
const data = JSON.parse(fs.readFileSync('data/kanji_n2.json', 'utf8'));

const fixes = {
  // date reading: ６月２２日 was read つき/ひ (wrong in date context) → ろくがつ/にじゅうににち
  'k_n2_0140_s1': {
    reading: 'らいねんろくがつにじゅうににちに かんそくされる かいきにっしょく。',
    rubyFrom: '<ruby>来年<rt>らいねん</rt></ruby>６<ruby>月<rt>つき</rt></ruby>２２<ruby>日<rt>ひ</rt></ruby>に',
    rubyTo: '<ruby>来年<rt>らいねん</rt></ruby><ruby>６月<rt>ろくがつ</rt></ruby><ruby>２２日<rt>にじゅうににち</rt></ruby>に'
  },
  // 建設中: 中 was rt なか (wrong in suffix position) → ちゅう, and 新しい tag word-level
  'k_n2_0007_s1': {
    rubyFrom: '<ruby>新しい<rt>あたらしい</rt></ruby><ruby>駅<rt>えき</rt></ruby>が<ruby>建設<rt>けんせつ</rt></ruby><ruby>中<rt>なか</rt></ruby>です。',
    rubyTo: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>駅<rt>えき</rt></ruby>が<ruby>建設中<rt>けんせつちゅう</rt></ruby>です。'
  },
  'k_n2_0009_s1': {
    rubyFrom: '<ruby>新しい<rt>あたらしい</rt></ruby>',
    rubyTo: '<ruby>新<rt>あたら</rt></ruby>しい'
  },
  'k_n2_0298_s1': {
    rubyFrom: '<ruby>新しい<rt>あたらしい</rt></ruby><ruby>喫茶<rt>きっさ</rt></ruby><ruby>店<rt>みせ</rt></ruby>が',
    rubyTo: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>喫茶店<rt>きっさてん</rt></ruby>が'
  }
};

let fixApplied = 0;
for (const k of data.kanji) {
  for (const e of k.examples || []) {
    const f = fixes[e.id];
    if (!f) continue;
    if (!e.japanese_ruby.includes(f.rubyFrom)) {
      console.log('MISS', e.id, '(pattern not found)');
      continue;
    }
    e.japanese_ruby = e.japanese_ruby.replace(f.rubyFrom, f.rubyTo);
    if (f.reading) {
      e.reading = f.reading;
      e.romaji = finalize(e.reading, entryToRomaji(e));
    }
    fixApplied++;
    console.log('OK  ', e.id, '|', e.reading, '|', e.romaji);
  }
}
fs.writeFileSync('data/kanji_n2.json', JSON.stringify(data, null, 2) + '\n');
console.log('fixApplied:', fixApplied, '(expect 4)');

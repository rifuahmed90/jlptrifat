const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./data/kanji_n2.json', 'utf8'));

const fields = {
  k_n2_0050_s1: { romaji: 'Watashi wa sukii-chuu ni nikasho mo kossetsu shita.', en: 'I broke my leg in two places during a skiing mishap.', bn: 'স্কি করার সময় আমার পা দুটি জায়গায় ভেঙে গেছে।' },
  k_n2_0050_s2: { romaji: 'Kono mizuumi wa kono kasho ga ichiban fukai.', en: 'The lake is deepest at this point.', bn: 'এই হ্রদের এই অংশটি সবচেয়ে গভীর।' },
  k_n2_0169_s1: { romaji: 'Uriage wa nennen jooshoo shite iru.', en: 'Sales are rising year by year.', bn: 'বিক্রয় বছরে বছরে বাড়ছে।' },
  k_n2_0175_s1: { romaji: 'Kare wa eikyuu ni kaeranakatta.', en: 'He never came back.', bn: 'সে চিরকালের জন্য ফিরে আসেনি।' },
  k_n2_0175_s2: { romaji: 'Heiwa o eien ni tamochitai.', en: 'I want to keep peace forever.', bn: 'শান্তি চিরকাল ধরে রাখতে চাই।' },
  k_n2_0212_s2: { romaji: 'Denkyuu o atarashii no to kaeta.', en: 'I replaced the bulb with a new one.', bn: 'বাল্বটা নতুন দিয়ে বদলে দিয়েছি।' },
  k_n2_0223_s1: { romaji: 'Ato juubyou matte kudasai.', en: 'Please wait 10 more seconds.', bn: 'আরও ১০ সেকেন্ড অপেক্ষা করুন।' },
  k_n2_0281_s1: { romaji: 'Kare wa nankou o kizuguchi ni nutta.', en: 'He applied ointment to the wound.', bn: 'সে ক্ষতস্থানে মলম লাগালো।' },
  k_n2_0281_s2: { romaji: 'Nanshiki tenisu o hajimeta.', en: 'I started soft tennis.', bn: 'সফট টেনিস শুরু করেছি।' },
  k_n2_0341_s1: { romaji: 'Mugicha ga reizouko ni haitte iru.', en: 'There is barley tea in the fridge.', bn: 'ফ্রিজে বার্লি চা আছে।' },
  k_n2_0368_s1: { romaji: 'Taifuu de yane no kawara ga ochita.', en: 'Roof tiles fell in the typhoon.', bn: 'ঘূর্ণিঝড়ে ছাদের টাইল পড়ে গেছে।' },
  k_n2_0368_s2: { romaji: 'Kawarayane no furui ie ni sunde iru.', en: 'I live in an old house with a tiled roof.', bn: 'টাইল-ছাদের পুরনো বাড়িতে থাকি।' },
  k_n2_0379_s1: { romaji: 'Hana no nioi ga suru.', en: 'I smell flowers.', bn: 'ফুলের গন্ধ পাচ্ছি।' },
  k_n2_0389_s1: { romaji: 'Zoukin de tsukue o fuita.', en: 'I wiped the desk with a rag.', bn: 'মুছার কাপড় দিয়ে টেবিল মুছলাম।' },
  k_n2_0393_s1: { romaji: 'Binsen to fuutou o katta.', en: 'I bought letter paper and envelopes.', bn: 'চিঠি লেখার কাগজ আর খাম কিনেছি।' }
};

let changed = 0;
for (const k of data.kanji) for (const ex of (k.examples || [])) {
  const f = fields[ex.id];
  if (!f) continue;
  const before = { romaji: ex.romaji, en: ex.meaning_en, bn: ex.meaning_bn, tts: ex.tts };
  ex.romaji = f.romaji;
  ex.meaning_en = f.en;
  ex.meaning_bn = f.bn;
  ex.tts = ex.japanese; // N2 convention: tts = ruby-stripped japanese (587/620 follow this)
  changed++;
  console.log(ex.id);
  console.log('  romaji:', before.romaji || '(empty)', '->', f.romaji);
  console.log('  en:', before.en, '->', f.en);
  console.log('  bn:', before.bn, '->', f.bn);
  console.log('  tts:', before.tts, '->', ex.tts);
}
fs.writeFileSync('./data/kanji_n2.json', JSON.stringify(data, null, 2));
console.log('changed:', changed);

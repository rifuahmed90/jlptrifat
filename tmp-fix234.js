// Rewrite k_n1_0234_s1 ruby value in tmp-map1.json.
// ZERO literal kanji — everything assembled from code points so transfer
// cannot mangle anything. Verifies stripped result === on-disk source.
const fs = require('fs');
const K = cp => String.fromCodePoint(cp);
const R = (base, rt) => '<ruby>' + base + '<rt>' + rt + '</rt></ruby>';

// --- source cps (from data file, authoritative) ---
// 僕は 的に に は も っ と じみ ってか 渋 い 服 が 欲 しい んですけどね。
// Kanji -> reading (standard KANJIDIC/JMdict):
//   僕は (50d5)   -> 僕は (307c 308b)
//   的に (7684)   -> 的に (3066 304b)
//   じみ (5730 5473) -> じみ (3058 307f)
//   渋 (6e0b)     -> 渋 = し (3057), okurigana い outside
//   服 (670d)     -> 服 (3075 308b)
//   欲 (6b32)     -> 欲 = ほ (307c), okurigana しい outside
const boku = K(0x50d5);
const teki = K(0x7684);
const jimi = K(0x5730) + K(0x5473);
const shii_k = K(0x6e0b); // 渋
const fuku = K(0x670d);
const yoku = K(0x6b32);   // 欲

// kana runs
const n1 = K(0x306b) + K(0x306f) + K(0x3082) + K(0x3063) + K(0x3068); // にはもっと
const n2 = K(0x3063) + K(0x3066) + K(0x304b);                         // ってか
const i1 = K(0x3044);                                                 // い
const ga = K(0x304c);                                                 // が
const shii_oku = K(0x3057) + K(0x3044);                               // しい
const tail = K(0x3093) + K(0x3067) + K(0x3059) + K(0x3051) + K(0x3069) + K(0x306d) + K(0x3002); // んですけどね。

const value =
  R(boku, K(0x307c) + K(0x308b)) +
  R(teki, K(0x3066) + K(0x304b)) +
  n1 +
  R(jimi, K(0x3058) + K(0x307f)) +
  n2 +
  R(shii_k, K(0x3057)) + i1 +
  R(fuku, K(0x3075) + K(0x308b)) +
  ga +
  R(yoku, K(0x307c)) + shii_oku +
  tail;

const strip = value
  .replace(/<ruby>/g, '').replace(/<\/ruby>/g, '')
  .replace(/<rt>[\s\S]*?<\/rt>/g, '');

// read on-disk source
const data = require('./data/kanji_n1.json');
const list = Array.isArray(data) ? data : (data.kanji || data.entries || Object.values(data));
const flat = [];
list.forEach(x => x.examples && x.examples.forEach(e => flat.push(e)));
const src = flat.find(e => e.id === 'k_n1_0234_s1').japanese;

console.log('stripped cps:', [...strip].map(c => c.codePointAt(0).toString(16)).join(' '));
console.log('src      cps:', [...src].map(c => c.codePointAt(0).toString(16)).join(' '));

if (strip !== src) { console.log('FAILED strip-equality — NOT writing'); process.exit(1); }

const m = require('./tmp-map1.json');
m['k_n1_0234_s1'] = value;
fs.writeFileSync('tmp-map1.json', JSON.stringify(m, null, 1));
console.log('OK: 0234_s1 map value written. entries:', Object.keys(m).length);

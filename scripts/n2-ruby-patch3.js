// Patch 3 N2 partial sentences whose single unresolved word each is verified
// from the example's OWN reading field (source: ex.reading — never invented):
//   k_n2_0016_s1 鞄=かばん  ← "この かばんは ほんかわで つくられています。"
//   k_n2_0180_s1 人々=ひとびと ← "こうえんに ゆうめいな ひとびとの どうぞうが あります。"
//   k_n2_0259_s1 木々=きぎ  ← "あきになると こうえんの きぎが みどりから きいろに かわります。"
// Every other leftover word in these sentences resolves from the same reading
// field, so the whole sentence completes here. Applies to the CURRENT
// japanese_ruby (partial tags already present); applyRuby skips tagged spans.
'use strict';
const fs = require('fs');
const { applyRuby } = require('./lib-n3-ruby');

const FILE = 'data/kanji_n2.json';
const PLAN = {
  k_n2_0016_s1: [['鞄','かばん'], ['本','ほん'], ['作られています','つくられています']],
  k_n2_0180_s1: [['公園','こうえん'], ['有名','ゆうめい'], ['人々','ひとびと'], ['銅','どう']],
  k_n2_0259_s1: [['秋','あき'], ['公園','こうえん'], ['木々','きぎ'], ['黄色','きいろ'], ['変わります','かわります']],
};

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let done = 0;
for (const k of data.kanji) {
  for (const ex of k.examples || []) {
    const words = PLAN[ex.id];
    if (!words) continue;
    // verify every reading against the example's own reading field
    const flat = ex.reading.replace(/\s+/g, '');
    for (const [w, r] of words) {
      if (!flat.includes(r)) throw new Error(`${ex.id}: reading ${r} (${w}) NOT in reading field "${ex.reading}"`);
    }
    const { out, used } = applyRuby(ex.japanese_ruby || ex.japanese, words);
    console.log(`${ex.id} (${k.character}): ${used.join(' | ')}`);
    console.log('  → ' + out);
    ex.japanese_ruby = out;
    done++;
  }
}
if (done !== Object.keys(PLAN).length) throw new Error(`expected ${Object.keys(PLAN).length}, did ${done}`);
fs.writeFileSync(FILE, JSON.stringify(data, null, 1));
console.log(`patched ${done} examples`);

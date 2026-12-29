// Probe human romaji style conventions from the 166 human N2 entries
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('data/kanji_n2.json', 'utf8'));
const gen454 = new Set(JSON.parse(fs.readFileSync('tmp-v86-gen454.json', 'utf8')));
const exs = [];
for (const k of data.kanji) for (const e of (k.examples || [])) exs.push(e);
const human = exs.filter(e => !gen454.has(e.id));
console.log('human count:', human.length);

// 1. n before b/p/m in human romaji
console.log('\n--- n/m before b,p,m ---');
for (const e of human) {
  const m = e.romaji.match(/[a-zāīūēō][nmb][bmpm][a-zāīūēō]/gi);
  if (m && e.reading && /(ん[ばぱびぴぶぷべぼまみむめも])/.test(e.reading.replace(/\s/g,''))) {
    console.log(e.id, '|', e.reading, '|', e.romaji);
  }
}

// 2. えい handling
console.log('\n--- ei/ei-macron samples (reading has えい) ---');
let eiCount = 0;
for (const e of human) {
  if (/えい/.test(e.reading.replace(/\s/g, ''))) {
    eiCount++;
    if (eiCount <= 12) console.log(e.id, '|', e.reading, '|', e.romaji);
  }
}
console.log('total ei entries:', eiCount);

// 3. おう / うう long vowel handling
console.log('\n--- ou long vowel samples ---');
let c2 = 0;
for (const e of human) {
  const r = e.reading.replace(/\s/g, '');
  if (/[こそとのほもよろごぞどぼぽ]う|ゆう|くう|すう/.test(r)) {
    c2++;
    if (c2 <= 12) console.log(e.id, '|', e.reading, '|', e.romaji);
  }
}
console.log('total:', c2);

// 4. okurigana: words with した/ました/って/ない in romaji vs reading
console.log('\n--- okurigana samples (verb forms) ---');
let c3 = 0;
for (const e of human) {
  if (/(した|ました|て|た|ない|って|り)/.test(e.romaji) && /(した|ました|って|た。|ない)/.test(e.reading)) {
    c3++;
    if (c3 <= 15) console.log(e.id, '|', e.reading, '|', e.romaji);
  }
}
console.log('total:', c3);

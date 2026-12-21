// N2 আংশিক-ruby apply: n2-partial-plans.json-এর প্ল্যান (223 complete + 5 taggable)
// applyRuby দিয়ে data/kanji_n2.json-এর japanese_ruby-তে বসায়।
// নিয়ম: applyRuby-এর আগে প্রতিটা শব্দের পড়া example-এর reading-ফিল্ডের সাথে
// re-verify করা হয় (field থাকলে পড়া অবশ্যই field-এ থাকবে)। একটাই fail হলে
// কিছুই লেখা হবে না (atomic)।
'use strict';
const fs = require('fs');
const path = require('path');
const { applyRuby } = require('./lib-n3-ruby');

const ROOT = path.join(__dirname, '..');
const PUNC_RE = /[、。!！?？…「」『』（）()]/g;
const hira = s => String(s || '').replace(/[ァ-ン]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/kanji_n2.json'), 'utf8'));
const { plans, needsHuman } = JSON.parse(fs.readFileSync(path.join(ROOT, 'n2-partial-plans.json'), 'utf8'));

const exById = {};
for (const k of data.kanji) for (const ex of (k.examples || [])) exById[ex.id] = ex;

// needsHuman-এর taggable অংশ: "w=r" স্ট্রিং → [w, r] পেয়ার
const pairs = [];
for (const [id, plan] of Object.entries(plans)) {
  pairs.push([id, plan.map(([w, r]) => [w, r])]);
}
for (const h of needsHuman) {
  if (h.taggable && h.taggable.length > 0) {
    pairs.push([h.id, h.taggable.map(t => { const i = t.indexOf('='); return [t.slice(0, i), t.slice(i + 1)]; })]);
  }
}

const normField = ex => hira((ex.reading || '').replace(/\s+/g, '').replace(PUNC_RE, ''));

let applied = 0, skipped = 0;
const failures = [];
for (const [id, wordPairs] of pairs) {
  const ex = exById[id];
  if (!ex) { failures.push({ id, error: 'example not found' }); continue; }
  // ১) প্রতিটা পড়া field-এ verify (field থাকলে)
  const fieldRd = ex.reading ? normField(ex) : null;
  let bad = null;
  for (const [w, r] of wordPairs) {
    if (fieldRd && !fieldRd.includes(hira(r))) { bad = `${w}=${r} not in reading field`; break; }
  }
  if (bad) { failures.push({ id, error: bad }); continue; }
  // ২) applyRuby
  try {
    const { out } = applyRuby(ex.japanese_ruby, wordPairs);
    ex.japanese_ruby = out;
    applied++;
  } catch (e) {
    failures.push({ id, error: e.message });
  }
}

if (failures.length > 0) {
  console.log('FAIL — কিছুই লেখা হয়নি:', failures.length);
  for (const f of failures) console.log(' ', f.id, ':', f.error);
  process.exit(1);
}

fs.writeFileSync(path.join(ROOT, 'data/kanji_n2.json'), JSON.stringify(data, null, 1) + '\n');
console.log('applied:', applied, '| skipped:', skipped);
console.log('data/kanji_n2.json লেখা হয়েছে।');

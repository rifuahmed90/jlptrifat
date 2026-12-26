/* ধাপ-২৬ (ব্যাচ-২):
   এক কমান্ডে apply: node scripts/apply-step26-batch2.js
   - data/grammar.json — বাকি ১৫৭টি প্যাটার্নের প্রথম ৮০টি (N4 ৬৭ + N3 ১৩)-এর explanationBn
     এবং ওই ৮০টির সব খালি উদাহরণের meaning_bn পূরণ (কনটেন্ট: scripts/step26-batch2-content.json)
   - অন্য কোনো ফিল্ড বদলায় না। */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const BN = /[\u0980-\u09FF]/;
const LATIN = /[A-Za-z]/;

const grammarPath = path.join(ROOT, "data", "grammar.json");
const grammarText = fs.readFileSync(grammarPath, "utf8");
const grammar = JSON.parse(grammarText);
const before = JSON.parse(grammarText);
const content = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "step26-batch2-content.json"), "utf8"));

const countBn = (arr) => arr.filter((g) => BN.test(g.explanationBn || "")).length;
const countEx = (arr, pred) => arr.reduce((s, g) => s + (g.examples || []).filter(pred).length, 0);
const totalEx = (arr) => arr.reduce((s, g) => s + (g.examples || []).length, 0);

const beforeStats = {
  patternsTotal: grammar.length,
  patternsWithBnExplanation: countBn(grammar),
  examplesTotal: totalEx(grammar),
  examplesWithBn: countEx(grammar, (e) => BN.test(e.meaning_bn || "")),
  examplesEmptyBn: countEx(grammar, (e) => !BN.test(e.meaning_bn || "")),
};

const todo = grammar.filter((g) => !BN.test(g.explanationBn || ""));
if (todo.length !== 157) throw new Error(`বাকি প্যাটার্ন ১৫৭ হওয়ার কথা, পাওয়া গেল ${todo.length}`);
const batch = todo.slice(0, 80);
const batchIds = batch.map((g) => g.id);
if (Object.keys(content.explanations).length !== 80) throw new Error("explanation সংখ্যা ৮০ নয়");
if (batchIds.some((id) => !(id in content.explanations))) throw new Error("ব্যাচের কোনো id-র ব্যাখ্যা নেই");
if (Object.keys(content.explanations).some((id) => !batchIds.includes(id))) throw new Error("ব্যাচের বাইরের id আছে");

let exFilled = 0;
for (const g of grammar) {
  if (!batchIds.includes(g.id)) continue;
  const expl = content.explanations[g.id];
  if (!expl || !BN.test(expl) || LATIN.test(expl)) throw new Error(`ব্যাখ্যা যাচাই ব্যর্থ: ${g.id}`);
  if (g.explanationBn && g.explanationBn.trim()) throw new Error(`explanationBn আগে থেকেই আছে: ${g.id}`);
  g.explanationBn = expl;

  const tr = content.examples[g.id];
  if (!Array.isArray(tr) || tr.length !== g.examples.length) throw new Error(`উদাহরণ সংখ্যা মেলে না: ${g.id}`);
  g.examples.forEach((e, i) => {
    const s = tr[i];
    if (!s || !BN.test(s) || LATIN.test(s)) throw new Error(`অনুবাদ যাচাই ব্যর্থ: ${g.id}[${i}]`);
    if (e.meaning_bn && e.meaning_bn.trim()) throw new Error(`meaning_bn আগে থেকেই আছে: ${g.id}[${i}]`);
    e.meaning_bn = s;
    exFilled++;
  });
}

/* শুধু নামানো ফিল্ড বদলেছে কি না যাচাই */
for (let i = 0; i < grammar.length; i++) {
  const a = before[i], b = grammar[i];
  if (Object.keys(a).join(",") !== Object.keys(b).join(",")) throw new Error(`কী বদলেছে: ${a.id}`);
  for (const k of Object.keys(a)) {
    if (k === "explanationBn" || k === "examples") continue;
    if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) throw new Error(`অন্য ফিল্ড বদলেছে: ${a.id}.${k}`);
  }
  if (a.examples.length !== b.examples.length) throw new Error(`উদাহরণ সংখ্যা বদলেছে: ${a.id}`);
  a.examples.forEach((ea, j) => {
    const eb = b.examples[j];
    if (Object.keys(ea).join(",") !== Object.keys(eb).join(",")) throw new Error(`উদাহরণের কী বদলেছে: ${a.id}[${j}]`);
    for (const k of Object.keys(ea)) {
      if (k === "meaning_bn") continue;
      if (JSON.stringify(ea[k]) !== JSON.stringify(eb[k])) throw new Error(`উদাহরণের অন্য ফিল্ড বদলেছে: ${a.id}[${j}].${k}`);
    }
  });
}

const afterStats = {
  patternsTotal: grammar.length,
  patternsWithBnExplanation: countBn(grammar),
  examplesTotal: totalEx(grammar),
  examplesWithBn: countEx(grammar, (e) => BN.test(e.meaning_bn || "")),
  examplesEmptyBn: countEx(grammar, (e) => !BN.test(e.meaning_bn || "")),
};
if (beforeStats.patternsWithBnExplanation + 80 !== afterStats.patternsWithBnExplanation) throw new Error("ব্যাখ্যা গণনা মিলছে না");
if (beforeStats.examplesEmptyBn - exFilled !== afterStats.examplesEmptyBn) throw new Error("উদাহরণ গণনা মিলছে না");

fs.writeFileSync(grammarPath, JSON.stringify(grammar, null, 2) + "\n", "utf8");

console.log(JSON.stringify({
  before: beforeStats,
  after: afterStats,
  batchIds: batchIds.length,
  batchLevels: batch.reduce((o, g) => { o[g.level] = (o[g.level] || 0) + 1; return o; }, {}),
  first: batchIds[0],
  last: batchIds[batchIds.length - 1],
  exFilled,
}, null, 2));

// Simulate the CURRENT analyzeReaderText matching on sentence context
const fs = require("fs"); const vm = require("vm");
const sandbox = { console }; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync("js/data.js","utf8"), sandbox);
const appCode = fs.readFileSync("js/app.js","utf8");
const kataToHira = appCode.match(/function kataToHira\([\s\S]*?\n}/m)[0];
const consts = appCode.match(/const TA_GODAN_ERU = new Set\(\[[^\n]*\n?/)[0];
const taRows = appCode.match(/const TA_ROWS = \{[\s\S]*?\n\};/)[0];
const grab = n => appCode.match(new RegExp("function "+n+"\\([\\s\\S]*?\\n}","m"))[0];
vm.runInContext([consts,taRows,kataToHira,
 "var cachedVocabReadingMap=null,cachedVocabMeaningMap=null,cachedConjugatedReadingMap=null;",
 grab("getVocabReadingMap"),grab("buildConjugatedReadingMap")].join("\n"), sandbox);
const vocab = vm.runInContext("getVocabReadingMap()", sandbox);
const conj = vm.runInContext("buildConjugatedReadingMap()", sandbox);

const isKanji = c => c && c.charCodeAt(0) >= 0x4e00 && c.charCodeAt(0) <= 0x9faf;
const isKana = c => (c.charCodeAt(0) >= 0x3040 && c.charCodeAt(0) <= 0x309f) || (c.charCodeAt(0) >= 0x30a0 && c.charCodeAt(0) <= 0x30ff);

// exact replica of current matching within a run
function currentMatch(run) {
  for (let len = run.length; len >= 2; len--) {
    const cand = run.slice(0, len);
    if (vocab.has(cand)) return { word: cand, reading: vocab.get(cand), src: "vocab" };
  }
  for (let len = run.length; len >= 2; len--) {
    const cand = run.slice(0, len);
    if (conj.has(cand)) return { word: cand, reading: conj.get(cand), src: "conj" };
  }
  return null;
}

// Sentences that reproduce the live FAIL
const sents = [
  ["昨日、学校に行った。", "行った", "いった"],
  ["学校は九時に始まる。", "学校", "がっこう"],
  ["朝ご飯を食べた。", "食べた", "たべた"],
  ["ご飯が好きです。", "ご飯", "ごはん"],
];
for (const [s, target, want] of sents) {
  // find runs
  let i = 0; const out = [];
  while (i < s.length) {
    if (!isKanji(s[i])) { i++; continue; }
    let e = i; while (e < s.length && (isKanji(s[e]) || isKana(s[e]))) e++;
    const run = s.slice(i, e);
    const m = currentMatch(run);
    out.push({ run, m });
    i = e;
  }
  const hit = out.find(o => o.run.includes(target));
  console.log("SENT: " + s);
  for (const o of out) console.log("   run=" + JSON.stringify(o.run) + " -> " + (o.m ? o.m.word + "=" + o.m.reading + " [" + o.m.src + "]" : "(per-kanji fallback)"));
  if (hit) console.log("   target " + target + ": " + (hit.m && hit.m.reading === want ? "OK " + want : "FAIL got " + (hit.m ? hit.m.word + "=" + hit.m.reading : "fallback")));
  else console.log("   target " + target + " not in any run!");
}

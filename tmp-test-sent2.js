// Simulate the NEW position-scan matcher on sentence contexts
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

// exact replica of NEW matching: position scan, longest wins
function newMatch(run) {
  let matchedWord = "", matchedReading = "", matchedStart = -1;
  for (let start = 0; start < run.length - 1; start++) {
    for (let len = Math.min(run.length, start + 12); len >= 2; len--) {
      if (start + len > run.length) continue;
      const cand = run.slice(start, start + len);
      if (vocab.has(cand) || conj.has(cand)) {
        if (len > matchedWord.length) {
          matchedWord = cand;
          matchedReading = vocab.get(cand) || conj.get(cand);
          matchedStart = start;
        }
        break;
      }
    }
  }
  return matchedWord ? { word: matchedWord, reading: matchedReading, start: matchedStart } : null;
}

// (sentence, target surface, expected reading)
const sents = [
  ["昨日、学校に行った。", "行った", "いった"],
  ["昨日、学校へ行ってきた。", "行って", "いって"],
  ["学校は九時に始まる。", "学校", "がっこう"],
  ["友達とご飯を食べた。", "食べた", "たべた"],
  ["ご飯が好きです。", "ご飯", "ごはん"],
  ["昨日、彼に会った。", "会った", null], // sanity: no false claim
  ["京都に行った。", "行った", "いった"],
];
let pass = 0, total = 0;
for (const [s, target, want] of sents) {
  let i = 0; const out = [];
  while (i < s.length) {
    if (!isKanji(s[i])) { i++; continue; }
    let e = i; while (e < s.length && (isKanji(s[e]) || isKana(s[e]))) e++;
    const run = s.slice(i, e);
    out.push({ run, m: newMatch(run) });
    i = e;
  }
  console.log("SENT: " + s);
  for (const o of out) console.log("   run=" + JSON.stringify(o.run) + " -> " + (o.m ? "@" + o.start + " " + o.m.word + "=" + o.m.reading : "(fallback)"));
  if (want !== null) {
    total++;
    const hit = out.find(o => o.m && o.m.word === target);
    if (hit && hit.m.reading === want) { pass++; console.log("   => OK " + target + "=" + want); }
    else console.log("   => FAIL " + target + " want " + want + " got " + (hit ? hit.m.reading : "not matched"));
  }
}
console.log(pass + "/" + total + " target cases pass");

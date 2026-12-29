// Regression: isolated words + particle-lookback edge cases
const fs = require("fs"); const vm = require("vm");
const sandbox = { console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync("js/data.js","utf8"), sandbox);
vm.runInContext(`
var document = { getElementById: ()=>null, createElement: ()=>({style:{},setAttribute(){},appendChild(){},classList:{add(){},remove(){}}}), addEventListener(){}, querySelectorAll: ()=>[], querySelector: ()=>null, body:{appendChild(){}} };
var navigator = { userAgent: "node" };
var localStorage = { getItem: ()=>null, setItem(){}, removeItem(){} };
var location = { href: "" };
var requestAnimationFrame = f=>{};
`, sandbox);
const appCode = fs.readFileSync("js/app.js","utf8");
const pm = fs.readFileSync("tmp-pm.js","utf8");
vm.runInContext(pm, sandbox);
const names = ["escapeHtml","cleanReading","kataToHira","getVocabReadingMap","getVocabMeaningMap","buildConjugatedReadingMap","analyzeReaderText"];
for (const n of names) {
  const m = appCode.match(new RegExp("function "+n+"\\([\\s\\S]*?\\n}","m"));
  if (m) vm.runInContext(m[0], sandbox);
}
const consts = appCode.match(/const TA_GODAN_ERU = new Set\(\[[^\n]*\n?/)[0];
const taRows = appCode.match(/const TA_ROWS = \{[\s\S]*?\n\};/)[0];
vm.runInContext([consts,taRows,
 "var byChar = Object.fromEntries(KANJI.map(k=>[k.char,k]));",
 "var cachedVocabReadingMap=null,cachedVocabMeaningMap=null,cachedConjugatedReadingMap=null;",
 "var readerInputText='';var readerAnalyzedTokens=null;"
].join("\n"), sandbox);

const cases = [
  // isolated words (old regression suite)
  ["行った", ["行った=いった"]],
  ["行って", ["行って=いって"]],
  ["来た", ["来た=きた"]],
  ["食べた", ["食べた=たべた"]],
  ["学校", ["学校=がっこう"]],
  ["ご飯", ["ご飯=ごはん"]],
  // particle-lookback traps: particle must NOT merge into a word
  ["私は食べた。", ["私=わたし","は","食べた=たべた"]],
  ["本を読んだ。", ["本=ほん","読んだ=よんだ"]],
  // lookback must not grab 2 particles: に行った — に is particle; run starts at 行
  ["東京に行った。", ["東京=とうきょう","行った=いった"]],
  // katakana okurigana
  ["テレビを見た。", ["見た=みた"]],
];
let pass=0, total=0;
for (const [s, expects] of cases) {
  vm.runInContext(`readerInputText = ${JSON.stringify(s)}; analyzeReaderText();`, sandbox);
  const html = vm.runInContext("readerAnalyzedTokens", sandbox);
  const rubies = [];
  const re = /<ruby[^>]*>(.*?)<rt[^>]*>(.*?)<\/rt><\/ruby>/g;
  let m;
  while ((m = re.exec(html)) !== null) rubies.push(m[1] + "=" + m[2]);
  const plain = html.replace(/<ruby[\s\S]*?<\/ruby>/g, "").replace(/<[^>]+>/g, "");
  console.log("SENT: " + s + "  | rubies: " + rubies.join(", ") + " | plain: " + JSON.stringify(plain));
  for (const want of expects) {
    total++;
    if (want.includes("=")) {
      const [w,r] = want.split("=");
      const found = rubies.find(x => x === want);
      if (found) { pass++; console.log("   => OK " + want); }
      else console.log("   => FAIL want " + want + " got [" + rubies.join(", ") + "]");
    } else {
      // plain text must contain this particle as-is
      if (plain.includes(want)) { pass++; console.log("   => OK plain has " + want); }
      else console.log("   => FAIL plain missing " + want + " plain=" + JSON.stringify(plain));
    }
  }
}
console.log(pass + "/" + total + " expectations pass");

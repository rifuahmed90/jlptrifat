// Test the actual analyzeReaderText from app.js via vm sandbox
const fs = require("fs"); const vm = require("vm");
const sandbox = { console, document: null, navigator: {userAgent:""}, localStorage: {getItem:()=>null,setItem:()=>{}}, location:{href:""} };
sandbox.window = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync("js/data.js","utf8"), sandbox);
// stub DOM bits analyzeReaderText/render path touches
vm.runInContext(`
var document = { getElementById: ()=>null, createElement: ()=>({style:{},setAttribute(){},appendChild(){},classList:{add(){},remove(){}}}), addEventListener(){}, querySelectorAll: ()=>[], querySelector: ()=>null, body:{appendChild(){}} };
var navigator = { userAgent: "node" };
var localStorage = { getItem: ()=>null, setItem(){}, removeItem(){} };
var location = { href: "" };
var requestAnimationFrame = f=>{};
`, sandbox);
vm.runInContext(require("fs").readFileSync("tmp-pm.js","utf8"), sandbox);
const appCode = fs.readFileSync("js/app.js","utf8");
// Extract everything needed: helpers + the full analyzeReaderText + its dependencies
const names = ["escapeHtml","cleanReading","kataToHira","primaryMeaning","getVocabReadingMap","getVocabMeaningMap","buildConjugatedReadingMap","analyzeReaderText","analyzeText","renderReader"];
for (const n of names) {
  const m = appCode.match(new RegExp("function "+n+"\\([\\s\\S]*?\\n}","m"));
  if (m) vm.runInContext(m[0], sandbox);
}
const consts = appCode.match(/const TA_GODAN_ERU = new Set\(\[[^\n]*\n?/)[0];
const taRows = appCode.match(/const TA_ROWS = \{[\s\S]*?\n\};/)[0];
vm.runInContext([consts,taRows,
 "var byChar = Object.fromEntries(KANJI.map(k=>[k.char,k]));"
 + "var cachedVocabReadingMap=null,cachedVocabMeaningMap=null,cachedConjugatedReadingMap=null;",
 "var readerInputText='';var readerAnalyzedTokens=null;"
].join("\n"), sandbox);

const cases = [
  ["昨日、学校に行った。", ["行った=いった"]],
  ["昨日、学校へ行ってきた。", ["行って=いって"]],
  ["学校は九時に始まる。", ["学校=がっこう","始まる=はじまる"]],
  ["友達とご飯を食べた。", ["ご飯=ごはん","食べた=たべた"]],
  ["ご飯が好きです。", ["ご飯=ごはん"]],
  ["お茶を飲んだ。", ["お茶=おちゃ"]],
  ["京都に行った。", ["行った=いった"]],
  ["私は学生です。", ["学生=がくせい"]],
];
let pass=0, total=0;
for (const [s, expects] of cases) {
  vm.runInContext(`readerInputText = ${JSON.stringify(s)}; analyzeReaderText();`, sandbox);
  const html = vm.runInContext("readerAnalyzedTokens", sandbox);
  console.log("SENT: " + s);
  // parse ruby segments
  const rubies = [];
  const re = /<ruby[^>]*>(.*?)<rt[^>]*>(.*?)<\/rt><\/ruby>/g;
  let m;
  while ((m = re.exec(html)) !== null) rubies.push(m[1] + "=" + m[2]);
  console.log("   rubies: " + rubies.join(", "));
  for (const want of expects) {
    total++;
    const [w,r] = want.split("=");
    const found = rubies.find(x => x.startsWith(w+"="));
    if (found === want) { pass++; console.log("   => OK " + want); }
    else console.log("   => FAIL want " + want + " got " + (found||"(none)"));
  }
}
console.log(pass + "/" + total + " expectations pass");

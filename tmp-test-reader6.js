const fs = require("fs");
const vm = require("vm");
const dataCode = fs.readFileSync("js/data.js", "utf8");
const appCode = fs.readFileSync("js/app.js", "utf8");
const sandbox = { console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(dataCode, sandbox);
const kataToHira = appCode.match(/function kataToHira\([\s\S]*?\n}/m)[0];
const cleanReading = appCode.match(/function cleanReading\([\s\S]*?\n}/m)[0];
const grab = (name) => {
  const m2 = appCode.match(new RegExp("function " + name + "\\([\\s\\S]*?\\n}", "m"));
  if (!m2) throw new Error("not found: " + name);
  return m2[0];
};
const consts = appCode.match(/const TA_GODAN_ERU = new Set\(\[[^\n]*\n?/)[0];
const taRows = appCode.match(/const TA_ROWS = \{[\s\S]*?\n\};/)[0];
const src = [consts, taRows, kataToHira, cleanReading,
  "var cachedVocabReadingMap=null,cachedVocabMeaningMap=null,cachedConjugatedReadingMap=null;",
  grab("getVocabReadingMap"), grab("buildConjugatedReadingMap")].join("\n");
vm.runInContext(src, sandbox);
const vocab = vm.runInContext("getVocabReadingMap()", sandbox);
const conj = vm.runInContext("buildConjugatedReadingMap()", sandbox);
const cases = ["行った","行って","来た","食べた","学校","ご飯"];
const expect = {"行った":"いった","行って":"いって","来た":"きた","食べた":"たべた","学校":"がっこう","ご飯":"ごはん"};
let pass = 0;
for (const c of cases) {
  const got = vocab.get(c) || conj.get(c) || "(no match)";
  const ok = got === expect[c];
  if (ok) pass++;
  console.log((ok?"OK   ":"FAIL ") + c + " -> " + got + (vocab.get(c)?" [vocab]":"") + (conj.get(c)?" [conj]":""));
}
console.log(pass + "/" + cases.length + " pass");
console.log("学ぶ in vocab:", vocab.get("学ぶ") || "-", "| 飯 in vocab:", vocab.get("飯") || "-");

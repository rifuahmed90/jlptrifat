const fs = require("fs");
const path = require("path");

const n2Path = path.join(__dirname, "..", "data", "kanji_n2.json");
const mapPath = path.join(__dirname, "bn_meanings_n2.json");

const n2 = JSON.parse(fs.readFileSync(n2Path, "utf8"));
const map = JSON.parse(fs.readFileSync(mapPath, "utf8"));

let updated = 0;
let missing = [];

for (const k of n2.kanji) {
  const bn = map[k.character];
  if (bn) {
    k.meaning_bn = bn;
    k.meaning_display = `${bn} (${k.meaning_en})`;
    updated++;
  } else {
    missing.push(k.character);
  }
}

console.log(`N2 kanji total: ${n2.kanji.length}`);
console.log(`Updated: ${updated}`);
console.log(`Missing from map: ${missing.length ? missing.join(" ") : "none"}`);

if (missing.length === 0) {
  fs.writeFileSync(n2Path, JSON.stringify(n2, null, 2), "utf8");
  console.log("Wrote data/kanji_n2.json");
} else {
  console.log("NOT writing — fix the map first.");
}

/* KanjiTomo — N3 ruby step 1 (REDO of 10 approved samples) with owner's rules:
   1. okurigana stays OUTSIDE the ruby tag: 行く→<ruby>行<rt>い</rt></ruby>く
   2. every kanji word gets a tag, including 男 in k_n3_0095_s2
   Readings unchanged from the approved sample round (same verification
   sources: vocab registry / parent kanji on+kun readings). No invented data.
   Run: node scripts/fix-n3-ruby-sample10.js  */
const fs = require("fs");
const path = require("path");
const { applyRuby, isKana } = require("./lib-n3-ruby");
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "data", "kanji_n3.json");
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));

const PLAN = [
  { id: "k_n3_0013_s1", jp: "アキラは上手なテニス選手です。",
    words: [["上手", "じょうず"], ["選手", "せんしゅ"]] },
  { id: "k_n3_0031_s1", jp: "彼の目的はそのテストに合格することです。",
    words: [["彼", "かれ"], ["目的", "もくてき"], ["合格", "ごうかく"]] },
  { id: "k_n3_0033_s2", jp: "制限スピードを超えるなよ。",
    words: [["制限", "せいげん"], ["超える", "こえる"]] },
  { id: "k_n3_0051_s1", jp: "あなたにはそこに行く権利がない。",
    words: [["行く", "いく"], ["権利", "けんり"]] },
  { id: "k_n3_0066_s1", jp: "火事の際は１１９番に電話してください。",
    words: [["火事", "かじ"], ["際", "さい"], ["番", "ばん"], ["電話", "でんわ"]] },
  { id: "k_n3_0074_s1", jp: "あなたにはそこに行く権利がない。",
    words: [["行く", "いく"], ["権利", "けんり"]] },
  { id: "k_n3_0094_s2", jp: "この動詞の変化を言えますか。",
    words: [["動詞", "どうし"], ["変化", "へんか"], ["言え", "いえ"]] },
  { id: "k_n3_0095_s2", jp: "その残酷な男は犬をムチで打った。",
    words: [["残酷", "ざんこく"], ["男", "おとこ"], ["犬", "いぬ"], ["打っ", "うっ"]] },
  { id: "k_n3_0099_s1", jp: "これは遅いけど確実な方法だ。",
    words: [["遅い", "おそい"], ["確実", "かくじつ"], ["方法", "ほうほう"]] },
  { id: "k_n3_0109_s2", jp: "彼の事務所は町の中心部に位置している。",
    words: [["彼", "かれ"], ["事務所", "じむしょ"], ["町", "まち"], ["中心部", "ちゅうしんぶ"], ["位置", "いち"]] },
];

const byId = new Map();
for (const k of data.kanji) for (const ex of k.examples || []) byId.set(ex.id, { ex, k });

let fixed = 0;
const skipped = [];
const report = [];
for (const p of PLAN) {
  const hit = byId.get(p.id);
  if (!hit) { skipped.push({ id: p.id, reason: "not found" }); continue; }
  const ex = hit.ex;
  if ((ex.japanese_ruby || "").includes("<ruby>")) { skipped.push({ id: p.id, reason: "already tagged" }); continue; }
  if (ex.japanese !== p.jp) { skipped.push({ id: p.id, reason: "sentence text mismatch" }); continue; }
  let ok = true;
  for (const [, r] of p.words) {
    if (!isKana(r)) { ok = false; skipped.push({ id: p.id, reason: `reading not kana: ${r}` }); break; }
  }
  if (!ok) continue;
  try {
    const { out, used } = applyRuby(ex.japanese, p.words);
    ex.japanese_ruby = out;
    fixed++;
    report.push({ id: p.id, char: hit.k.character, ruby: used.join(" | ") });
  } catch (e) {
    skipped.push({ id: p.id, reason: e.message });
  }
}

fs.writeFileSync(FILE, JSON.stringify(data, null, 1) + "\n");
console.log(`fixed: ${fixed}, skipped: ${skipped.length}`);
if (skipped.length) console.log("SKIPPED:\n" + JSON.stringify(skipped, null, 1));
console.log("REPORT:\n" + JSON.stringify(report, null, 1));

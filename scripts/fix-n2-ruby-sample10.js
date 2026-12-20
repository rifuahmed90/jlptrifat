/* KanjiTomo — N2 ruby ধাপ ১ (নমুনা): tag 10 no-ruby N2 examples with the
   owner's rules (okurigana outside tag, rt = kanji-part reading only, tag
   every kanji word). Readings verified ONLY from data:
   - vocab registry (union of vocab in n5..n1.json)
   - parent kanji on/kun readings
   No invented readings. SAMPLE ONLY — do not commit until owner approves.
   Run: node scripts/fix-n2-ruby-sample10.js  */
const fs = require("fs");
const path = require("path");
const { applyRuby, isKana } = require("./lib-n3-ruby");
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "data", "kanji_n2.json");
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));

// TAG plan — verification source per word group:
//  0004: 駐車/禁止/区域/車 all direct registry hits
//  0109: 行く/道/近く/目印/教え registry hits (教える=おしえる kun)
//  0111: 窓/開ける/換気 registry hits
//  0115: 道具/乱暴/扱う all registry hits
//  0194: 枚数/数える(数え) registry hits
//  0209: 数学/彼女/弱点 all registry hits
//  0218: 生徒/規律/守る/大変 registry hits (中=なか kun reading)
//  0225: 工場/缶詰 registry hits (こうば reading from registry entry)
//  0231: 快晴/一日中/仕事 registry hits; 今日=きょう (n5 registry きょう
//        reading; こんにち is the n3 formal entry — this sentence is きょう);
//        出来る=できる (registry できる, kanji form)
const PLAN = [
  // 区: 駐車禁止区域に車を止めてはいけません。
  { id: "k_n2_0004_s1", jp: "駐車禁止区域に車を止めてはいけません。",
    words: [["駐車", "ちゅうしゃ"], ["禁止", "きんし"], ["区域", "くいき"], ["車", "くるま"], ["止めて", "とめて"]] },
  // 印: そこに行く道がわかるように、近くの目印を教えて下さい。
  { id: "k_n2_0109_s1", jp: "そこに行く道がわかるように、近くの目印を教えて下さい。",
    words: [["行く", "いく"], ["道", "みち"], ["近く", "ちかく"], ["目印", "めじるし"], ["教えて", "おしえて"], ["下", "くだ"]] },
  // 換: 窓を開けて換気をしましょう。
  { id: "k_n2_0111_s1", jp: "窓を開けて換気をしましょう。",
    words: [["窓", "まど"], ["開けて", "あけて"], ["換気", "かんき"]] },
  // 暴: 道具を乱暴に扱うな。
  { id: "k_n2_0115_s2", jp: "道具を乱暴に扱うな。",
    words: [["道具", "どうぐ"], ["乱暴", "らんぼう"], ["扱う", "あつかう"]] },
  // 枚: コピーの枚数を数えてください。
  { id: "k_n2_0194_s1", jp: "コピーの枚数を数えてください。",
    words: [["枚数", "まいすう"], ["数えて", "かぞえて"]] },
  // 弱: 数学は彼女の弱点です。
  { id: "k_n2_0209_s1", jp: "数学は彼女の弱点です。",
    words: [["数学", "すうがく"], ["彼女", "かのじょ"], ["弱点", "じゃくてん"]] },
  // 律: 生徒の中には規律を守るのが大変なものもいる。
  { id: "k_n2_0218_s2", jp: "生徒の中には規律を守るのが大変なものもいる。",
    words: [["生徒", "せいと"], ["中", "なか"], ["規律", "きりつ"], ["守る", "まもる"], ["大変", "たいへん"]] },
  // 詰: なしはこの工場で缶詰にされます。 — owner-verified: 工場 = こうじょう
  { id: "k_n2_0225_s1", jp: "なしはこの工場で缶詰にされます。",
    words: [["工場", "こうじょう"], ["缶詰", "かんづめ"]] },
  // 快: 今日は快晴だ。これで一日中仕事が出来る。
  { id: "k_n2_0231_s1", jp: "今日は快晴だ。これで一日中仕事が出来る。",
    words: [["今日", "きょう"], ["快晴", "かいせい"], ["一日中", "いちにちじゅう"], ["仕事", "しごと"], ["出来る", "できる"]] },
  // 複: アジアの宗教から閃きを得て、彼は複数の素晴らしい彫刻を生み出した。 —
  //     閃き (ひらめき), 素晴らしい (すばらしい), 生み出した (うみだした):
  //     閃 char not in any level's kanji list, 素晴/生み出す compounds absent
  //     from registry — full verification impossible → SKIPPED, listed.
  // 床: ６時起床、７時家を出る。 — digit stays outside tag; 時=じ tagged
  //     per k_n2_0257_s2 precedent (６<ruby>時<rt>じ</rt></ruby>に
  //     <ruby>起床<rt>きしょう</rt></ruby>…); 起床/家/出る registry hits.
  { id: "k_n2_0257_s1", jp: "６時起床、７時家を出る。",
    words: [["時", "じ"], ["起床", "きしょう"], ["時", "じ"], ["家", "いえ"], ["出る", "でる"]] },
];

// NOT tagged this sample (kept for report):
//  k_n2_0008_s1 (改): 奴等/多く readings not derivable from data (奴 kun やつ
//    exists but 奴等 compound + 等 suffix ら unverifiable; 多く from 多い
//    requires く-noun derivation — borderline) — skip, list for owner.
//  k_n2_0140_s1 (測): ６月２２日 digit readings ambiguous — skip.
//  k_n2_0195_s2 (複): 閃き/素晴らしい/生み出した unverifiable (閃 char absent
//    from all kanji lists; compounds absent from registry) — skip, list.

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

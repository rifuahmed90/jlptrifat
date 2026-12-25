/* Step 14 (ক): derive Life track domain tags from EXISTING compiled data only.
   Run: node scripts/apply-step14-life-tags.js
   No new words, readings or meanings are invented: a word joins a domain only
   via its existing situation/topic tags or by being an exact existing word in
   the verified seed list. Sentences join via containing one of those exact
   existing domain words. Output: reference/life-domains.json */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const noop = () => {};
const ctx = {
  console,
  setTimeout: noop,
  clearTimeout: noop,
  setInterval: () => 123,
  clearInterval: noop,
  window: { scrollTo: noop, print: noop, focus: noop, addEventListener: noop },
  document: {
    getElementById: () => ({
      dataset: {},
      classList: { toggle: noop, remove: noop, add: noop },
      style: {},
      innerHTML: "",
      addEventListener: noop,
      setAttribute: noop,
      removeAttribute: noop,
      querySelector: () => null,
      querySelectorAll: () => [],
    }),
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: noop,
    body: { classList: { toggle: noop, remove: noop, add: noop } },
  },
  localStorage: { getItem: () => null, setItem: noop },
  navigator: {},
  location: { protocol: "http:" },
  speakJapanese: noop,
};
vm.createContext(ctx);
ctx.globalThis = ctx;
for (const f of ["js/data-core.js", "js/kanji-extra-loader.js", "js/views.js", "js/app.js"]) {
  vm.runInContext(read(f), ctx);
}
vm.runInContext(read("js/data-vocab.js"), ctx);
vm.runInContext("VocabDataLoader.mergeChunk(VOCAB_CHUNK)", ctx);
vm.runInContext(read("js/data-kanji-extra.js"), ctx);
vm.runInContext("KanjiDataLoader.mergeExtra(KANJI_EXTRA)", ctx);

const allWords = vm.runInContext("Object.values(VOCAB)", ctx);
const allKanji = vm.runInContext("KANJI", ctx);
const allExamples = allKanji.flatMap((k) => (k.examples || []).map((e, i) => ({ key: `${k.id}::${i}`, ...e })));
const wordSet = new Set(allWords.map((w) => w.word));
const exampleIds = new Set(allExamples.map((e) => e.key));
const IS_KANJI = (ch) => /[\u3400-\u9fff]/.test(ch);

/* Existing situation/topic tags + exact word seeds that exist verbatim in VOCAB. */
const DOMAINS = [
  {
    id: "shop",
    bn: "দোকান / কেনাকাটা",
    hintBn: "দোকানে কেনাকাটা, দাম ও পেমেন্ট",
    situations: ["shop", "money"],
    topics: ["money_shopping"],
    seeds: ["買い物", "買う", "売る", "売り出し", "店員", "店", "値段", "価格", "値引き", "割引", "セール", "袋", "財布", "レシート", "お釣り", "クレジットカード", "領収書", "商品", "品物", "購買", "小売", "卸売", "サービス", "ポイント", "千円", "万円", "一円", "百円", "代金", "料金", "支払い", "お金", "棚", "レジ", "カード", "金銭"],
  },
  {
    id: "hospital",
    bn: "হাসপাতাল / ক্লিনিক",
    hintBn: "অসুস্থতা, ডাক্তার ও ওষুধ",
    situations: ["hospital"],
    topics: ["health_feelings"],
    seeds: ["病院", "医院", "診察", "診療", "受付", "予約", "薬局", "薬", "処方箋", "注射", "体温", "風邪", "痛い", "痛む", "患者", "看護師", "看護", "医者", "医師", "治療", "手術", "病気", "具合", "健康診断", "保証書", "救急", "入院", "退院", "検温", "熱い"],
  },
  {
    id: "bank_post",
    bn: "ব্যাংক / পোস্ট অফিস",
    hintBn: "টাকা, চিঠি ও পার্সেল",
    situations: ["economics"],
    topics: [],
    seeds: ["銀行", "郵便局", "郵便", "口座", "振込", "現金", "預ける", "預金", "引出し", "両替", "切手", "小切手", "封筒", "小包", "配達", "宛名", "ポスト", "通帳", "為替", "送金", "手数料", "住所"],
  },
  {
    id: "work",
    bn: "কাজ / ইন্টারভিউ",
    hintBn: "অফিস, চাকরি ও মিটিং",
    situations: ["job"],
    topics: ["work"],
    seeds: ["面接", "履歴書", "給料", "勤める", "勤務", "会社", "上司", "同僚", "契約", "残業", "休暇", "有給", "採用", "仕事", "職場", "出張", "昇進", "辞職", "働く", "社員", "職員", "課長", "部長", "経営", "業務", "打ち合わせ", "会議", "退職", "就職", "アルバイト", "福利厚生"],
  },
  {
    id: "transport",
    bn: "যাতায়াত",
    hintBn: "ট্রেন, বাস, স্টেশন ও রাস্তা",
    situations: ["station"],
    topics: ["transport"],
    seeds: ["駅", "電車", "バス", "切符", "定期券", "乗る", "降りる", "乗換", "時刻表", "遅延", "渋滞", "タクシー", "空港", "飛行機", "案内", "出口", "改札", "運賃", "路線", "列車", "新幹線", "地下鉄", "乗車", "下車", "停車", "運転", "自転車", "乗り物", "交通"],
  },
  {
    id: "housing",
    bn: "বাসা / ডর্ম",
    hintBn: "বাড়ি, ঘর ও দৈনন্দিন কাজ",
    situations: ["home"],
    topics: [],
    seeds: ["家賃", "部屋", "寮", "管理人", "鍵", "掃除", "洗濯", "冷蔵庫", "電気", "水道", "引越し", "家具", "大家", "家主", "光熱費", "ゴミ出し", "契約書", "庭", "扉", "窓", "床", "壁", "台所", "風呂", "トイレ", "寝室", "リビング", "アパート", "マンション", "賃貸", "家屋", "住む", "居住", "家出", "家計"],
  },
  {
    id: "government",
    bn: "সরকারি কাগজ",
    hintBn: "আবেদন, নথি ও সরকারি অফিস",
    situations: ["politics", "society"],
    topics: [],
    seeds: ["役所", "市役所", "区役所", "住民票", "申請", "届け出", "届ける", "証明書", "証明", "パスポート", "ビザ", "税金", "年金", "保険", "書類", "記入", "署名", "印鑑", "添付", "受付", "番号", "戸籍", "許可", "認可", "登録", "裁判", "警察", "税務署", "行政", "法律"],
  },
];

const domains = [];
const wordDomainMap = {};
const exampleDomainMap = {};
let droppedSeeds = 0;

for (const def of DOMAINS) {
  const sit = new Set(def.situations);
  const topic = new Set(def.topics);
  const seeds = def.seeds.filter((s) => wordSet.has(s));
  droppedSeeds += def.seeds.length - seeds.length;
  const seedSet = new Set(seeds);

  const matchedWords = allWords.filter((w) =>
    (w.situations || []).some((s) => sit.has(s)) ||
    (w.topics || []).some((t) => topic.has(t)) ||
    seedSet.has(w.word)
  );
  const matchedExamples = allExamples.filter((e) =>
    seeds.some((s) => String(e.japanese || "").includes(s))
  );

  const wordIds = matchedWords.map((w) => w.id);
  const exampleIds = matchedExamples.map((e) => e.key);
  const kanjiSet = new Set();
  for (const w of matchedWords) {
    for (const ch of [...String(w.word || "")]) if (IS_KANJI(ch)) kanjiSet.add(ch);
  }

  for (const id of wordIds) {
    if (!wordDomainMap[id]) wordDomainMap[id] = [];
    wordDomainMap[id].push(def.id);
  }
  for (const id of exampleIds) {
    if (!exampleDomainMap[id]) exampleDomainMap[id] = [];
    exampleDomainMap[id].push(def.id);
  }

  domains.push({
    id: def.id,
    bn: def.bn,
    hintBn: def.hintBn,
    situations: def.situations,
    topics: def.topics,
    seeds,
    wordIds,
    exampleIds,
    kanji: [...kanjiSet].sort(),
  });
}

/* Validation: never emit an id that is not present in existing compiled data. */
for (const d of domains) {
  for (const id of d.wordIds) {
    if (!allWords.some((w) => w.id === id)) throw new Error(`Unknown word id ${id} in ${d.id}`);
  }
  for (const id of d.exampleIds) {
    if (!exampleIds.has(id)) throw new Error(`Unknown example id ${id} in ${d.id}`);
  }
}
const out = {
  generatedBy: "scripts/apply-step14-life-tags.js",
  source: "compiled VOCAB + KANJI examples (existing situation/topic tags + exact existing words only)",
  domains,
  wordDomainMap,
  exampleDomainMap,
};
const outPath = path.join(ROOT, "reference", "life-domains.json");
fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");

console.log("Before: 0 Life domain tags in compiled data");
console.log(`Dropped non-existent seeds: ${droppedSeeds}`);
for (const d of domains) {
  console.log(`${d.id.padEnd(11)} | words ${String(d.wordIds.length).padStart(3)} | sentences ${String(d.exampleIds.length).padStart(3)} | kanji ${String(d.kanji.length).padStart(3)} | seeds ${d.seeds.length}`);
}
console.log(`Tagged words: ${Object.keys(wordDomainMap).length} | Tagged sentences: ${Object.keys(exampleDomainMap).length}`);
console.log(`Wrote ${path.relative(ROOT, outPath)}`);

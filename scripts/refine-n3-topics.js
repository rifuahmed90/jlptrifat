/* N3 টপিক রিফাইন:
   যেসব N3 vocab লিংক এখন শুধু "daily_life" → N3-এর ৬টা abstract টপিকে
   (politics/emotion/science/economics/culture/society) উন্নত করা,
   যাতে situation filter এ N3-এর আসল theme ধরা পড়ে।
   ইতিমধ্যে specific (news/job/money/...) লিংক ছোঁয়া হয় না — শুধু daily_life-এর মধ্যে।

   Regex নীতি:
   - jp stems  → substring match (কাঞ্জি/কানজি stem)
   - en words  → word-boundary match (\b…\b), তাই "art" "part"/"painting"-এ fallback করে না
   Run:  node scripts/refine-n3-topics.js            (ফাইল লেখে)
         node scripts/refine-n3-topics.js --dry      (শুধু দেখায়, লেখে না) */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const dataPath = path.join(ROOT, "data", "kanji_n3.json");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const registry = Object.fromEntries((data.vocabulary || []).map((w) => [w.id, w]));

/* en word → word-boundary regex (escape + \b) */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function topicRegex(t) {
  const jp = t.jp.map((s) => esc(s)).join("|");
  const en = t.en.map((w) => "\\b" + esc(w) + "\\b").join("|");
  return new RegExp(jp + "|" + en, "i");
}

const TOPICS = [
  {
    id: "politics",
    label: "রাজনীতি / বিচারে",
    jp: ["政治", "政府", "首相", "大臣", "議会", "議員", "憲法", "法案", "投票", "外交", "国連", "政党", "政策", "裁判", "判決", "逮捕", "犯罪", "犯人", "刑罰", "起訴", "罪", "行政"],
    en: ["politics", "government", "election", "prime minister", "minister", "constitution", "diplomat", "parliament", "trial", "crime", "criminal", "arrest", "convict", "legislat", "judge", "judicial"],
  },
  {
    id: "emotion",
    label: "আবেগ / অনুভূতিতে",
    jp: ["感情", "気持ち", "期待", "信頼", "感謝", "愛情", "失望", "不満", "満足", "喜び", "悲しみ", "恐怖", "不安", "寂し", "懐かし", "驚き", "恥ずかし", "怒り", "同情", "感動", "希望", "望み", "疑う", "愛"],
    en: ["emotion", "feeling", "hope", "gratitude", "love", "disappoint", "dissatisf", "satisfy", "joy", "sorrow", "fear", "anxiety", "loneliness", "surpris", "shame", "anger", "sympathy", "sentiment", "expect", "expectation", "admiration"],
  },
  {
    id: "science",
    label: "বিজ্ঞান / গবেষণায়",
    jp: ["科学", "研究", "実験", "化学", "物理", "生物", "宇宙", "地球", "発見", "理論"],
    en: ["science", "research", "experiment", "chemist", "physics", "biology", "space", "universe", "discovery", "theor", "data"],
  },
  {
    id: "economics",
    label: "অর্থনীতিতে",
    jp: ["経済", "支出", "予算", "収入", "利益", "経費", "貿易", "投資", "金融", "物価", "景気", "不況", "収益", "経済"],
    en: ["economy", "economics", "expenditure", "spending", "budget", "income", "profit", "revenue", "trade", "invest", "finance", "inflation", "recession", "price", "economic"],
  },
  {
    id: "culture",
    label: "সংস্কৃতি / শিল্পে",
    jp: ["文化", "伝統", "芸術", "音楽", "絵画", "彫刻", "建築", "民俗", "演奏", "作曲"],
    en: ["culture", "cultural", "tradition", "art", "music", "painting", "sculpture", "architecture", "folk", "museum", "gallery", "artwork"],
  },
  {
    id: "society",
    label: "সমাজ / সংগঠনে",
    jp: ["社会", "制度", "組織", "住民", "都市", "地域", "環境", "問題", "意識", "国民", "住宅"],
    en: ["society", "social", "system", "organization", "resident", "citizen", "community", "urban", "regional", "environment", "issue", "institution", "awareness", "housing"],
  },
];

const compiled = TOPICS.map((t) => ({ ...t, re: topicRegex(t) }));

function hay(w) {
  return `${w.word} ${w.reading || ""} ${w.meaning_en || w.meaning || ""} ${w.meaning_bn || ""}`.toLowerCase();
}
function matchTopic(w) {
  const h = hay(w);
  for (const t of compiled) if (t.re.test(h)) return t;
  return null;
}

const DRY = process.argv.includes("--dry");
const changes = [];
for (const k of data.kanji) {
  for (const l of k.vocabulary || []) {
    const tags = l.situation_tags || [];
    if (!(tags.length === 1 && tags[0] === "daily_life")) continue; // শুধু daily_life-এর মধ্যে
    const w = registry[l.id];
    if (!w) continue;
    const t = matchTopic(w);
    if (!t) continue;
    changes.push({ char: k.character, word: w.word, reading: w.reading, from: "daily_life", to: t.id });
    if (!DRY) {
      l.situation_tags = [t.id];
      l.situation_bn = t.label;
    }
  }
}

if (DRY) {
  const byTopic = {};
  for (const c of changes) (byTopic[c.to] = byTopic[c.to] || []).push(`${c.word}(${c.reading || "?"})`);
  for (const t of TOPICS) if (byTopic[t.id]) console.log(`\n## ${t.id}  (${byTopic[t.id].length})\n  ${byTopic[t.id].join(", ")}`);
  console.log(`\n[mock] ${changes.length} টি লিংক daily_life → specific হবে (dry: কিছুই লেখা হয়নি)`);
} else {
  fs.mkdirSync(path.join(ROOT, "data", "backup"), { recursive: true });
  fs.copyFileSync(dataPath, path.join(ROOT, "data", "backup", "kanji_n3.pre-refine-topics.json"));
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n");
  const byTopic = {};
  for (const c of changes) byTopic[c.to] = (byTopic[c.to] || 0) + 1;
  console.log(`রিলেখিত: ${changes.length} টি daily_life → specific`);
  for (const t of TOPICS) if (byTopic[t.id]) console.log(`  ${t.id}: ${byTopic[t.id]}`);
  console.log("backup: data/backup/kanji_n3.pre-refine-topics.json");
}

/* N3 ফাঁক পূরণ:
   ১) যেসব কাঞ্জিতে vocabulary ref নেই → রেজিস্ট্রি থেকে অক্ষর-মিলিয়ে স্বয়ংক্রিয় লিংক
   ২) খালি situation_tags → word-এর অর্থ থেকে deterministic টপিক ম্যাপিং
   Run: node scripts/fill-n3-situations.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const dataPath = path.join(ROOT, "data", "kanji_n3.json");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const registry = Object.fromEntries((data.vocabulary || []).map((w) => [w.id, w]));

/* ক্রস-লেভেল রেজিস্ট্রি (N5+N4) — কাঞ্জি অক্ষরের শব্দ ওখানেও খোঁজা হয় */
const crossRegistry = [];
for (const lv of ["n5", "n4"]) {
  const p = path.join(ROOT, "data", `kanji_${lv}.json`);
  if (fs.existsSync(p)) crossRegistry.push(...JSON.parse(fs.readFileSync(p, "utf8")).vocabulary || []);
}
for (const w of crossRegistry) if (!registry[w.id]) registry[w.id] = w;

/* topic rules: [regex (word|reading|meaning_en|meaning_bn এর বিরুদ্ধে), tags, bn label] */
const RULES = [
  [/駅|乗り換え|電車|列車|急行|各停|改札|切符|時刻表|station|railway|train|bus stop|transfer|ticket|timetable|commut|platform|গাড়ি|ট্রেন|স্টেশন|যাতায়াত/, ["station", "travel"], "স্টেশন / যাতায়াতে"],
  [/飛行機|空港|旅行|観光|旅|ホテル|海外|abroad|travel|tour|trip|hotel|airport|flight|ভ্রমণ/, ["travel"], "ভ্রমণে"],
  [/値段|料金|費用|価格|支払|給料|賃金|貯金|税|預金|両替|売り上げ|cost|price|payment|pay|salary|fee|money|cash|tax|saving|rent|charge|টাকা|বেতন|মূল্য|খরচ|দাম/, ["money"], "টাকা-পয়সায়"],
  [/買い物|購入|販売|売る|買う|shop|store|purchase|shopping|buy|sell|দোকান|কেনা|বিক্রি/, ["shop"], "দোকানে"],
  [/食事|料理|注文|メニュー|昼食|夕食|朝食|喫茶|レストラン|味|感覚で味|dish|meal|cook|taste|menu|restaurant|coffee|tea|lunch|dinner|breakfast|order|খাবার|রান্না|স্বাদ/, ["restaurant"], "খাবারে"],
  [/病院|医者|診察|治療|薬|怪我|病気|健康|診る|hospital|clinic|doctor|medicine|injury|sick|illness|health|treat|হাসপাতাল|ডাক্তার|অসুখ|স্বাস্থ্য|চিকিৎসা/, ["hospital"], "হাসপাতালে / স্বাস্থ্যে"],
  [/学校|授業|先生|学生|勉強|宿題|授業|学校|class|school|lesson|teacher|student|study|homework|ক্লাস|স্কুল|পড়াশোনা|শিক্ষক/, ["school"], "পড়াশোনায়"],
  [/試験|テスト|合格|受験|答案|exam|test|entrance|合格|পরীক্ষা|ভর্তি/, ["exam"], "পরীক্ষায়"],
  [/会社|仕事|社員|上司|面接|部長|職|労働|契約|会議|出勤|office|company|business|work|employee|manager|interview|meeting|contract|conference|অফিস|কাজ|ব্যবসা|সাক্ষাৎকার/, ["job"], "অফিস / কাজে"],
  [/天気|天候|気温|雨|風|嵐|雪|季節|台風|晴れ|weather|climate|rain|wind|storm|temperature|season|typhoon|আবহাওয়া|ঋতু|বৃষ্টি|ঝড়/, ["nature"], "প্রকৃতি / আবহাওয়ায়"],
  [/家族|親|父|母|兄|姉|弟|妹|子|息子|娘|grandmother|grandfather|family|parent|child|son|daughter|পরিবার|মা|বাবা|ভাই|বোন|সন্তান/, ["family"], "পরিবারে"],
  [/結婚|婚約|挨拶|友達|彼|彼女|嫁|wedding|marriage|greeting|friend|বন্ধু|বিয়ে|অভ্যর্থনা/, ["family", "daily_life"], "পরিবার-বন্ধুদের মাঝে"],
  [/政府|政治|選挙|法律|条約|経済|政策|社会|事件|事故|災害|洪水|地震|government|politics|election|law|economy|policy|society|accident|disaster|earthquake|news|article|report|খবর|সরকার|অর্থনীতি|দুর্ঘটনা|প্রাকৃতিক/, ["news"], "খবরে / সমাজে"],
  [/年|月|曜日|時間|時刻|日付|歳|世紀|year|month|week|hour|date|age|century|সাল|মাস|সপ্তাহ|ঘণ্টা|বয়স|তারিখ/, ["calendar"], "ক্যালেন্ডার / সময়ে"],
  [/速度|距離|方向|位置|速|遠|近|speed|distance|direction|position|গতি|দূরত্ব|দিক|অবস্থান/, ["daily_life"], "দিক-অবস্থান বর্ণনায়"],
];

function tagsFor(word) {
  const hay = `${word.word} ${word.reading || ""} ${(word.meaning_en || word.meaning || "")} ${(word.meaning_bn || "")}`.toLowerCase();
  for (const [re, tags, bn] of RULES) {
    if (re.test(hay)) return { tags, bn };
  }
  return { tags: ["daily_life"], bn: "দৈনন্দিন কাজে" };
}

let linked = 0, tagged = 0, already = 0;

for (const k of data.kanji) {
  k.vocabulary = k.vocabulary || [];

  /* ১) লিংকহীন কাঞ্জি → রেজিস্ট্রি থেকে অক্ষর-মিলিয়ে শর্ট-সার্কিট শব্দ */
  const existing = new Set(k.vocabulary.map((v) => v.id));
  if (k.vocabulary.length === 0) {
    const matches = [...data.vocabulary || [], ...crossRegistry]
      .filter((w) => w.word && w.word.includes(k.character))
      .sort((a, b) => a.word.length - b.word.length)
      .slice(0, 3);
    for (const m of matches) {
      if (existing.has(m.id)) continue;
      k.vocabulary.push({ id: m.id, situation_tags: [], situation_bn: "" });
      existing.add(m.id);
      linked++;
    }
  }

  /* ২) খালি situation ট্যাগ পূরণ */
  for (const link of k.vocabulary) {
    if (link.situation_tags && link.situation_tags.length && link.situation_bn) { already++; continue; }
    const w = registry[link.id];
    if (!w) continue;
    const { tags, bn } = tagsFor(w);
    link.situation_tags = link.situation_tags && link.situation_tags.length ? link.situation_tags : tags;
    link.situation_bn = link.situation_bn || bn;
    tagged++;
  }
}

fs.mkdirSync(path.join(ROOT, "data", "backup"), { recursive: true });
fs.copyFileSync(dataPath, path.join(ROOT, "data", "backup", "kanji_n3.pre-situations.json"));
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n");

const withVocab = data.kanji.filter((k) => k.vocabulary.length > 0).length;
console.log(`নতুন লিংক=${linked} | ট্যাগ বসানো=${tagged} (আগেই ছিল=${already})`);
console.log(`vocab ref আছে: ${withVocab}/${data.kanji.length} কাঞ্জি`);

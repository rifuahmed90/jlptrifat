/* ব্যাচ-১ (১০০ কাঞ্জি) গল্প + components একবারে apply করে।
   শুধু story_bn ও components বদলে; বাকি সব ফিল্ড অক্ষত।
   Run: node scripts/apply-batch1-stories.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const dataPath = path.join(ROOT, "data", "kanji_n3.json");
const map = require(path.join(ROOT, "tmp-n3-mean", "batch1-data-map.js"));
const original = fs.readFileSync(dataPath, "utf8");
const data = JSON.parse(original);

if (map.length !== 100 || new Set(map.map((m) => m.id)).size !== 100) {
  throw new Error("ব্যাচ-১ ম্যাপে ১০০টা ইউনিক এন্ট্রি নেই");
}
if (original !== JSON.stringify(data, null, 2)) {
  throw new Error("মূল JSON-এর indent অপ্রত্যাশিত — লেখার আগে থামানো হলো");
}

const byId = new Map(data.kanji.map((k) => [k.id, k]));
const NEEDLE = "কাঞ্জিটির মূল রেডিক্যাল হলো";
const beforeTemplates = data.kanji.filter((k) => String(k.story_bn || "").includes(NEEDLE)).length;

let changed = 0;
for (const m of map) {
  const k = byId.get(m.id);
  if (!k) throw new Error(`কাঞ্জি পাওয়া যায়নি: ${m.id}`);
  if (k.character !== m.char) throw new Error(`অক্ষর মেলেনি: ${m.id} ${k.character} !== ${m.char}`);
  if (!m.story_bn || !m.story_bn.trim()) throw new Error(`খালি গল্প: ${m.id}`);
  if (!Array.isArray(m.components) || !m.components.length) throw new Error(`খালি components: ${m.id}`);
  if (Object.keys(m.components[0]).sort().join(",") !== "component,meaning_bn,role_bn") {
    throw new Error(`components স্কিমা মেলেনি: ${m.id}`);
  }
  k.story_bn = m.story_bn;
  k.components = m.components.map((c) => ({
    component: c.component,
    meaning_bn: c.meaning_bn,
    role_bn: c.role_bn,
  }));
  changed++;
}

const after = JSON.stringify(data, null, 2);
/* যাচাই: শুধু story_bn ও components বদলেছে */
const beforeObj = JSON.parse(original);
const afterObj = JSON.parse(after);
const beforeById = new Map(beforeObj.kanji.map((k) => [k.id, k]));
for (const m of map) {
  const before = beforeById.get(m.id);
  const now = byId.get(m.id);
  for (const key of Object.keys(now)) {
    if (key === "story_bn" || key === "components") continue;
    if (JSON.stringify(now[key]) !== JSON.stringify(before[key])) {
      throw new Error(`অননুমোদিত ফিল্ড বদলেছে: ${m.id}.${key}`);
    }
  }
}

fs.writeFileSync(dataPath, after, "utf8");
const afterTemplates = afterObj.kanji.filter((k) => String(k.story_bn || "").includes(NEEDLE)).length;
console.log(`apply করা হয়েছে: ${changed} কাঞ্জি`);
console.log(`টেমপ্লেট গল্প: ${beforeTemplates} → ${afterTemplates}`);
console.log(`মোট কাঞ্জি: ${afterObj.kanji.length}`);

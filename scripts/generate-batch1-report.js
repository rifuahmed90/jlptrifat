/* ব্যাচ-১ রিপোর্ট তৈরি করে: reports/batch1-stories.md */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const map = require(path.join(ROOT, "tmp-n3-mean", "batch1-data-map.js"));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "kanji_n3.json"), "utf8"));
const NEEDLE = "কাঞ্জিটির মূল রেডিক্যাল হলো";
const tpl = data.kanji.filter((k) => String(k.story_bn || "").includes(NEEDLE)).length;
const esc = (s) => String(s).replace(/\|/g, "\\|");
const byId = new Map(data.kanji.map((k) => [k.id, k]));

const lines = [
  "# ব্যাচ-১: N3 গল্প ও components",
  "",
  "- **Commit:** 9da8b96 (push করা হয়নি; auditor যাচাইয়ের পর push হবে)",
  "- **Apply করা:** 100 কাঞ্জি (`k_n3_0012` … `k_n3_0214`; ম্যাপ: `tmp-n3-mean/batch1-data-map.js`)",
  "- **পরিবর্তিত ফিল্ড:** শুধু `story_bn` ও `components` (`meaning_bn`, reading, `id`, vocabulary অক্ষত)",
  `- **টেমপ্লেট গল্প:** 272 → ${tpl} (বাকি ${tpl} ব্যাচ-২/৩-এর জন্য)`,
  `- **মোট N3 কাঞ্জি:** ${data.kanji.length}`,
  "- **Build:** `node scripts/build-data.js` সফল (Kanji 2377, Vocabulary 8325, Radicals 214)",
  "- **Cache v102:** `index.html` (`?v=102`, 7টি) ও `sw.js` (`kanji-dark-v102`)",
  "- **verify-ruby.js:** 3703 চেক, 0 mismatch, 0 parentheses ruby — PASSED",
  "- **verify-build.js:** পূর্ব-বিদ্যমান এরর (`ReferenceError: opts is not defined` in `startQuiz`, HEAD `3d15973`-এও আছে) — এই ডেটা পরিবর্তনের সাথে সম্পর্কহীন",
  "- **নমুনা যাচাইয়ের বিষয়:** গল্পগুলো AI-লেখা mnemonics; মানব যাচাই দরকার (বিশেষত ধ্বনি ও উপাদান-বর্ণনা)",
  "",
  "| id | কাঞ্জি | components | story_bn |",
  "|---|---|---|---|",
];
for (const m of map) {
  const k = byId.get(m.id);
  const comp = k.components.map((c) => `${c.component} (${c.meaning_bn})`).join(" + ");
  lines.push(`| ${m.id} | ${k.character} | ${esc(comp)} | ${esc(k.story_bn)} |`);
}
fs.mkdirSync(path.join(ROOT, "reports"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "reports", "batch1-stories.md"), lines.join("\n") + "\n");
console.log(`report written: ${lines.length} lines | templates: ${tpl} | total kanji: ${data.kanji.length}`);

/* grammar.json সম্পূর্ণ সংস্করণ — OpenJLPT (JMdict-ভেরিফাইড, CC BY-SA) থেকে
   N5–N3 প্যাটার্ন কনভার্ট করে বিদ্যমান এন্ট্রিগুলোর সাথে মার্জ করে।
   বাংলা অর্থ: reference/grammar-bn-*.json ম্যাপ থেকে।
   Run: node scripts/build-grammar-full.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const ours = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "grammar.json"), "utf8"));
const oursArr = Array.isArray(ours) ? ours : ours.grammar || [];

const BN = {
  N5: require(path.join(ROOT, "reference", "grammar-bn-n5.json")),
  N4: require(path.join(ROOT, "reference", "grammar-bn-n4.json")),
  N3: require(path.join(ROOT, "reference", "grammar-bn-n3.json")),
};

/* ফুরিগান মার্কআপ "{私|わたし}は" → ruby HTML + reading + tts */
function toRuby(furi) {
  return String(furi || "").replace(
    /\{([^|{}]*)\|([^{}]*)\}/g,
    (_, base, kana) => `<ruby>${base}<rt>${kana}</rt></ruby>`
  );
}
function toReading(furi) {
  return String(furi || "").replace(/\{([^|{}]*)\|([^{}]*)\}/g, "$2");
}

/* প্যাটার্ন normalize — তুলনার জন্য */
function tokens(pattern) {
  return String(pattern)
    .replace(/（[^）]*）/g, "")
    .split(/[/／、,]\s*/)
    .map((s) => s.replace(/[〜〜〜~\s（）()・…。]/g, "").trim())
    .filter(Boolean);
}

const seen = new Set();
for (const g of oursArr) for (const t of tokens(g.pattern)) seen.add(t);

const out = [...oursArr];
let added = 0, skipped = 0;
const skippedList = [];

for (const lv of ["N5", "N4", "N3"]) {
  const ref = require(path.join(ROOT, "reference", `openjlpt`, `grammar-${lv.toLowerCase()}.json`));
  for (const item of ref) {
    const tk = tokens(item.pattern);
    if (tk.length && tk.every((t) => seen.has(t))) { skipped++; skippedList.push(`${lv}:${item.id}`); continue; }
    for (const t of tk) seen.add(t);
    const meaning_bn = BN[lv][item.id] || "";
    if (!meaning_bn) console.warn(`!! বাংলা অর্থ নেই: ${item.id}`);
    out.push({
      id: `g_ref_${item.id.replace(/[^a-z0-9-]/gi, "_")}`,
      pattern: item.pattern,
      romaji: item.romaji || "",
      level: lv,
      meaning_bn,
      meaningEn: item.meaning || "",
      formation: item.formation || "",
      explanationBn: "",
      explanationEn: item.notes || "",
      tags: item.tags || [],
      examples: (item.examples || []).map((ex, i) => {
        const reading = toReading(ex.furigana) || ex.ja;
        return {
          japanese: ex.ja,
          reading: reading.replace(/\s+/g, " ").trim(),
          ruby: toRuby(ex.furigana) || ex.ja,
          meaning_bn: "",
          meaningEn: ex.en || "",
          tts: reading.replace(/[\s。、]/g, ""),
        };
      }),
    });
    added++;
  }
}

/* লেভেল অনুযায়ী সাজানো: পুরনো (বাংলা-সমৃদ্ধ) এন্ট্রি লেভেল অর্ডারে, তারপর রেফ */
const order = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 };
out.sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9) || a.id.localeCompare(b.id));

fs.mkdirSync(path.join(ROOT, "data", "backup"), { recursive: true });
if (!fs.existsSync(path.join(ROOT, "data", "backup", "grammar.pre-full.json"))) {
  fs.writeFileSync(path.join(ROOT, "data", "backup", "grammar.pre-full.json"), JSON.stringify(oursArr, null, 2));
}
fs.writeFileSync(path.join(ROOT, "data", "grammar.json"), JSON.stringify(out, null, 2) + "\n");

console.log(`মোট=${out.length} | নতুন যোগ=${added} | ডুপ্লিকেট বাদ=${skipped}`);
if (skippedList.length) console.log("বাদ পড়া (আমাদের আগের এন্ট্রিতে আছে):", skippedList.join(", "));

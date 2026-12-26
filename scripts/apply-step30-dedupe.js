/* ধাপ-৩০: N5 shadowed ২৩০ কপি সরানো + N4-ভিত্তিক canonical merge
   Run: node scripts/apply-step30-dedupe.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const p5 = path.join(ROOT, "data", "kanji_n5.json");
const p4 = path.join(ROOT, "data", "kanji_n4.json");
const pb = path.join(ROOT, "scripts", "build-data.js");

const O = (id, bn) => [id, bn];
/* N5 থেকে বাছাইকৃত উন্নত/প্রাকৃতিক বাংলা অর্থ (অনুমোদিত ১০ নমুনাসহ); বাকি অর্থ-পার্থক্যে N4 ভিত্তি */
const OVERRIDES = new Map([
  O("w_n5_0028", "প্রবেশপথ"),
  O("w_n5_0053", "পাতাল রেল / মেট্রো"),
  O("w_n5_0078", "স্মারক উপহার (ভ্রমণের)"),
  O("w_n5_0142", "অগ্নিকাণ্ড"),
  O("w_n5_0182", "ঠিক দুপুর"),
  O("w_n5_0249", "চেরি ফুল দেখা উৎসব"),
  O("w_n5_0256", "প্রতি সপ্তাহে"),
  O("w_n5_0271", "কী বার?"),
  O("w_n5_0274", "ভবিষ্যৎ"),
  O("w_n5_0281", "রঙিন মাছ, সোনালি মাছ"),
  O("w_n5_0283", "ভাড়া, ফি, মাশুল"),
  O("w_n5_0311", "ক্যান্টিন / খাওয়ার হল"),
  O("w_n5_0342", "পড়ার নিয়ম / উচ্চারণ"),
  O("w_n5_0355", "নীল"),
  O("w_n5_0357", "লাল"),
  O("w_n5_0360", "শরৎকাল"),
  O("w_n5_0361", "খোলা; খুলে যাওয়া"),
  O("w_n5_0380", "বড় ভাই (বিনীত)"),
  O("w_n5_0381", "বড় বোন (নিজের, বিনীত রূপ)"),
  O("w_n5_0392", "হাঁটা"),
  O("w_n5_0402", "ডাক্তার, চিকিৎসক"),
  O("w_n5_0413", "অর্থ, মানে"),
  O("w_n5_0414", "ছোট বোন (নিজের, বিনয়ী)"),
  O("w_n5_0423", "সমুদ্র, সাগর"),
  O("w_n5_0427", "সিনেমা, চলচ্চিত্র"),
  O("w_n5_0453", "একই, সমান"),
  O("w_n5_0460", "গোসল / স্নান"),
  O("w_n5_0469", "সংগীত, গান-বাজনা"),
  O("w_n5_0475", "ফিরে যাওয়া, বাড়ি ফেরা"),
  O("w_n5_0482", "সর্দি, ঠান্ডা লাগা"),
  O("w_n5_0493", "শরীর, দেহ"),
  O("w_n5_0499", "কাঞ্জি, চীনা অক্ষর"),
  O("w_n5_0505", "কফিশপ, চায়ের দোকান"),
  O("w_n5_0512", "শ্রেণিকক্ষ"),
  O("w_n5_0522", "মুখ; খোলা অংশ, প্রবেশমুখ"),
  O("w_n5_0529", "কালো"),
  O("w_n5_0537", "পার্ক, উদ্যান"),
  O("w_n5_0551", "রান্না করা ভাত; খাবার"),
  O("w_n5_0570", "হাঁটাহাঁটি করা, বেড়ানো"),
  O("w_n5_0574", "চাকরি, কাজ"),
  O("w_n5_0585", "ছবি, ফটোগ্রাফ"),
  O("w_n5_0588", "পাঠ; ক্লাসের কাজ"),
  O("w_n5_0589", "বাড়ির কাজ, হোমওয়ার্ক"),
  O("w_n5_0597", "কম, অল্প কয়েকটি"),
  O("w_n5_0599", "অল্প, কিছুটা"),
  O("w_n5_0606", "বসবাস করা, থাকা"),
  O("w_n5_0613", "স্যুট (ব্যবসায়িক পোশাক)"),
  O("w_n5_0638", "ভবন, দালান"),
  O("w_n5_0639", "মজার, আনন্দদায়ক"),
  O("w_n5_0647", "কাছে, নিকটে"),
  O("w_n5_0649", "কাছে, নিকটে"),
  O("w_n5_0651", "বাদামি রঙ"),
  O("w_n5_0684", "প্রাণী / পশু"),
  O("w_n5_0696", "থামা; থেমে যাওয়া"),
  O("w_n5_0715", "মালপত্র, লাগেজ"),
  O("w_n5_0769", "প্রশস্ত; বিস্তৃত"),
  O("w_n5_0775", "পোশাক, জামাকাপড়"),
  O("w_n5_0780", "পুরনো (মানুষের ক্ষেত্রে নয়)"),
  O("w_n5_0782", "বাক্য, রচনা / লেখা"),
  O("w_n5_0786", "ঘর, কামরা"),
  O("w_n5_0806", "শহর, নগর"),
  O("w_n5_0815", "রাস্তা, পথ"),
  O("w_n5_0827", "আবার একবার"),
  O("w_n5_0830", "জিনিস, বস্তু"),
  O("w_n5_0832", "সমস্যা"),
  O("w_n5_0837", "বিকেল, সন্ধ্যা ঘনিয়ে আসা"),
  O("w_n5_0842", "পশ্চিমা ধাঁচের পোশাক"),
  O("w_n5_0853", "বাবা-মা দুজনেই"),
  O("w_n5_0854", "রান্না, খাবার-দাবার"),
]);

const r5 = fs.readFileSync(p5, "utf8"), r4 = fs.readFileSync(p4, "utf8");
const n5 = JSON.parse(r5), n4 = JSON.parse(r4);
const nl5 = r5.endsWith("\n") ? "\n" : "", nl4 = r4.endsWith("\n") ? "\n" : "";
if (r5 !== JSON.stringify(n5, null, 2) + nl5 || r4 !== JSON.stringify(n4, null, 2) + nl4) throw new Error("indent mismatch");
const m5 = new Map(n5.vocabulary.map((v) => [v.id, v]));
const m4 = new Map(n4.vocabulary.map((v) => [v.id, v]));
const shared = [...m5.keys()].filter((id) => m4.has(id));
if (shared.length !== 230) throw new Error("expected 230 shared ids, got " + shared.length);

let mergedMeaning = 0, mergedTopics = 0, mergedType = 0, mergedRuby = 0;
for (const id of shared) {
  const a = m5.get(id), b = m4.get(id);
  if (b.word !== a.word || b.reading !== a.reading) throw new Error("word/reading mismatch: " + id);
  /* ভিত্তি N4; বাছাইকৃত N5 অর্থ */
  if (OVERRIDES.has(id)) { b.meaning_bn = OVERRIDES.get(id); mergedMeaning++; }
  /* topics union: N4 আগে, তারপর N5-এর বাকি */
  const t4 = Array.isArray(b.topics) ? b.topics : [];
  const t5 = Array.isArray(a.topics) ? a.topics : [];
  const union = [...new Set([...t4, ...t5])];
  if (union.length > t4.length) { b.topics = union; mergedTopics++; }
  /* type / part_of_speech ফলব্যাক */
  if (!b.type && a.type) { b.type = a.type; mergedType++; }
  if (!b.part_of_speech && a.part_of_speech) { b.part_of_speech = a.part_of_speech; mergedType++; }
  /* word-level ruby ফলব্যাক */
  if (!(b.word_ruby || "").includes("<ruby>") && (a.word_ruby || "").includes("<ruby>")) { b.word_ruby = a.word_ruby; mergedRuby++; }
}

/* N5 registry থেকে shadowed ২৩০টা সরানো — কোনো কাঞ্জি লিংক স্পর্শ করা হয়নি */
const linksBefore5 = n5.kanji.reduce((s, k) => s + (k.vocabulary || []).length, 0);
const linksBefore4 = n4.kanji.reduce((s, k) => s + (k.vocabulary || []).length, 0);
n5.vocabulary = n5.vocabulary.filter((v) => !m4.has(v.id));
if (n5.vocabulary.length !== 864 - 230) throw new Error("N5 vocab count unexpected");
if (n5.kanji.reduce((s, k) => s + (k.vocabulary || []).length, 0) !== linksBefore5) throw new Error("N5 links changed");
if (n4.kanji.reduce((s, k) => s + (k.vocabulary || []).length, 0) !== linksBefore4) throw new Error("N4 links changed");
/* meta গণনা হালনাগাদ */
n5.meta.unique_word_count = n5.vocabulary.length;
n4.meta.unique_word_count = n4.vocabulary.length;
/* প্রতিটি কাঞ্জি লিংকের id সব লেভেলের সমন্বিত registry-তে আছে কি */
const allIds = new Set();
for (const lv of ["n5", "n4", "n3", "n2", "n1"]) {
  const d = lv === "n5" ? n5 : lv === "n4" ? n4 : JSON.parse(fs.readFileSync(path.join(ROOT, "data", `kanji_${lv}.json`), "utf8"));
  for (const v of d.vocabulary || []) allIds.add(v.id);
}
for (const k of [...n5.kanji, ...n4.kanji]) for (const l of k.vocabulary || []) if (!allIds.has(l.id)) throw new Error("broken link: " + l.id);

fs.writeFileSync(p5, JSON.stringify(n5, null, 2) + nl5, "utf8");
fs.writeFileSync(p4, JSON.stringify(n4, null, 2) + nl4, "utf8");

/* build-data.js-এ ডুপ্লিকেট guard */
const rb = fs.readFileSync(pb, "utf8");
const marker = "const allVocabList = allLevels.flatMap((lvl) => lvl.vocabulary || []);";
if (!rb.includes("/* Duplicate vocab guard")) {
  if (!rb.includes(marker)) throw new Error("build-data marker not found");
  const guard = `/* Duplicate vocab guard: id ও natural key (word+reading) দুটোতেই ডুপ্লিকেট নিষিদ্ধ */
const allVocabList = allLevels.flatMap((lvl) => lvl.vocabulary || []);
{
  const seenIds = new Set();
  const seenWordReading = new Map();
  for (const item of allVocabList) {
    if (seenIds.has(item.id)) throw new Error(\`Duplicate vocab id: \${item.id}\`);
    seenIds.add(item.id);
    const key = \`\${item.word}|\${item.reading || ""}\`;
    if (seenWordReading.has(key)) throw new Error(\`Duplicate vocab (word+reading): \${key} (\${seenWordReading.get(key)} / \${item.id})\`);
    seenWordReading.set(key, item.id);
  }
}`;
  fs.writeFileSync(pb, rb.replace(marker, guard), "utf8");
  console.log("guard added to scripts/build-data.js");
}
console.log(`merge: meaning=${mergedMeaning} topics=${mergedTopics} type/pos=${mergedType} ruby=${mergedRuby}`);
console.log(`N5 vocab ${864} → ${n5.vocabulary.length} | N4 vocab ${n4.vocabulary.length} | links N5=${linksBefore5} N4=${linksBefore4} (অক্ষুণ্ণ)`);

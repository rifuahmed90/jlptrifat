/* ধাপ-২৬ (ব্যাচ-১):
   এক কমান্ডে apply: node scripts/apply-step26-batch1.js
   ১) data/grammar.json — বাকি ২৩৭টি প্যাটার্নের প্রথম ৮০টি (৬৫ N5 + ১৫ N4)-এর explanationBn
      এবং ওই ৮০টির সব উদাহরণের খালি meaning_bn পূরণ (কনটেন্ট: scripts/step26-batch1-content.json)
   ২) js/views.js — CONFUSABLE_GROUPS: ২৯টি ভুল শিরোনামের মধ্যে টিকে থাকা ২৭টি ঠিক,
      ৮টি near-duplicate ছোট গ্রুপ বাদ (বড় গ্রুপ রাখা)
   অন্য কোনো ফিল্ড বদলায় না। */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const BN = /[\u0980-\u09FF]/;
const LATIN = /[A-Za-z]/;

/* ---------- ১. Grammar ---------- */
const grammarPath = path.join(ROOT, "data", "grammar.json");
const grammarText = fs.readFileSync(grammarPath, "utf8");
const grammar = JSON.parse(grammarText);
const before = JSON.parse(grammarText);
const content = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "step26-batch1-content.json"), "utf8"));

const APPROVED = [
  "g_ref_desu", "g_ref_da", "g_ref_amari-nai", "g_ref_ga-aru-ga-iru", "g_ref_dake",
  "g_ref_me", "g_ref_zutsu", "g_ref_kamo-shirenai", "g_ref_bakari-de-naku", "g_ref_dake-de-naku",
];

const countBn = (arr) => arr.filter((g) => BN.test(g.explanationBn || "")).length;
const countEx = (arr, pred) => arr.reduce((s, g) => s + (g.examples || []).filter(pred).length, 0);
const totalEx = (arr) => arr.reduce((s, g) => s + (g.examples || []).length, 0);

const beforeStats = {
  patternsTotal: grammar.length,
  patternsWithBnExplanation: countBn(grammar),
  examplesTotal: totalEx(grammar),
  examplesWithBn: countEx(grammar, (e) => BN.test(e.meaning_bn || "")),
  examplesEmptyBn: countEx(grammar, (e) => !BN.test(e.meaning_bn || "")),
};

/* ধাপ-২৫-এ অনুমোদিত ১০টি নমুনা (হুবহু অনুমোদিত লেখা) আগে বসানো হয় */
if (Object.keys(content.approvedExplanations).length !== 10) throw new Error("অনুমোদিত ব্যাখ্যা ১০টি নয়");
let approvedExFilled = 0;
for (const g of grammar) {
  if (!APPROVED.includes(g.id)) continue;
  const expl = content.approvedExplanations[g.id];
  if (!expl || !BN.test(expl)) throw new Error(`অনুমোদিত ব্যাখ্যা যাচাই ব্যর্থ: ${g.id}`);
  if (g.explanationBn && g.explanationBn.trim()) throw new Error(`explanationBn আগে থেকেই আছে: ${g.id}`);
  g.explanationBn = expl;
  const tr = content.approvedExamples[g.id];
  if (!Array.isArray(tr) || tr.length !== g.examples.length) throw new Error(`উদাহরণ সংখ্যা মেলে না: ${g.id}`);
  g.examples.forEach((e, i) => {
    const s = tr[i];
    if (!s || !BN.test(s) || LATIN.test(s)) throw new Error(`অনুমোদিত অনুবাদ যাচাই ব্যর্থ: ${g.id}[${i}]`);
    if (e.meaning_bn && e.meaning_bn.trim()) throw new Error(`meaning_bn আগে থেকেই আছে: ${g.id}[${i}]`);
    e.meaning_bn = s;
    approvedExFilled++;
  });
}

const todo = grammar.filter((g) => !BN.test(g.explanationBn || ""));
if (todo.length !== 237) throw new Error(`বাকি প্যাটার্ন ২৩৭ হওয়ার কথা, পাওয়া গেল ${todo.length}`);
const batch = todo.slice(0, 80);
const batchIds = batch.map((g) => g.id);
if (Object.keys(content.explanations).length !== 80) throw new Error("explanation সংখ্যা ৮০ নয়");
if (batchIds.some((id) => !(id in content.explanations))) throw new Error("ব্যাচের কোনো id-র ব্যাখ্যা নেই");
if (Object.keys(content.explanations).some((id) => !batchIds.includes(id))) throw new Error("ব্যাচের বাইরের id আছে");

let exFilled = 0;
for (const g of grammar) {
  if (!batchIds.includes(g.id)) continue;
  const expl = content.explanations[g.id];
  if (!expl || !BN.test(expl) || LATIN.test(expl)) throw new Error(`ব্যাখ্যা যাচাই ব্যর্থ: ${g.id}`);
  if (g.explanationBn && g.explanationBn.trim()) throw new Error(`explanationBn আগে থেকেই আছে: ${g.id}`);
  g.explanationBn = expl;

  const tr = content.examples[g.id];
  if (!Array.isArray(tr) || tr.length !== g.examples.length) throw new Error(`উদাহরণ সংখ্যা মেলে না: ${g.id}`);
  g.examples.forEach((e, i) => {
    const s = tr[i];
    if (!s || !BN.test(s) || LATIN.test(s)) throw new Error(`অনুবাদ যাচাই ব্যর্থ: ${g.id}[${i}]`);
    if (e.meaning_bn && e.meaning_bn.trim()) throw new Error(`meaning_bn আগে থেকেই আছে: ${g.id}[${i}]`);
    e.meaning_bn = s;
    exFilled++;
  });
}

/* শুধু নামানো ফিল্ড বদলেছে কি না যাচাই */
for (let i = 0; i < grammar.length; i++) {
  const a = before[i], b = grammar[i];
  const keysA = Object.keys(a), keysB = Object.keys(b);
  if (keysA.join(",") !== keysB.join(",")) throw new Error(`কী বদলেছে: ${a.id}`);
  for (const k of keysA) {
    if (k === "explanationBn" || k === "examples") continue;
    if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) throw new Error(`অন্য ফিল্ড বদলেছে: ${a.id}.${k}`);
  }
  if (a.examples.length !== b.examples.length) throw new Error(`উদাহরণ সংখ্যা বদলেছে: ${a.id}`);
  a.examples.forEach((ea, j) => {
    const eb = b.examples[j];
    if (Object.keys(ea).join(",") !== Object.keys(eb).join(",")) throw new Error(`উদাহরণের কী বদলেছে: ${a.id}[${j}]`);
    for (const k of Object.keys(ea)) {
      if (k === "meaning_bn") continue;
      if (JSON.stringify(ea[k]) !== JSON.stringify(eb[k])) throw new Error(`উদাহরণের অন্য ফিল্ড বদলেছে: ${a.id}[${j}].${k}`);
    }
  });
}

const afterStats = {
  patternsTotal: grammar.length,
  patternsWithBnExplanation: countBn(grammar),
  examplesTotal: totalEx(grammar),
  examplesWithBn: countEx(grammar, (e) => BN.test(e.meaning_bn || "")),
  examplesEmptyBn: countEx(grammar, (e) => !BN.test(e.meaning_bn || "")),
};

if (beforeStats.patternsWithBnExplanation + 90 !== afterStats.patternsWithBnExplanation) throw new Error("ব্যাখ্যা গণনা মিলছে না");
if (beforeStats.examplesEmptyBn - exFilled - approvedExFilled !== afterStats.examplesEmptyBn) throw new Error("উদাহরণ গণনা মিলছে না");

fs.writeFileSync(grammarPath, JSON.stringify(grammar, null, 2) + "\n", "utf8");

/* ---------- ২. Look-Alike ---------- */
const viewsPath = path.join(ROOT, "js", "views.js");
const views = fs.readFileSync(viewsPath, "utf8");
const blockRe = /const CONFUSABLE_GROUPS = \[[\s\S]*?\n\];/;
const m = views.match(blockRe);
if (!m) throw new Error("CONFUSABLE_GROUPS ব্লক পাওয়া যায়নি");
const groups = eval(m[0].replace("const CONFUSABLE_GROUPS =", "").replace(/;$/, ""));
if (groups.length !== 135) throw new Error(`গ্রুপ ১৩৫ হওয়ার কথা, পাওয়া গেল ${groups.length}`);

const MERGE_DROP = [
  "kuchi_nichi_moku_n5",      // ⊂ hi_shiro_hyaku_me
  "hito_ningen_n5",           // ⊂ hito_hairu_hachi
  "migi_hidari_n5",           // ⊂ migi_hidari_ishi
  "ten_ten_hitotsu_n5",       // ⊂ ue_shita_tomaru
  "to_hiraku_n4",             // ⊂ kiku_tou_aida_aku_shimeru
  "kau_bai_n4",               // ⊂ kau_uru_yomu
  "oku_un_michi_tsuu_n4",     // ⊂ michi_tooru_susumu
  "toku_motsu_matsu_n4",      // ⊂ toki_matsu_motsu_toku
];
const TITLE_FIX = {
  dai_tai_inu: "বড়, মোটা, কুকুর ও আকাশ",
  ushi_uma_nen: "গরু, দুপুর, বছর ও অর্ধেক",
  migi_hidari_ishi: "ডান, বাম, পাথর ও নাম",
  tou_dou_n2: "দল ও গোষ্ঠী",
  sensei_sei_umu_n5: "আগে/সামনে ও নাম",
  haha_bobo_n5: "মা ও নারী/মেয়ে",
  ame_kuki_kin_n5: "বৃষ্টি ও দেশ",
  akarui_kisha_n4: "উজ্জ্বল/আলো ও কাগজ",
  shitsu_kashi_n4: "গুণমান ও ধার দেওয়া",
  hajimari_dai_n4: "শুরু ও মঞ্চ/স্ট্যান্ড",
  umi_beach_n3: "বন্দর ও সাঁতার",
  machibiki_bangou_n3: "সুর/তদন্ত ও নম্বর",
  hou_houshiki_n3: "আইন/পদ্ধতি ও অবস্থা/চিঠি",
  kaze_kaze_n3: "সূর্য/আলো ও জাহাজ/নৌকা",
  kyoku_mawari_n3: "গান/সুর ও আসন",
  jisho_tazuneru_n3: "ছেড়ে দেওয়া/শব্দ ও অন্যান্য",
  kemuri_en_n3: "ধোঁয়া ও অন্যান্য",
  hikari_tsuki_n3: "আলো/উজ্জ্বলতা ও সূর্য",
  tomodachi_hanashi_n3: "পৌঁছানো/দক্ষ ও ভিতরে ঢোকা",
  modoru_tasu_n3: "ফিরে আসা ও পড়ে যাওয়া/উল্টানো",
  uchi_soto_n3: "ভিতরে ও অন্যান্য",
  koukai_hanashi_n3: "অন্যান্য ও পৌঁছানো/দক্ষ",
  taku_hako_n3: "বাড়ি ও দপ্তর/ব্যুরো",
  gai_kou_n1: "অনুতাপ ও বিস্ময়",
  san_po_n1: "ফ্রেম ও দোকান",
  michi_tooru_susumu: "রাস্তা, যাতায়াত, এগিয়ে যাওয়া, পাঠানো ও বহন",
  sei_totonoeru: "রাজনীতি, ব্যবস্থাপনা ও সঠিক",
};

/* merge যাচাই: বাদ দেওয়া প্রতিটি গ্রুপের সব কাঞ্জি রাখা গ্রুপে আছে */
const kept = groups.filter((g) => !MERGE_DROP.includes(g.id));
if (kept.length !== 127) throw new Error(`রাখা গ্রুপ ১২৭ হওয়ার কথা, পাওয়া গেল ${kept.length}`);
for (const id of MERGE_DROP) {
  const g = groups.find((x) => x.id === id);
  if (!g) throw new Error(`বাদ দেওয়ার গ্রুপ নেই: ${id}`);
  const superGroup = kept.find((k) => g.chars.every((c) => k.chars.includes(c)));
  if (!superGroup) throw new Error(`বড় গ্রুপ পাওয়া গেল না: ${id}`);
}
let titlesFixed = 0;
const out = kept.map((g) => {
  let title = g.titleBn;
  if (g.id in TITLE_FIX) {
    if (g.titleBn === TITLE_FIX[g.id]) throw new Error(`শিরোনাম আগেই ঠিক: ${g.id}`);
    title = TITLE_FIX[g.id];
    titlesFixed++;
  }
  return { id: g.id, level: g.level, levels: g.levels, titleBn: title, chars: g.chars, tipBn: g.tipBn };
});
if (titlesFixed !== 27) throw new Error(`শিরোনাম বদল ২৭ হওয়ার কথা, হলো ${titlesFixed}`);

const lines = out.map((g) => [
  "  {",
  `    id: ${JSON.stringify(g.id)},`,
  `    level: ${JSON.stringify(g.level)},`,
  `    levels: [${g.levels.map((l) => JSON.stringify(l)).join(", ")}],`,
  `    titleBn: ${JSON.stringify(g.titleBn)},`,
  `    chars: [${g.chars.map((c) => JSON.stringify(c)).join(", ")}],`,
  `    tipBn: ${JSON.stringify(g.tipBn)}`,
  "  },",
].join("\n"));
const newBlock = `const CONFUSABLE_GROUPS = [\n${lines.join("\n")}\n];`;
fs.writeFileSync(viewsPath, views.replace(blockRe, newBlock), "utf8");

console.log(JSON.stringify({
  grammar: {
    before: beforeStats,
    after: afterStats,
    approvedPatterns: APPROVED.length,
    approvedExamples: approvedExFilled,
    batchIds: batchIds.length,
    batchLevels: batch.reduce((o, g) => { o[g.level] = (o[g.level] || 0) + 1; return o; }, {}),
    exFilled,
  },
  lookAlike: {
    groupsBefore: groups.length,
    groupsAfter: out.length,
    mergedAway: MERGE_DROP,
    titlesFixed,
    uniqueCharsBefore: new Set(groups.flatMap((g) => g.chars)).size,
    uniqueCharsAfter: new Set(out.flatMap((g) => g.chars)).size,
  },
}, null, 2));

/* ধাপ-৩১: Radicals (০-কাঞ্জি + #086 灬 অবস্থান), Life track ভুল ফিল্টার/নোট, Kana stroke — এক কমান্ডে apply */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

function patch(file, pairs) {
  const raw = fs.readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  let s = crlf ? raw.replace(/\r\n/g, "\n") : raw;
  for (const [oldStr0, newStr0] of pairs) {
    const oldStr = oldStr0.replace(/\r\n/g, "\n"), newStr = newStr0.replace(/\r\n/g, "\n");
    if (!s.includes(oldStr)) throw new Error(`পাওয়া যায়নি (${file}): ${oldStr.slice(0, 90)}`);
    if (s.split(oldStr).length !== 2) throw new Error(`একাধিক ম্যাচ (${file}): ${oldStr.slice(0, 90)}`);
    s = s.replace(oldStr, newStr);
  }
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, "\r\n") : s, "utf8");
  console.log("patched:", file, pairs.length, "block(s)");
}
function jsonEdit(file, fn) {
  const p = path.join(ROOT, file);
  const raw = fs.readFileSync(p, "utf8");
  const nl = raw.endsWith("\n") ? "\n" : "";
  const obj = JSON.parse(raw);
  if (raw !== JSON.stringify(obj, null, 2) + nl) throw new Error("indent mismatch: " + file);
  fn(obj);
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + nl, "utf8");
  console.log("updated:", file);
}

/* ---------- ১ক) #086 灬 নিচে (ashi) ---------- */
jsonEdit("data/radicals.json", (d) => {
  const r = d.radicals.find((x) => x.number === 86);
  if (!r || r.char !== "火" || r.variant !== "灬") throw new Error("#086 expected 火/灬");
  r.position = "ashi";
});
patch("js/views.js", [
  [
    "70, 72, 74, 75, 78, 85, 86, 90, 91, 93, 94, 96,",
    "70, 72, 74, 75, 78, 85, 90, 91, 93, 94, 96,"
  ],
  ["radicals: [10, 12, 17, 55, 108, 126]", "radicals: [10, 12, 17, 55, 86, 108, 126]"],
  [
`function getRadicalPosition(r) {
  if (!r) return null;
  if (typeof r === "object" && typeof r.position === "string") {`,
`function getRadicalPosition(r) {
  if (!r) return null;
  /* 灬 (রেনগা / নিচের আগুন) সবসময় নিচে বসে */
  if (typeof r === "object" && r.variant === "灬") return BUSHU_POSITIONS.ashi;
  if (typeof r === "object" && typeof r.position === "string") {`
  ],
]);

/* ---------- ১খ) ০-কাঞ্জি র‍্যাডিক্যাল: উপাদান-ভিত্তিক প্রমাণিত লিংক (#90, #97, #193) ---------- */
patch("scripts/build-data.js", [
  [
`/* RADICALS: source is an array of objects`,
`/* COMPONENT GLYPH PASS: ৩টি র‍্যাডিক্যাল (#90 爿, #97 瓜, #193 鬲)-এর নিজস্ব গ্লাইফ
   ডেকের কাঞ্জির components-এ আছে, কিন্তু তাদের radical_info অন্য নম্বরে — সেই প্রমাণিত
   কাঞ্জিগুলো ওই র‍্যাডিক্যালের পরিবারে যোগ করা হয় (কোনো তথ্য উদ্ভাবন নয়)। */
for (const num of [90, 97, 193]) {
  const row = srcRadicals.find((r) => (r.number || 0) === num);
  if (!row) continue;
  const glyphs = [row.char, row.variant].filter(Boolean);
  const list = radicalFamilies.get(num) || [];
  for (const entry of allRichKanji) {
    const hasGlyph = (entry.components || []).some((c) => glyphs.includes(c.component));
    if (hasGlyph && !list.some((k) => k.char === entry.character)) {
      list.push({ char: entry.character, level: entry.jlpt_level || "" });
    }
  }
  radicalFamilies.set(num, list);
}

/* RADICALS: source is an array of objects`
  ],
]);

/* ---------- ২) Life track: ভুল হাসপাতাল ফিল্টার ও ফাঁস নোট ---------- */
const WRONG_HOSPITAL = ["w_n5_0059", "w_n5_0169", "w_n3_1645", "w_n3_0780", "w_n3_0216", "w_n3_0924", "w_n4_0112", "w_n4_0177"];
const LEAKED_LINK_IDS = new Set(["w_n3_1645", "w_n3_0780", "w_n3_0216", "w_n3_0924", "w_n4_0177"]);
jsonEdit("reference/life-domains.json", (d) => {
  for (const id of WRONG_HOSPITAL) {
    const doms = d.wordDomainMap[id];
    if (!doms || !doms.includes("hospital")) throw new Error("wordDomainMap hospital missing: " + id);
    const rest = doms.filter((x) => x !== "hospital");
    if (rest.length) d.wordDomainMap[id] = rest;
    else delete d.wordDomainMap[id];
  }
});
let removedLinks = 0, clearedNotes = 0;
for (const lv of ["n3", "n4"]) {
  jsonEdit(`data/kanji_${lv}.json`, (d) => {
    for (const k of d.kanji) for (const link of k.vocabulary || []) {
      if (!LEAKED_LINK_IDS.has(link.id)) continue;
      if ((link.situation_tags || []).includes("hospital")) {
        link.situation_tags = link.situation_tags.filter((t) => t !== "hospital");
        removedLinks++;
      }
      if (link.situation_bn && /হাসপাতাল|স্বাস্থ্য/.test(link.situation_bn)) {
        link.situation_bn = "";
        clearedNotes++;
      }
    }
  });
}
console.log("life link fixes: hospital tags removed =", removedLinks, "| leaked notes cleared =", clearedNotes);

/* ---------- ৩) Kana: হার্ডকোডেড ভুল stroke সংখ্যা বাদ (উৎসে কানা stroke ডেটা নেই) ---------- */
patch("js/app.js", [
  ['      level: "N5",\n      strokes: 2,\n      options: shuffle([answer, ...distractors]),', '      level: "N5",\n      options: shuffle([answer, ...distractors]),'],
]);
patch("js/views.js", [
  [
    '<span class="level-badge ${q.level}">JLPT ${q.level} · ${strokesText(q.strokes)}</span>',
    '<span class="level-badge ${q.level}">JLPT ${q.level}${q.strokes ? ` · ${strokesText(q.strokes)}` : ""}</span>'
  ],
  [
    '<div class="quiz-meta">JLPT ${q.level} · ${strokesText(q.strokes)} · সঠিক কাঞ্জি রূপ বাছাই করুন</div>',
    '<div class="quiz-meta">JLPT ${q.level}${q.strokes ? ` · ${strokesText(q.strokes)}` : ""} · সঠিক কাঞ্জি রূপ বাছাই করুন</div>'
  ],
]);

/* KANA_DATA-এর সব যুক্তবর্ণে ছোট রূপ আছে কিনা যাচাই */
{
  const src = fs.readFileSync(path.join(ROOT, "js/views.js"), "utf8");
  const i = src.indexOf("const KANA_DATA = "), end = src.indexOf("\n];", i);
  const arr = require("vm").runInNewContext("(" + src.slice(i + "const KANA_DATA = ".length, end + 2).replace(/,\s*\]$/, "\n]") + ")");
  const SMALL_H = "ぁぃぅぇぉゃゅょゎ", SMALL_K = "ァィゥェォャュョヮ";
  const bad = arr.filter((x) => x.group === "yoon" && (!SMALL_H.includes(x.hira.slice(-1)) || !SMALL_K.includes(x.kata.slice(-1))));
  if (bad.length) throw new Error("yoon small kana missing: " + bad.map((x) => x.hira).join(","));
  console.log("KANA_DATA yoon small kana verified:", arr.filter((x) => x.group === "yoon").length, "entries");
}

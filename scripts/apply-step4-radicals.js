/* ধাপ-৪: data/radicals.json-এর ২১৪টি radical সম্পূর্ণ করা
   এক কমান্ডে apply: node scripts/apply-step4-radicals.js
   উৎস: পুরোনো commit b62b9c7:data/radicals.json (char/variant/strokes/reading/romaji/meaningBn)
   + kanji ডেটার radical_name_bn/components-এর সাথে meaning_bn মিলানো
   + নতুন ফিল্ড meaning_en ও position (BUSHU_POSITIONS থেকে, 86/173 একটাই বাছাই) */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");

const radicalsPath = path.join(ROOT, "data", "radicals.json");
const original = fs.readFileSync(radicalsPath, "utf8");
const current = JSON.parse(original);
if (original.replace(/\r\n/g, "\n") !== JSON.stringify(current, null, 2)) {
  throw new Error("মূল radicals.json-এর indent অপ্রত্যাশিত");
}
if (!current.radicals || current.radicals.length !== 214) {
  throw new Error(`radicals সংখ্যা 214 নয়: ${current.radicals && current.radicals.length}`);
}

/* ১) পুরোনো পূর্ণ ডেটা (b62b9c7) থেকে ২১৪টি এন্ট্রি */
const oldRaw = execSync("git show b62b9c7:data/radicals.json", { cwd: ROOT, maxBuffer: 1024 * 1024 * 32 }).toString("utf8");
const oldList = JSON.parse(oldRaw).radicals;
if (!Array.isArray(oldList) || oldList.length !== 214) throw new Error("পুরোনো radicals ডেটা 214 নয়");

/* ২) kanji ডেটা থেকে প্রতি radical number-এর বাংলা অর্থের পরিসংখ্যান */
const kanjiInfo = new Map();
for (const lvl of ["n5", "n4", "n3", "n2", "n1"]) {
  const p = path.join(ROOT, "data", `kanji_${lvl}.json`);
  const d = JSON.parse(fs.readFileSync(p, "utf8"));
  for (const k of d.kanji || []) {
    const ri = k.radical_info;
    if (!ri || !ri.radical_number) continue;
    const n = Number(ri.radical_number);
    if (!kanjiInfo.has(n)) kanjiInfo.set(n, { names: {}, comps: {} });
    const o = kanjiInfo.get(n);
    if (ri.radical_name_bn && ri.radical_name_bn.trim()) {
      const nm = ri.radical_name_bn.trim();
      o.names[nm] = (o.names[nm] || 0) + 1;
    }
    const rad = ri.radical_character;
    const oldEntry = oldList[n - 1] || {};
    for (const c of k.components || []) {
      if (!c.component) continue;
      if (c.component !== rad && c.component !== oldEntry.variant && c.component !== oldEntry.char) continue;
      const m = (c.meaning_bn || "").trim();
      if (m) o.comps[m] = (o.comps[m] || 0) + 1;
    }
  }
}

/* ৩) kanji ডেটার সাথে বাংলা অর্থ মেলানো:
   পুরোনো সরল অর্থ যেখানে kanji ডেটার অর্থের সাথে মেলে/সম্পর্কিত সেখানে রাখা হয়েছে;
   যেখানে অর্থ আলাদা বা একাধিক প্রচলিত অর্থ আছে সেখানে kanji ডেটার পরিভাষা/দুই অর্থ নেওয়া হয়েছে। */
const MEANING_OVERRIDES = {
  20: "জড়িয়ে রাখা",
  29: "আবার / হাত",
  41: "পরিমাপ / ইঞ্চি",
  43: "পঙ্গু পা",
  45: "উঠে আসা চারা",
  54: "লম্বা পা ফেলে হাঁটা",
  68: "দানা মাপার পাত্র",
  74: "চাঁদ / মাংস",
  80: "নিষেধ চিহ্ন",
  81: "পাশাপাশি মেলানো",
  84: "বাতাস / ভাপ",
  89: "মিলিয়ে জোড়া দাগ",
  98: "ছাদের টাইল",
  121: "মাটির পাত্র",
  126: "দাড়ি / গালের লোম",
  127: "লাঙল",
  129: "হাতে ধরা কলম",
  131: "রাজার চাকর",
  134: "ধান ভাঙার উখল",
  153: "দীর্ঘ পশু",
  154: "কড়ি / টাকা",
  165: "দানা আলাদা করা",
  171: "ধরে আনা",
  181: "মাথা / পাতা",
  184: "খাওয়া / খাবার",
  192: "পবিত্র মদের পাত্র",
  200: "আঁশ গাছ",
};

/* ৪) ইংরেজি অর্থ (Kangxi radical-এর প্রচলিত ইংরেজি নাম, সংক্ষিপ্ত) */
const MEANING_EN = {
  1: "one", 2: "line", 3: "dot", 4: "slash", 5: "second", 6: "hook", 7: "two", 8: "lid",
  9: "person", 10: "legs", 11: "enter", 12: "eight", 13: "border", 14: "cover", 15: "ice",
  16: "table", 17: "open box", 18: "knife", 19: "power", 20: "wrap", 21: "spoon", 22: "box",
  23: "hiding enclosure", 24: "ten", 25: "divination", 26: "seal", 27: "cliff", 28: "private",
  29: "again", 30: "mouth", 31: "enclosure", 32: "earth", 33: "scholar", 34: "go slowly",
  35: "go slowly", 36: "evening", 37: "big", 38: "woman", 39: "child", 40: "roof", 41: "inch",
  42: "small", 43: "lame", 44: "corpse", 45: "sprout", 46: "mountain", 47: "river", 48: "work",
  49: "self", 50: "cloth", 51: "dry", 52: "short thread", 53: "shelter", 54: "long stride",
  55: "two hands", 56: "shoot", 57: "bow", 58: "snout", 59: "bristle", 60: "step", 61: "heart",
  62: "halberd", 63: "door", 64: "hand", 65: "branch", 66: "rap", 67: "script", 68: "dipper",
  69: "axe", 70: "square", 71: "not", 72: "sun", 73: "say", 74: "moon", 75: "tree", 76: "lack",
  77: "stop", 78: "death", 79: "weapon", 80: "do not", 81: "compare", 82: "fur", 83: "clan",
  84: "steam", 85: "water", 86: "fire", 87: "claw", 88: "father", 89: "double x", 90: "half tree trunk",
  91: "slice", 92: "fang", 93: "cow", 94: "dog", 95: "dark", 96: "jade", 97: "melon", 98: "tile",
  99: "sweet", 100: "life", 101: "use", 102: "field", 103: "bolt of cloth", 104: "sickness",
  105: "dotted tent", 106: "white", 107: "skin", 108: "dish", 109: "eye", 110: "spear", 111: "arrow",
  112: "stone", 113: "spirit", 114: "track", 115: "grain", 116: "cave", 117: "stand", 118: "bamboo",
  119: "rice", 120: "silk", 121: "jar", 122: "net", 123: "sheep", 124: "feather", 125: "old",
  126: "and", 127: "plow", 128: "ear", 129: "brush", 130: "meat", 131: "minister", 132: "self",
  133: "arrive", 134: "mortar", 135: "tongue", 136: "oppose", 137: "boat", 138: "stopping",
  139: "color", 140: "grass", 141: "tiger", 142: "insect", 143: "blood", 144: "walk", 145: "clothes",
  146: "cover", 147: "see", 148: "horn", 149: "speech", 150: "valley", 151: "bean", 152: "pig",
  153: "badger", 154: "shell", 155: "red", 156: "run", 157: "foot", 158: "body", 159: "cart",
  160: "bitter", 161: "morning", 162: "walk", 163: "city", 164: "wine", 165: "distinguish",
  166: "village", 167: "metal", 168: "long", 169: "gate", 170: "mound", 171: "slave",
  172: "short-tailed bird", 173: "rain", 174: "blue", 175: "wrong", 176: "face", 177: "leather",
  178: "tanned leather", 179: "leek", 180: "sound", 181: "leaf", 182: "wind", 183: "fly",
  184: "eat", 185: "head", 186: "fragrant", 187: "horse", 188: "bone", 189: "tall", 190: "hair",
  191: "fight", 192: "sacrificial wine", 193: "cauldron", 194: "ghost", 195: "fish", 196: "bird",
  197: "salt", 198: "deer", 199: "wheat", 200: "hemp", 201: "yellow", 202: "millet", 203: "black",
  204: "embroidery", 205: "frog", 206: "tripod", 207: "drum", 208: "rat", 209: "nose", 210: "even",
  211: "tooth", 212: "dragon", 213: "turtle", 214: "flute",
};

/* ৫) জাপানি আকার: পুরোনো ডেটার সরলীকৃত/চীনা রূপ বাদ
   - 120 糸-এর variant ছিল 纟 (সরলীকৃত) → বাদ
   - 149 言-এর variant ছিল 訁 (কাঞ্জি components-এ ব্যবহৃত হয় না) → বাদ
   - 157 足-এর variant ছিল ⻊ (সরলীকৃত রূপ) → বাদ
   - 167 金-এর variant ছিল 钅 (সরলীকৃত) → বাদ
   - 211-এ char/variant উল্টো ছিল (char 歯, variant 齒, strokes 15 = 齒-এর) → char 齒, variant 歯 */
const VARIANT_FIX = { 120: "", 149: "", 157: "", 167: "" };
const CHAR_SWAP = { 211: { char: "齒", variant: "歯" } };

/* ৬) BUSHU_POSITIONS থেকে radical number → position */
const viewsSrc = fs.readFileSync(path.join(ROOT, "js", "views.js"), "utf8");
const bm = viewsSrc.match(/const BUSHU_POSITIONS = \{[\s\S]*?\n\};/);
if (!bm) throw new Error("BUSHU_POSITIONS পাওয়া যায়নি");
const posByNumber = new Map();
const posRe = /(\w+):\s*\{[\s\S]*?radicals:\s*\[([^\]]*)\]/g;
let pm;
while ((pm = posRe.exec(bm[0]))) {
  const id = pm[1];
  for (const n of pm[2].split(",").map((x) => Number(x.trim())).filter(Boolean)) {
    if (!posByNumber.has(n)) posByNumber.set(n, []);
    posByNumber.get(n).push(id);
  }
}
const DUP_FIX = { 86: "hen", 173: "kanmuri" }; // যাচাই: 86 火 → বামপাশে (hen), 173 雨 → মাথায় (kanmuri)
for (const [n, ids] of posByNumber) {
  if (ids.length > 1 && !DUP_FIX[n]) throw new Error(`অপ্রত্যাশিত ডুপ্লিকেট position: ${n} → ${ids.join(",")}`);
}
function positionFor(n) {
  if (DUP_FIX[n]) return DUP_FIX[n];
  const ids = posByNumber.get(n);
  return ids && ids.length ? ids[0] : "single";
}

/* ৭) নতুন radicals তালিকা */
const SIMPLIFIED = /[纟钅饣讠车马鸟龙贝见页风飞鱼齿门开关云东乐长书写军农华协单卖卢卤卧卫]/;
const radicals = oldList.map((o) => {
  const n = o.number;
  let char = o.char;
  let variant = o.variant;
  if (CHAR_SWAP[n]) { char = CHAR_SWAP[n].char; variant = CHAR_SWAP[n].variant; }
  if (Object.prototype.hasOwnProperty.call(VARIANT_FIX, n)) variant = VARIANT_FIX[n];
  const meaning_bn = MEANING_OVERRIDES[n] || o.meaningBn;
  const meaning_en = MEANING_EN[n];
  const position = positionFor(n);
  if (!char || !meaning_bn || !meaning_en || !position) throw new Error(`খালি ফিল্ড: #${n}`);
  if (!(Number(o.strokes) > 0)) throw new Error(`strokes নেই: #${n}`);
  if (!o.reading || !o.romaji) throw new Error(`reading/romaji নেই: #${n}`);
  if (SIMPLIFIED.test(char) || SIMPLIFIED.test(variant)) throw new Error(`সরলীকৃত অক্ষর: #${n} ${char} ${variant}`);
  return {
    number: n,
    char,
    variant,
    strokes: Number(o.strokes),
    reading: o.reading,
    romaji: o.romaji,
    meaning_bn,
    meaning_en,
    position,
  };
});

/* ৮) যাচাই */
if (radicals.length !== 214) throw new Error("214 নয়");
for (const r of radicals) {
  if (!r.char || !r.meaning_bn || !r.meaning_en || !r.position || !r.reading || !r.romaji || !(r.strokes > 0)) {
    throw new Error(`অসম্পূর্ণ এন্ট্রি: #${r.number}`);
  }
}
const out = {
  meta: { ...current.meta, version: current.meta && current.meta.version ? current.meta.version : "1.0", updated: new Date().toISOString() },
  radicals,
};
fs.writeFileSync(radicalsPath, JSON.stringify(out, null, 2), "utf8");

const posCounts = {};
const variantCount = radicals.filter((r) => r.variant).length;
for (const r of radicals) posCounts[r.position] = (posCounts[r.position] || 0) + 1;
console.log(JSON.stringify({
  total: radicals.length,
  filled: {
    char: radicals.filter((r) => r.char).length,
    variant: variantCount,
    strokes: radicals.filter((r) => r.strokes > 0).length,
    reading: radicals.filter((r) => r.reading).length,
    romaji: radicals.filter((r) => r.romaji).length,
    meaning_bn: radicals.filter((r) => r.meaning_bn).length,
    meaning_en: radicals.filter((r) => r.meaning_en).length,
    position: radicals.filter((r) => r.position).length,
  },
  variantEmpty: radicals.length - variantCount,
  positionCounts: posCounts,
  meaningChangedFromOld: radicals.filter((r) => r.meaning_bn !== oldList[r.number - 1].meaningBn).length,
}, null, 2));

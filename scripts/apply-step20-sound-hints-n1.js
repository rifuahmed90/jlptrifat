/* Step 20: Append approved sound-hint lines to story_bn for the 6 approved
   N1 kanji only. Kana is derived at runtime from the exact overlap between the
   kanji's on_reading and the sound component's own on_reading in data — never guessed.
   Only `story_bn` changes (append-only: original text preserved verbatim at the start).
   Run once: node scripts/apply-step20-sound-hints-n1.js */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

// id -> { comp, bnSound, posFromRole, evidenceType }
// All 6 are from the approved Step 20 sample (N1 only).
const APPROVED = {
  k_n1_0215: { comp: "甫", bnSound: "হো", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n1_0223: { comp: "分", bnSound: "ফুন", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n1_0299: { comp: "正", bnSound: "শোউ", posFromRole: "ভিতরে", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n1_0301: { comp: "中", bnSound: "চুউ", posFromRole: "উপরে", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n1_0311: { comp: "成", bnSound: "সেই", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n1_0337: { comp: "交", bnSound: "কোউ", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
};

const POS_MAP = {
  "ডান অংশ": "ডানপাশের অংশ",
  "নিচের অংশ": "নিচের অংশ",
  "বাইরের অংশ": "বাইরের অংশ",
  "বাম অংশ": "বাঁয়ের অংশ",
  "ভিতরে": "ভিতরে",
  "উপরে": "উপরে",
};

const onReadings = (k) => String(k.on_reading || "").split(/[,、]\s*/).map((s) => s.trim()).filter(Boolean);

/* position must be stated at the start of role_bn as a whole phrase (word boundary) */
function roleStartsWithPosition(role, pos) {
  const r = String(role || "").trim();
  if (r === pos) return true;
  if (!r.startsWith(pos)) return false;
  return /[\s—–\-:(),।]/.test(r.charAt(pos.length));
}

const allKanjiByChar = new Map();
for (const lv of ["n5", "n4", "n3", "n2", "n1"]) {
  for (const k of JSON.parse(fs.readFileSync(path.join(ROOT, "data", `kanji_${lv}.json`), "utf8")).kanji) {
    if (!allKanjiByChar.has(k.character)) allKanjiByChar.set(k.character, k);
  }
}

const summary = { before: {}, after: {}, added: [] };
const planned = [];

const fileName = "kanji_n1.json";
const filePath = path.join(ROOT, "data", fileName);
const rawText = fs.readFileSync(filePath, "utf8");
const parsed = JSON.parse(rawText);
const trailingNewline = rawText.endsWith("\n") ? "\n" : "";
if (JSON.stringify(parsed, null, 2) + trailingNewline !== rawText) {
  throw new Error(`Byte-exact 2-space serialization check failed for ${fileName}`);
}
const beforeCopy = JSON.parse(rawText);

summary.before[fileName] = {
  total: parsed.kanji.length,
  withDhoniWord: parsed.kanji.filter((k) => (k.story_bn || "").includes("ধ্বনি")).length,
  withDhoniHint: parsed.kanji.filter((k) => (k.story_bn || "").includes("ধ্বনি দেয়")).length,
};

for (const k of parsed.kanji) {
  const spec = APPROVED[k.id];
  if (!spec) continue;
  if ((k.story_bn || "").includes("ধ্বনি")) throw new Error(`Already has ধ্বনি in story_bn: ${k.id}`);
  const compObj = (k.components || []).find((c) => c.component === spec.comp);
  if (!compObj) throw new Error(`Approved component ${spec.comp} not found in components of ${k.id}`);
  if (!roleStartsWithPosition(compObj.role_bn, spec.posFromRole)) {
    throw new Error(`role_bn position mismatch for ${k.id}: expected leading "${spec.posFromRole}", got "${compObj.role_bn}"`);
  }
  const compKanji = allKanjiByChar.get(spec.comp);
  if (!compKanji) throw new Error(`Component kanji ${spec.comp} missing on_reading source`);
  const kOn = onReadings(k), cOn = onReadings(compKanji);
  const shared = kOn.filter((r) => cOn.includes(r));
  if (!shared.length) throw new Error(`No exact shared on_reading for ${k.id} and ${spec.comp}`);

  const kana = shared[0];
  const pos = POS_MAP[spec.posFromRole];
  if (!pos) throw new Error(`Unknown position mapping: ${spec.posFromRole}`);
  const hintLine = `${pos} (${spec.comp}) '${spec.bnSound}' (${kana}) ধ্বনি দেয়।`;
  const originalStory = k.story_bn;
  k.story_bn = `${originalStory} ${hintLine}`;
  planned.push({ id: k.id, char: k.character, file: `data/${fileName}`, originalStory, story_bn: k.story_bn, hintLine, kana, sharedOn: shared, role_bn: compObj.role_bn, evidenceType: spec.evidenceType });
}

// Verify ONLY story_bn changed, and only appended for approved ids
const allowedIds = new Set(Object.keys(APPROVED));
for (let i = 0; i < parsed.kanji.length; i++) {
  const b = beforeCopy.kanji[i], a = parsed.kanji[i];
  if (JSON.stringify(Object.keys(b)) !== JSON.stringify(Object.keys(a))) throw new Error(`Key order/set changed: ${b.id}`);
  for (const key of Object.keys(b)) {
    if (key === "story_bn") continue;
    if (JSON.stringify(b[key]) !== JSON.stringify(a[key])) throw new Error(`Non-target field "${key}" changed at ${b.id}`);
  }
  if (a.story_bn !== b.story_bn) {
    if (!allowedIds.has(b.id) || !a.story_bn.startsWith(b.story_bn + " ")) {
      throw new Error(`Disallowed story_bn change at ${b.id}`);
    }
    const tail = a.story_bn.slice(b.story_bn.length + 1);
    if (/[A-Za-z]/.test(tail)) throw new Error(`Latin letters in added hint at ${b.id}: ${tail}`);
  }
}

summary.after[fileName] = {
  total: parsed.kanji.length,
  withDhoniWord: parsed.kanji.filter((k) => (k.story_bn || "").includes("ধ্বনি")).length,
  withDhoniHint: parsed.kanji.filter((k) => (k.story_bn || "").includes("ধ্বনি দেয়")).length,
};

if (planned.length !== 6) throw new Error(`Expected 6 appended stories, got ${planned.length}`);
summary.added = planned;

fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2) + trailingNewline, "utf8");
console.log(JSON.stringify(summary, null, 2));

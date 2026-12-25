/* Step 19 (২): Append verified sound-hint lines to story_bn for the 16 approved
   N5/N4 kanji only. Kana is derived at runtime from the exact overlap between the
   kanji's on_reading and the sound component's own on_reading in data — never guessed.
   Only `story_bn` changes (append-only: original text preserved verbatim at the start).
   Run once: node scripts/apply-step19b-sound-hints.js */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

// id -> { comp, bnSound, posFromRole, evidenceType }
const APPROVED = {
  k_n5_0058: { comp: "可", bnSound: "কা", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n5_0070: { comp: "交", bnSound: "কোউ", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n5_0071: { comp: "寺", bnSound: "জি", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n5_0076: { comp: "門", bnSound: "মোন", posFromRole: "বাইরের অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n4_0032: { comp: "丁", bnSound: "চোউ", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n4_0033: { comp: "化", bnSound: "কা", posFromRole: "নিচের অংশ", evidenceType: "PHONETIC_SERIES + role_bn ধ্বনি claim + shared on_reading" },
  k_n4_0053: { comp: "斤", bnSound: "কিন", posFromRole: "ডান অংশ", evidenceType: "role_bn ধ্বনি claim + shared on_reading" },
  k_n4_0078: { comp: "氏", bnSound: "শি", posFromRole: "ডান অংশ", evidenceType: "role_bn পড়ার শব্দ claim + shared on_reading" },
  k_n4_0082: { comp: "里", bnSound: "রি", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + role_bn ধ্বনি claim + shared on_reading" },
  k_n4_0090: { comp: "九", bnSound: "কিউ", posFromRole: "নিচের অংশ", evidenceType: "role_bn ধ্বনি claim + shared on_reading" },
  k_n4_0106: { comp: "寺", bnSound: "জি", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + role_bn ধ্বনি claim + shared on_reading" },
  k_n4_0126: { comp: "可", bnSound: "কা", posFromRole: "বাম অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n4_0131: { comp: "羊", bnSound: "ইয়োউ", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + role_bn ধ্বনি claim + shared on_reading" },
  k_n4_0144: { comp: "門", bnSound: "মোন", posFromRole: "বাইরের অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n4_0147: { comp: "官", bnSound: "কান", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + shared on_reading" },
  k_n4_0158: { comp: "反", bnSound: "হান", posFromRole: "ডান অংশ", evidenceType: "PHONETIC_SERIES + role_bn ধ্বনি claim + shared on_reading" },
};

const POS_MAP = { "ডান অংশ": "ডানপাশের অংশ", "নিচের অংশ": "নিচের অংশ", "বাইরের অংশ": "বাইরের অংশ", "বাম অংশ": "বাঁয়ের অংশ" };

const onReadings = (k) => String(k.on_reading || "").split(/[,、]\s*/).map((s) => s.trim()).filter(Boolean);
const allKanjiByChar = new Map();
for (const lv of ["n5", "n4", "n3", "n2", "n1"]) {
  for (const k of JSON.parse(fs.readFileSync(path.join(ROOT, "data", `kanji_${lv}.json`), "utf8")).kanji) {
    if (!allKanjiByChar.has(k.character)) allKanjiByChar.set(k.character, k);
  }
}

const summary = { before: {}, after: {}, added: [] };
const planned = [];

for (const fileName of ["kanji_n5.json", "kanji_n4.json"]) {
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
    if (!String(compObj.role_bn || "").startsWith(spec.posFromRole)) {
      throw new Error(`role_bn position mismatch for ${k.id}: expected prefix "${spec.posFromRole}", got "${compObj.role_bn}"`);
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

  fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2) + trailingNewline, "utf8");
}

if (planned.length !== 16) throw new Error(`Expected 16 appended stories, got ${planned.length}`);
summary.added = planned;
console.log(JSON.stringify(summary, null, 2));

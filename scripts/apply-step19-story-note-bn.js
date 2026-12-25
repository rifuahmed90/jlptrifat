/* Step 19 (১): Replace English-mixed boilerplate story_note_bn in N5/N4 kanji
   with the exact simple Bangla text specified by the task.
   Changes ONLY `story_note_bn` on matching entries; story_bn and all other fields untouched.
   Run once: node scripts/apply-step19-story-note-bn.js */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OLD_TEXT = "এটি মনে রাখার কৌশল (memory trick), Kanji র আসল ইতিহাস নয়।";
const NEW_TEXT = "এটি মনে রাখার কৌশল, কাঞ্জির আসল ইতিহাস নয়।";

const summary = { before: {}, after: {}, totalChanged: 0 };

function processFile(fileName, expectedCount) {
  const filePath = path.join(ROOT, "data", fileName);
  const rawText = fs.readFileSync(filePath, "utf8");
  const parsed = JSON.parse(rawText);
  const trailingNewline = rawText.endsWith("\n") ? "\n" : "";
  if (JSON.stringify(parsed, null, 2) + trailingNewline !== rawText) {
    throw new Error(`Byte-exact 2-space serialization check failed for ${fileName}`);
  }
  const beforeCopy = JSON.parse(rawText);
  const list = parsed.kanji;

  const beforeExact = list.filter((k) => k.story_note_bn === OLD_TEXT).length;
  const beforeOldHasEnglish = list.filter((k) => (k.story_note_bn || "").includes("memory trick") || (k.story_note_bn || "").includes("Kanji")).length;
  summary.before[fileName] = { totalKanji: list.length, oldTextExact: beforeExact, noteWithEnglish: beforeOldHasEnglish };

  if (beforeExact !== expectedCount || beforeOldHasEnglish !== expectedCount) {
    throw new Error(`Before-count mismatch in ${fileName}: expected ${expectedCount}, got exact=${beforeExact}, english=${beforeOldHasEnglish}`);
  }

  let changed = 0;
  for (const k of list) {
    if (k.story_note_bn === OLD_TEXT) {
      k.story_note_bn = NEW_TEXT;
      changed += 1;
    }
  }

  // Verify ONLY story_note_bn changed on matching entries; story_bn untouched
  for (let i = 0; i < list.length; i++) {
    const b = beforeCopy.kanji[i], a = list[i];
    if (JSON.stringify(Object.keys(b)) !== JSON.stringify(Object.keys(a))) throw new Error(`Key set changed: ${b.id}`);
    for (const key of Object.keys(b)) {
      if (key === "story_note_bn") continue;
      if (JSON.stringify(b[key]) !== JSON.stringify(a[key])) throw new Error(`Non-target field "${key}" changed at ${b.id}`);
    }
    if (b.story_note_bn !== OLD_TEXT && a.story_note_bn !== b.story_note_bn) {
      throw new Error(`Non-matching story_note_bn modified at ${b.id}`);
    }
    if (a.story_note_bn && (/[A-Za-z]/.test(a.story_note_bn))) {
      throw new Error(`English letters remain in story_note_bn at ${a.id}`);
    }
  }

  const afterExact = list.filter((k) => k.story_note_bn === NEW_TEXT).length;
  const afterEnglish = list.filter((k) => /[A-Za-z]/.test(k.story_note_bn || "")).length;
  summary.after[fileName] = { totalKanji: list.length, newTextExact: afterExact, noteWithEnglish: afterEnglish };
  summary.totalChanged += changed;

  fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2) + trailingNewline, "utf8");
}

processFile("kanji_n5.json", 80);
processFile("kanji_n4.json", 167);

if (summary.totalChanged !== 247 || summary.after["kanji_n5.json"].noteWithEnglish !== 0 || summary.after["kanji_n4.json"].noteWithEnglish !== 0) {
  throw new Error(`Unexpected total changed count: ${JSON.stringify(summary)}`);
}

console.log(JSON.stringify(summary, null, 2));

/* Verify that japanese_ruby strips to match japanese exactly.
   Run: node scripts/verify-ruby.js
   Exit code 1 if any mismatch, 0 if all match. */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");

const LEVEL_FILES = ["kanji_n5.json", "kanji_n4.json", "kanji_n3.json", "kanji_n2.json", "kanji_n1.json"];

function stripRuby(japaneseRuby) {
  if (typeof japaneseRuby !== "string") return null;
  // Strip <ruby>...</ruby> tags, keeping the rt content
  return japaneseRuby.replace(/<ruby>(.*?)<rt>.*?<\/rt><\/ruby>/g, "$1");
}

function hasParenthesesRuby(japaneseRuby) {
  if (typeof japaneseRuby !== "string") return false;
  return japaneseRuby.includes("（") || japaneseRuby.includes("(");
}

let totalChecked = 0;
let totalMismatches = 0;
let totalParenFlag = 0;
let mismatchesByFile = {};
let parenByFile = {};
let mismatches = []; // first 20 mismatching IDs

function scanObject(obj, levelFile) {
  if (!obj || typeof obj !== "object") return;

  if (Array.isArray(obj)) {
    obj.forEach(item => scanObject(item, levelFile));
    return;
  }

  // Check for the specific fields
  if (obj.japanese && obj.japanese_ruby) {
    totalChecked++;
    const stripped = stripRuby(obj.japanese_ruby);

    if (stripped !== obj.japanese) {
      totalMismatches++;
      mismatchesByFile[levelFile] = (mismatchesByFile[levelFile] || 0) + 1;

      if (mismatches.length < 20) {
        mismatches.push({
          id: obj.id || "unknown",
          file: levelFile,
          japanese: obj.japanese,
          stripped_ruby: stripped,
        });
      }
    }

    if (hasParenthesesRuby(obj.japanese_ruby)) {
      totalParenFlag++;
      parenByFile[levelFile] = (parenByFile[levelFile] || 0) + 1;
    }
  }

  // Recursively scan all properties
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && typeof obj[key] === "object") {
      scanObject(obj[key], levelFile);
    }
  }
}

LEVEL_FILES.forEach((levelFile) => {
  const filepath = path.join(DATA_DIR, levelFile);
  if (!fs.existsSync(filepath)) {
    console.log(`${levelFile}: file not found, skipping`);
    return;
  }

  const data = JSON.parse(fs.readFileSync(filepath, "utf8"));
  const startChecked = totalChecked;
  const startMismatches = totalMismatches;

  scanObject(data, levelFile);

  const levelChecked = totalChecked - startChecked;
  const levelMismatches = totalMismatches - startMismatches;
  const levelParen = (parenByFile[levelFile] || 0);

  console.log(`${levelFile}: checked=${levelChecked}, mismatches=${levelMismatches}, parentheses_ruby=${levelParen}`);
});

console.log(`\nTotal checked: ${totalChecked}`);
console.log(`Mismatches by file: ${JSON.stringify(mismatchesByFile)}`);
console.log(`Parentheses ruby by file: ${JSON.stringify(parenByFile)}`);

if (mismatches.length > 0) {
  console.log("\nFirst 20 mismatching IDs:");
  mismatches.forEach((m, i) => {
    console.log(`${i + 1}. ID: ${m.id} | File: ${m.file}`);
    console.log(`   Japanese: ${m.japanese}`);
    console.log(`   Stripped ruby: ${m.stripped_ruby}`);
  });
}

// Exit code: 1 if any mismatch, 0 if all match
if (totalChecked > 0 && mismatches.length > 0) {
  console.error(`\n${mismatches.length} mismatches found out of ${totalChecked} checked.`);
  process.exit(1);
} else {
  console.log("\nAll entries match. Verification passed.");
  process.exit(0);
}
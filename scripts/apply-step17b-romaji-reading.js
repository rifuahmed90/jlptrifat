/* Step 17(b):
   1. Fill N2 & N1 kanji on_romaji and kun_romaji using the verified Step 2 converter (empty if reading empty).
   2. Fill 110 Life example readings from japanese_ruby (hiragana only, no guessing) + k_n3_0369_s1 reading (excluding 友理子).
   Preserves 2-space JSON indent and trailing newline style.
*/
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");

const has = (v) => v !== undefined && v !== null && String(v).trim() !== "";
const toHira = (s) => String(s).replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const ROMAJI = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", ゐ: "wi", ゑ: "we", を: "o", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  きゃ: "kya", きゅ: "kyu", きょ: "kyo", ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho", じゃ: "ja", じゅ: "ju", じょ: "jo",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho", ぢゃ: "ja", ぢゅ: "ju", ぢょ: "jo",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo", ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  びゃ: "bya", びゅ: "byu", びょ: "byo", ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo", りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo", てぃ: "ti", でぃ: "di",
  うぃ: "wi", うぇ: "we", うぉ: "wo", ゔぁ: "va", ゔぃ: "vi", ゔぇ: "ve", ゔぉ: "vo",
};

function romajiToken(tok) {
  const h = toHira(tok).replace(/[.\-]/g, "");
  let out = "";
  let i = 0;
  while (i < h.length) {
    const ch = h[i];
    if (ch === "っ") {
      const rom = ROMAJI[h.slice(i + 1, i + 3)] || ROMAJI[h[i + 1]] || "";
      out += rom.startsWith("ch") ? "t" : rom[0] || "";
      i++;
      continue;
    }
    if (ch === "ー") {
      const last = out.slice(-1);
      if (/[aiueo]/.test(last)) out += last;
      i++;
      continue;
    }
    if (ROMAJI[h.slice(i, i + 2)]) {
      out += ROMAJI[h.slice(i, i + 2)];
      i += 2;
      continue;
    }
    if (ROMAJI[ch]) {
      out += ROMAJI[ch];
      i++;
      continue;
    }
    out += ch;
    i++;
  }
  if (/[^a-z]/i.test(out)) {
    throw new Error(`Non-ASCII romaji output for "${tok}" -> "${out}"`);
  }
  return out;
}

function romajiField(reading) {
  if (!has(reading)) return "";
  return String(reading).split(/,\s*/).filter(Boolean).map(romajiToken).join(", ");
}

function readJsonExact(filename) {
  const p = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(p, "utf8");
  return { p, data: JSON.parse(raw), trailing: raw.endsWith("\n") };
}

function writeJsonExact(p, data, trailing) {
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + (trailing ? "\n" : ""), "utf8");
}

// --- 1) N2 & N1 kanji on_romaji & kun_romaji ---
const romajiCounts = {};
for (const fname of ["kanji_n2.json", "kanji_n1.json"]) {
  const { p, data, trailing } = readJsonExact(fname);
  let onFilled = 0;
  let kunFilled = 0;
  let onAlready = 0;
  let kunAlready = 0;
  let onNoReading = 0;
  let kunNoReading = 0;

  for (const k of data.kanji || []) {
    if (has(k.on_reading)) {
      if (!has(k.on_romaji)) {
        k.on_romaji = romajiField(k.on_reading);
        onFilled++;
      } else {
        onAlready++;
      }
    } else {
      onNoReading++;
    }

    if (has(k.kun_reading)) {
      if (!has(k.kun_romaji)) {
        k.kun_romaji = romajiField(k.kun_reading);
        kunFilled++;
      } else {
        kunAlready++;
      }
    } else {
      kunNoReading++;
    }
  }
  writeJsonExact(p, data, trailing);
  romajiCounts[fname] = { onFilled, kunFilled, onAlready, kunAlready, onNoReading, kunNoReading };
}

// --- 2a) k_n3_0369_s1 reading (excluding 友理子) ---
const n3 = readJsonExact("kanji_n3.json");
let n3ExFixed = 0;
let n3ExReading = "";
for (const k of n3.data.kanji || []) {
  for (const ex of k.examples || []) {
    if (ex.id === "k_n3_0369_s1") {
      if (has(ex.reading)) throw new Error("k_n3_0369_s1 already has reading");
      const rawRuby = ex.japanese_ruby;
      // Remove unknown proper noun 友理子 (no reading in data), keep rest from <ruby>
      const withoutUnknown = rawRuby.replace("友理子", "");
      const reading = toHira(withoutUnknown.replace(/<ruby>.*?<rt>(.*?)<\/rt><\/ruby>/g, "$1"));
      if (/[\u4E00-\u9FFF\u3400-\u4DBF々\u30A1-\u30F6]/.test(reading)) {
        throw new Error(`k_n3_0369_s1 reading still has kanji/katakana: ${reading}`);
      }
      ex.reading = reading;
      n3ExReading = reading;
      n3ExFixed++;
    }
  }
}
if (n3ExFixed !== 1) throw new Error(`Expected 1 k_n3_0369_s1, got ${n3ExFixed}`);
writeJsonExact(n3.p, n3.data, n3.trailing);

// --- 2b) 110 Life example readings from japanese_ruby ---
const life = readJsonExact("life-words.json");
let lifeFilled = 0;
const lifeSamples = [];
for (const w of life.data.words || []) {
  if (!w.example || has(w.example.reading)) continue;
  const rb = w.example.japanese_ruby;
  if (!has(rb)) throw new Error(`Missing japanese_ruby for ${w.id}`);
  const reading = toHira(rb.replace(/<ruby>.*?<rt>(.*?)<\/rt><\/ruby>/g, "$1"));
  if (/[\u4E00-\u9FFF\u3400-\u4DBF々\u30A1-\u30F6]/.test(reading)) {
    throw new Error(`Life reading has kanji/katakana for ${w.id}: ${reading}`);
  }
  w.example.reading = reading;
  lifeFilled++;
  if (lifeSamples.length < 5) lifeSamples.push({ id: w.id, japanese: w.example.japanese, reading });
}
if (lifeFilled !== 110) throw new Error(`Expected 110 life readings filled, got ${lifeFilled}`);
writeJsonExact(life.p, life.data, life.trailing);

console.log("=== STEP 17(b) APPLIED ===");
console.log("1. Romaji filled:", romajiCounts);
console.log("2a. k_n3_0369_s1 reading:", n3ExReading);
console.log("2b. Life readings filled:", lifeFilled);
console.log("    Samples:", lifeSamples);

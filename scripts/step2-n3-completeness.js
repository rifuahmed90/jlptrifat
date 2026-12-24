/* ধাপ-২: N3 ডেটার তিনটি ঘাটতি পূরণ
   1) kanji[].on_romaji / kun_romaji
   2) vocabulary[].word_ruby (kanji শব্দে ruby নেই যেগুলোতে)
   3) kanji[].examples[].reading (নতুন + বর্তমান ৫৮টির বিরাম/ধাঁচ একরকম)
   এক কমান্ডে apply: node scripts/step2-n3-completeness.js
   শুধু নতুন/খালি ফিল্ড ভরবে; পুরোনো ফিল্ড বদলাবে না; JSON indent 2 অক্ষত। */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const dataPath = path.join(ROOT, "data", "kanji_n3.json");
const original = fs.readFileSync(dataPath, "utf8");
const data = JSON.parse(original);
if (original.replace(/\r\n/g, "\n") !== JSON.stringify(data, null, 2)) throw new Error("মূল JSON-এর indent অপ্রত্যাশিত");

const has = (v) => v !== undefined && v !== null && String(v).trim() !== "";
const toHira = (s) => String(s).replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const KANJI = /[\u4e00-\u9fff]/;
const KANJI_CHAR = "[一-龯々〆ヶ]";

/* ---------------- ১. Romaji ---------------- */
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
    if (ROMAJI[h.slice(i, i + 2)]) { out += ROMAJI[h.slice(i, i + 2)]; i += 2; continue; }
    if (ROMAJI[ch]) { out += ROMAJI[ch]; i++; continue; }
    out += ch;
    i++;
  }
  return out;
}
function romajiField(reading) {
  if (!has(reading)) return "";
  return String(reading).split(/,\s*/).filter(Boolean).map(romajiToken).join(", ");
}
/* রূপান্তরকারী N4/N5-এর বিদ্যমান ডেটায় যাচাই */
for (const lvl of ["n4", "n5"]) {
  const d = readJson(`data/kanji_${lvl}.json`);
  for (const k of d.kanji) {
    const pairs = [[k.on_reading, k.on_romaji], [k.kun_reading, k.kun_romaji]];
    for (const [r, ro] of pairs) {
      const toks = String(r || "").split(/,\s*/).filter(Boolean);
      const exp = String(ro || "").split(/,\s*/).filter(Boolean);
      if (toks.length !== exp.length) throw new Error(`${lvl} ${k.character} romaji token count mismatch`);
      toks.forEach((t, idx) => {
        const got = romajiToken(t);
        if (got !== exp[idx]) {
          // N5-এর 一 (ひと-/ひと.つ) ও 日 (-か) ঐতিহাসিক ব্যতিক্রম; বাকি সব মিলতে হবে
          const n5Legacy = lvl === "n5" && (k.character === "一" || k.character === "日");
          if (!n5Legacy) {
            throw new Error(`${lvl} ${k.character} ${t}: got ${got}, expected ${exp[idx]}`);
          }
        }
      });
    }
  }
}

let romajiOn = 0, romajiKun = 0;
for (const k of data.kanji) {
  if (has(k.on_reading) && !has(k.on_romaji)) { k.on_romaji = romajiField(k.on_reading); romajiOn++; }
  if (has(k.kun_reading) && !has(k.kun_romaji)) { k.kun_romaji = romajiField(k.kun_reading); romajiKun++; }
}

/* ---------------- ২. Vocabulary word_ruby ---------------- */
let vocabRuby = 0;
for (const v of data.vocabulary) {
  if (!KANJI.test(v.word) || String(v.word_ruby || "").includes("<ruby>")) continue;
  if (!has(v.reading)) throw new Error(`vocabulary reading নেই: ${v.id}`);
  let ruby;
  let okuri = "";
  const m = v.word.match(new RegExp(`^((?:.*?)${KANJI_CHAR})([ぁ-んー]*)$`));
  if (m && !/[\u30a0-\u30ff]/.test(v.word)) {
    const base = m[1];
    okuri = m[2];
    if (!v.reading.endsWith(okuri)) throw new Error(`okurigana মেলেনি: ${v.id} ${v.word} ${v.reading}`);
    const baseReading = v.reading.slice(0, v.reading.length - okuri.length);
    if (!/^[ぁ-んー]+$/.test(baseReading)) throw new Error(`base reading kana নয়: ${v.id} ${baseReading}`);
    ruby = `<ruby>${base}<rt>${baseReading}</rt></ruby>${okuri}`;
  } else {
    // কাতাকানা-মিশ্রিত শব্দ (N4 ローマ字-এর ধাঁচ): পুরো শব্দে ruby, rt হিরাগানা
    if (!/^[ぁ-んー\u30a0-\u30ff]+$/.test(v.reading)) throw new Error(`reading kana নয়: ${v.id} ${v.reading}`);
    ruby = `<ruby>${v.word}<rt>${toHira(v.reading)}</rt></ruby>`;
  }
  // যাচাই: ruby খুললে word ফেরে এবং rt + okurigana = reading
  const stripped = ruby.replace(/<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g, "$1");
  const rt = [...ruby.matchAll(/<rt>(.*?)<\/rt>/g)].map((x) => x[1]).join("") + okuri;
  if (stripped !== v.word) throw new Error(`ruby base মেলেনি: ${v.id} ${ruby}`);
  if (rt !== toHira(v.reading)) throw new Error(`ruby reading মেলেনি: ${v.id} ${rt} !== ${toHira(v.reading)}`);
  v.word_ruby = ruby;
  vocabRuby++;
}

/* ---------------- ৩. Examples reading ---------------- */
const ALL_KANJI = [];
const VOCAB = [];
for (const lvl of ["n5", "n4", "n3", "n2", "n1"]) {
  const p = `data/kanji_${lvl}.json`;
  if (!fs.existsSync(path.join(ROOT, p))) continue;
  const j = readJson(p);
  for (const k of j.kanji || []) ALL_KANJI.push(k);
  for (const v of j.vocabulary || []) VOCAB.push(v);
}
const vocabByWord = new Map();
const vocabReadings = new Set();
for (const v of VOCAB) {
  if (!has(v.reading)) continue;
  const r = toHira(v.reading);
  if (!vocabByWord.has(v.word)) vocabByWord.set(v.word, new Set());
  vocabByWord.get(v.word).add(r);
  vocabReadings.add(r);
}
const kanjiByChar = new Map();
for (const k of ALL_KANJI) if (!kanjiByChar.has(k.character)) kanjiByChar.set(k.character, k);

function kanjiKunStem(ch) {
  const k = kanjiByChar.get(ch);
  if (!k || !has(k.kun_reading)) return null;
  const first = String(k.kun_reading).split(/,\s*/).filter(Boolean)[0];
  if (!first) return null;
  const stem = first.replace(/^-/, "").split(".")[0];
  return /^[ぁ-んー]+$/.test(stem) ? stem : null;
}
function exactVocabReading(run) {
  const set = vocabByWord.get(run);
  if (!set || set.size !== 1) return null;
  return [...set][0];
}
/* japanese_ruby-তে ruby নেই এমন কাঞ্জি-অংশের পাঠ ডেটা থেকে বের করা */
function resolveRun(run, following) {
  const followHira = toHira(following);
  // ১) হুবহু শব্দের একক পাঠ
  const exact = exactVocabReading(run);
  if (exact) return { kana: exact, consume: 0, source: "vocab" };
  // ২) শব্দের শুরু + পরের কানা মিলিয়ে ( conjugation/okurigana )
  let best = null;
  for (const v of VOCAB) {
    if (!has(v.reading) || v.word === run || !v.word.startsWith(run)) continue;
    const tail = v.word.slice(run.length);
    if (!/^[ぁ-んー]+$/.test(tail)) continue;
    const reading = toHira(v.reading);
    if (!reading.endsWith(tail)) continue;
    let L = 0;
    while (L < tail.length && L < followHira.length && tail[L] === followHira[L]) L++;
    if (L < 1) continue;
    const kana = reading.slice(0, reading.length - (tail.length - L));
    if (!/^[ぁ-んー]+$/.test(kana)) continue;
    if (!best || L > best.consume || (L === best.consume && kana.length < best.kana.length)) {
      best = { kana, consume: L, source: "vocab-form" };
    }
  }
  if (best) return best;
  // ৩) একক কাঞ্জির kun পাঠ (ডটের আগের stem)
  if ([...run].length === 1) {
    const stem = kanjiKunStem(run);
    if (stem) return { kana: stem, consume: 0, source: "kanji-kun" };
  } else {
    // ৪) একাধিক কাঞ্জি: প্রতিটির kun পাঠ জোড়া; শুধু ডেটার vocabulary-তে পাঠটি থাকলে গ্রহণ
    const parts = [...run].map(kanjiKunStem);
    if (parts.every(Boolean)) {
      const joined = parts.join("");
      if (vocabReadings.has(joined)) return { kana: joined, consume: 0, source: "kanji-split" };
    }
  }
  return null;
}
/* japanese_ruby-তে ruby-বিহীন কাঞ্জি খুঁজে ডেটার পাঠ বসানো */
function patchMissingRuby(jpRuby) {
  let out = "";
  let i = 0;
  const resolved = [];
  while (i < jpRuby.length) {
    if (jpRuby.startsWith("<ruby>", i)) {
      const m = /^<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/.exec(jpRuby.slice(i));
      out += m[0];
      i += m[0].length;
      continue;
    }
    const next = jpRuby.indexOf("<ruby>", i);
    const end = next === -1 ? jpRuby.length : next;
    let text = jpRuby.slice(i, end);
    i = end;
    let pos = 0;
    let rebuilt = "";
    const re = new RegExp(`${KANJI_CHAR}+`, "g");
    let m;
    while ((m = re.exec(text))) {
      rebuilt += text.slice(pos, m.index);
      const run = m[0];
      const following = text.slice(m.index + run.length);
      const res = resolveRun(run, following);
      if (!res) return { ok: false, missing: run };
      const consumed = following.slice(0, res.consume);
      const base = run + consumed;
      const kana = res.kana; // res.kana-তে already matched/consume করা কানা ধরা আছে
      rebuilt += `<ruby>${base}<rt>${kana}</rt></ruby>`;
      resolved.push(`${run}→${kana}(${res.source})`);
      // consume করা কানা text থেকে বাদ দিতে হবে
      const newPos = m.index + run.length + res.consume;
      re.lastIndex = newPos;
      pos = newPos;
    }
    rebuilt += text.slice(pos);
    out += rebuilt;
  }
  return { ok: true, ruby: out, resolved };
}

function parseAtoms(ruby) {
  const atoms = [];
  let i = 0;
  while (i < ruby.length) {
    if (ruby.startsWith("<ruby>", i)) {
      const m = /^<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/.exec(ruby.slice(i));
      atoms.push({ orig: m[1], kana: m[2], ruby: true });
      i += m[0].length;
    } else {
      const j = ruby.indexOf("<ruby>", i);
      const end = j === -1 ? ruby.length : j;
      for (const ch of ruby.slice(i, end)) atoms.push({ orig: ch, kana: ch, ruby: false });
      i = end;
    }
  }
  return atoms;
}
function kanaFromRuby(ruby) {
  return ruby.replace(/<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g, (_, b, rt) => rt).replace(/<[^>]+>/g, "");
}

const SEG = new Intl.Segmenter("ja", { granularity: "word" });
const STRONG = new Set(["は", "が", "を", "に", "で", "と", "の", "へ", "や", "ね", "よ", "わ", "から", "まで", "より", "だけ", "しか", "など", "ばかり", "でも", "とか", "も"]);
const STANDALONE = new Set(["です", "でした", "でしょう", "だ", "だった", "じゃない", "ではありません", "ください", "くださいね", "います", "いました", "いません", "いた", "いる", "しまう", "しまいました", "しまった", "しまって", "みる", "みました", "みて", "おく", "おきました", "ある", "あります", "あった", "くる", "きました", "くれる", "くれました", "もらう", "もらった", "あげる", "あげた", "ほしい", "なさい", "ますか", "ませんか", "ありがとう", "とても", "あまり", "かなり", "すべて", "きっと", "ずっと", "もっと", "やっと", "よく", "すぐ", "もう", "また", "まだ", "たまに", "いつも", "だいたい", "もちろん", "なるべく", "なるほど", "しっかり", "はっきり", "ゆっくり", "すっかり", "たくさん", "すこし", "ちょっと", "だんだん", "ときどき", "たいてい", "もちろん"]);

function tokenizeReading(e) {
  const atoms = parseAtoms(e.japanese_ruby);
  const chars = [];
  for (const a of atoms) [...a.orig].forEach((ch, idx) => chars.push({ ch, kana: idx === 0 ? a.kana : "" }));
  const orig = chars.map((c) => c.ch).join("");
  const segs = [...SEG.segment(orig)].map((s) => ({ text: s.segment, index: s.index, word: s.isWordLike }));
  const toks = segs.map((s) => ({ text: s.text, kana: chars.slice(s.index, s.index + s.text.length).map((c) => c.kana).join(""), word: s.word }));
  const merged = [];
  for (const t of toks) {
    if (t.kana === "" && merged.length && merged[merged.length - 1].word) {
      merged[merged.length - 1].kana += t.kana;
      merged[merged.length - 1].text += t.text;
    } else merged.push({ ...t });
  }
  let i = 0;
  const out = [];
  while (i < merged.length) {
    const t = merged[i];
    if (!t.word) { out.push({ ...t, punct: true }); i++; continue; }
    let matched = null;
    for (let n = Math.min(5, merged.length - i); n >= 1; n--) {
      const slice = merged.slice(i, i + n);
      if (slice.some((x) => !x.word)) continue;
      const kana = toHira(slice.map((x) => x.kana).join(""));
      const orig2 = slice.map((x) => x.text).join("");
      let ok = false;
      if (STANDALONE.has(kana)) ok = true;
      else if (STRONG.has(orig2) && kana.length <= 2 && n === 1) ok = true;
      if (ok && (kana === "だ" || kana === "だった")) {
        const nx = merged[i + n];
        if (nx && nx.word && /^[ぁ-んー]+$/.test(nx.text) && !STRONG.has(toHira(nx.kana)) && !STANDALONE.has(toHira(nx.kana))) ok = false;
        const pv = merged[i - 1];
        if (kana === "だ" && pv && /ん$/.test(pv.text)) ok = false; // 遊んだ・読んだ ইত্যাদি
      }
      if (ok && (orig2 === "が" || orig2 === "も") && n === 1) {
        const nx = merged[i + 1];
        if (nx && nx.word && /^[ぁ-んー]+$/.test(nx.text)) {
          const nk = toHira(nx.kana);
          if (!STANDALONE.has(nk) && (orig2 === "が" ? /^[らりるれろっ]/.test(nk) : /^[らりるれろ]/.test(nk))) ok = false;
        }
      }
      if (ok) { matched = { kana, orig: orig2, n }; break; }
    }
    if (matched) { out.push({ text: matched.orig, kana: matched.kana, word: true, standalone: true }); i += matched.n; continue; }
    out.push({ ...t, standalone: false });
    i++;
  }
  const res = [];
  for (const t of out) {
    if (t.punct) {
      if (res.length) res[res.length - 1].kana += t.kana;
      else res.push({ ...t, standalone: true });
      continue;
    }
    const prev = res[res.length - 1];
    const isHira = /^[ぁ-んー]+$/.test(t.text);
    const isKata = /^[\u30a1-\u30faー]+$/.test(t.text);
    if (t.standalone || !prev || prev.standalone || prev.punct) { res.push({ ...t }); continue; }
    if (isHira && [...t.kana].length <= 3) { prev.kana += t.kana; prev.text += t.text; }
    else if (isKata && /^[\u30a1-\u30faー]+$/.test(prev.text)) { prev.kana += t.kana; prev.text += t.text; }
    else res.push({ ...t });
  }
  const tokens = res.map((x) => toHira(x.kana)).map((k) => (k === "へ" ? "え" : k));
  return tokens.join(" ");
}

/* বর্তমান reading-এ japanese-এর বিরামচিহ্ন বসানো (ধাঁচ একরকম করতে) */
function addPunctuation(reading, jpRuby, japanese) {
  const tokens = reading.split(/\s+/).filter(Boolean);
  const derivedRaw = toHira(kanaFromRuby(jpRuby));
  const derived = derivedRaw.replace(/へ/g, "え");
  const derivedNoPunct = derived.replace(/[。、！？]/g, "");
  const flat = tokens.join("");
  if (flat === derivedNoPunct) {
    // derived-এর বিরাম ধরে ধরে token-এর সাথে মেলানো
    const out = [];
    let ti = 0;
    let cur = "";
    for (const ch of derived) {
      if (/[。、！？]/.test(ch)) {
        if (cur === "" && out.length) out[out.length - 1] += ch;
        else cur += ch;
        continue;
      }
      cur += ch;
      if (ti < tokens.length && cur === tokens[ti]) { out.push(cur); cur = ""; ti++; }
    }
    if (ti === tokens.length && cur === "") return out.join(" ");
  }
  // fallback: শেষের বিরামচিহ্ন জোড়া
  const endPunct = (japanese.match(/[。！？]+$/) || [""])[0];
  if (!endPunct) return reading;
  return reading.replace(/\s+$/, "") + endPunct;
}

const existingNormalized = [];
const newFilled = [];
const skipped = [];

for (const k of data.kanji) {
  for (const e of k.examples || []) {
    if (has(e.reading)) {
      const before = e.reading;
      const fixed = addPunctuation(e.reading, e.japanese_ruby, e.japanese);
      e.reading = fixed;
      existingNormalized.push({ id: e.id, before, after: fixed });
      continue;
    }
    // ১) ruby-বিহীন কাঞ্জি থাকলে ডেটা থেকে পাঠ বসানো
    let ruby = e.japanese_ruby;
    let patchInfo = null;
    if (KANJI.test(kanaFromRuby(ruby))) {
      patchInfo = patchMissingRuby(ruby);
      if (!patchInfo.ok) {
        skipped.push({ id: e.id, japanese: e.japanese, reason: `ruby-বিহীন কাঞ্জির পাঠ ডেটায় নেই: ${patchInfo.missing}` });
        continue;
      }
      ruby = patchInfo.ruby;
    }
    // ২) শব্দে শব্দে reading তৈরি
    const patched = { ...e, japanese_ruby: ruby };
    let reading = tokenizeReading(patched);
    if (!/[。、！？]$/.test(reading)) {
      const endPunct = (e.japanese.match(/[。！？]+$/) || [""])[0];
      if (endPunct) reading += endPunct;
    }
    // যাচাই: স্পেস/বিরাম বাদ দিলে derived kana-র সাথে হুবহু মিলতে হবে
    const expect = toHira(kanaFromRuby(ruby)).replace(/へ/g, "え").replace(/[\s。、！？]/g, "");
    const got = reading.replace(/[\s。、！？]/g, "").replace(/へ/g, "え");
    if (expect !== got) {
      throw new Error(`reading যাচাই ব্যর্থ: ${e.id}\n expect=${expect}\n got=${got}`);
    }
    if (KANJI.test(reading)) throw new Error(`reading-এ কাঞ্জি রয়ে গেছে: ${e.id} ${reading}`);
    e.reading = reading;
    newFilled.push({ id: e.id, reading, resolved: patchInfo ? patchInfo.resolved : null });
  }
}

/* পুরোনো ফিল্ড অক্ষত যাচাই (story_bn, components, meaning, vocab ইত্যাদি) */
for (const k of data.kanji) {
  if (!has(k.story_bn)) throw new Error(`story_bn হারিয়েছে: ${k.id}`);
  if (!Array.isArray(k.components) || !k.components.length) throw new Error(`components হারিয়েছে: ${k.id}`);
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf8");

const stats = {
  romajiOn, romajiKun,
  onReadingEmpty: data.kanji.filter((k) => !has(k.on_reading)).length,
  kunReadingEmpty: data.kanji.filter((k) => !has(k.kun_reading)).length,
  vocabRuby,
  existingNormalized: existingNormalized.length,
  newFilled: newFilled.length,
  skipped,
  remainingMissingReading: data.kanji.flatMap((k) => k.examples || []).filter((e) => !has(e.reading)).length,
};
console.log(JSON.stringify(stats, null, 2));
console.log("resolved missing-ruby:", newFilled.filter((x) => x.resolved).map((x) => `${x.id}: ${x.resolved.join(", ")}`).join("\n"));
console.log("normalized existing sample:", existingNormalized.slice(0, 5).map((x) => `${x.id}: ${x.before} → ${x.after}`).join("\n"));

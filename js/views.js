/* View renderers. Called by app.js after state is loaded. */

if (typeof TAXONOMY === "undefined") {
  globalThis.TAXONOMY = {
    kanjiCategories: {
      numbers: "সংখ্যা",
      time: "সময় ও তারিখ",
      money: "টাকা-পয়সা",
      people: "মানুষ ও পরিবার",
      nature: "প্রকৃতি ও আবহাওয়া",
      position: "দিক ও অবস্থান",
      study: "পড়াশোনা ও ভাষা",
      actions: "ক্রিয়া",
      adjectives: "আকার ও রং",
      daily_basics: "দৈনন্দিন মৌলিক",
      general: "সাধারণ",
    },
    wordTopics: {
      numbers: "সংখ্যা",
      counting: "গোনার শব্দ",
      time: "সময়",
      calendar: "মাস, দিন ও বার",
      people_family: "মানুষ ও পরিবার",
      nature_weather: "প্রকৃতি ও আবহাওয়া",
      direction_position: "দিক ও অবস্থান",
      places: "জায়গা ও দেশ",
      transport: "যানবাহন ও যাতায়াত",
      money_shopping: "টাকা ও কেনাকাটা",
      school_study: "স্কুল ও পড়াশোনা",
      language: "ভাষা, পড়া ও লেখা",
      food_drink: "খাবার ও পানীয়",
      things_clothes: "জিনিসপত্র ও পোশাক",
      health_feelings: "স্বাস্থ্য ও অনুভূতি",
      work: "কাজ ও অফিস",
      action_verbs: "ক্রিয়া (কাজের শব্দ)",
      adjectives: "বিশেষণ (বর্ণনার শব্দ)",
      expressions: "দৈনন্দিন কথাবার্তা",
    },
    situations: {
      school: "স্কুল / ক্লাস",
      shop: "দোকান / কেনাকাটা",
      station: "স্টেশন / যাতায়াত",
      restaurant: "রেস্টুরেন্ট / খাবার",
      job: "অফিস / কাজ",
      hospital: "হাসপাতাল",
      home: "ঘর",
      travel: "ভ্রমণ",
      news: "খবর",
      outdoors: "বাইরে / প্রকৃতি",
      family_friends: "পরিবার ও বন্ধু",
      daily_life: "দৈনন্দিন জীবন",
      politics: "রাজনীতি / বিচার",
      emotion: "আবেগ / অনুভূতি",
      science: "বিজ্ঞান / গবেষণা",
      economics: "অর্থনীতি",
      culture: "সংস্কৃতি / শিল্প",
      society: "সমাজ / সংগঠন",
    },
    partsOfSpeech: {
      noun: "বিশেষ্য",
      verb: "ক্রিয়া",
      i_adjective: "い-বিশেষণ",
      na_adjective: "な-বিশেষণ",
      adverb: "ক্রিয়াবিশেষণ",
      number: "সংখ্যা",
      counter: "গোনার/তারিখ/সময়ের শব্দ",
      proper_noun: "নামবাচক",
      pronoun: "সর্বনাম",
      phrase: "বাক্যাংশ",
      "adj-pn": "নির্দেশক (বিশেষ্যের আগে)",
      conj: "সংযোজক",
      prt: "অব্যয় / পার্টিকেল",
      "adj-na": "な-বিশেষণ",
      suffix: "প্রত্যয়",
    },
    wordType: {
      On: "On'yomi (চীনা উচ্চারণ)",
      Kun: "Kun'yomi (জাপানি উচ্চারণ)",
      Special: "বিশেষ উচ্চারণ",
    },
  };
}
if (typeof VOCAB === "undefined") globalThis.VOCAB = {};
if (typeof KANJI === "undefined") globalThis.KANJI = [];
if (typeof RADICALS === "undefined") globalThis.RADICALS = [];
if (typeof GRAMMAR === "undefined") globalThis.GRAMMAR = [];

const KANJI_CATEGORIES = Object.entries(TAXONOMY.kanjiCategories || {}).map(([id, bn]) => ({ id, bn }));
const WORD_TOPICS = Object.entries(TAXONOMY.wordTopics || {}).map(([id, bn]) => ({ id, bn }));
const PARTS_OF_SPEECH = Object.entries(TAXONOMY.partsOfSpeech || {}).map(([id, bn]) => ({ id, bn }));
const WORD_POS_ALIASES = { na_adjective: ["na_adjective", "adj-na"], "adj-na": ["na_adjective", "adj-na"] };
const PARTS_OF_SPEECH_CHIPS = PARTS_OF_SPEECH.filter((p, idx, arr) => arr.findIndex((x) => x.bn === p.bn) === idx);
function matchesWordPos(wordPosRaw, selectedPos) {
  if (selectedPos === "all") return true;
  const targets = WORD_POS_ALIASES[selectedPos] || [selectedPos];
  const parts = String(wordPosRaw || "").split(/[;,]/).map((s) => s.trim());
  return parts.some((p) => targets.includes(p));
}
const SITUATION_EXTRA = {
  exam: "পরীক্ষা",
  nature: "প্রকৃতি",
  calendar: "ক্যালেন্ডার / তারিখ",
  family: "পরিবার",
  money: "টাকা-পয়সা",
  politics: "রাজনীতি / বিচার",
  emotion: "আবেগ / অনুভূতি",
  science: "বিজ্ঞান / গবেষণা",
  economics: "অর্থনীতি",
  culture: "সংস্কৃতি / শিল্প",
  society: "সমাজ / সংগঠন",
};
const WORD_LEVELS = ["N5", "N4", "N3", "N2", "N1"];
const WORD_LEVEL_RANK = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 };
/* WORD_LIST is derived from VOCAB (step 9b on-demand chunk) and rebuilt on merge. */
let WORD_LIST = [];
function buildWordList() {
  return Object.values(VOCAB).sort((a, b) => {
    const rank = (w) => (w.jlpt in WORD_LEVEL_RANK ? WORD_LEVEL_RANK[w.jlpt] : 9);
    return rank(a) - rank(b) || a.word.localeCompare(b.word, "ja");
  });
}
function rebuildWordList() {
  WORD_LIST = buildWordList();
}
rebuildWordList();

/* Shared "লোড হচ্ছে" / retry banner for on-demand data chunks (steps 9a + 9b). */
function dataLoadingBanner(loaders, label = "তথ্য") {
  const pending = loaders.filter((l) => l && !l.isReady());
  if (!pending.length) return "";
  const failed = pending.some((l) => l.getStatus() === "error");
  return `<div class="sheet-data-loading" role="status">${failed
    ? `⚠️ ${label} লোড করা যায়নি — <button type="button" class="sheet-data-retry" data-action="retry-data-load">আবার চেষ্টা করুন</button>`
    : `⏳ ${label} লোড হচ্ছে… একটু অপেক্ষা করুন`}</div>`;
}

const QUIZ_MODES = [
  { id: "meaning", label: "Meaning", icon: "eye", eyebrow: "What does this kanji mean?", hint: "কাঞ্জি দেখে সঠিক বাংলা অর্থ বাছাই করুন।" },
  { id: "reading", label: "Reading", icon: "book", eyebrow: "How is this kanji read?", hint: "কাঞ্জির সঠিক হিরাগানা উচ্চারণ বাছাই (JLPT স্টাইল)।" },
  { id: "reverse", label: "Reverse", icon: "refresh", eyebrow: "Which kanji matches this meaning?", hint: "বাংলা অর্থ দেখে সঠিক কাঞ্জিটি বাছাই করুন।" },
  { id: "listening", label: "Listening", icon: "volume", eyebrow: "Listen, then pick the meaning.", hint: "উচ্চারণ শুনে সঠিক বাংলা অর্থ বাছাই করুন।" },
  { id: "flashcard", label: "Flashcards", icon: "sparkles", eyebrow: "Anki-style recall card.", hint: "কাঞ্জি মনে করুন, ফ্লিপ করে উত্তর দেখুন এবং রেটিং দিন।" },
  { id: "mock", label: "Mock Exam", icon: "target", eyebrow: "JLPT Timed Practice Exam", hint: "২৫টি প্রশ্ন, সময় ২৫ মিনিট — সময় শেষে মোট নম্বর, শতাংশ ও কোন অংশে দুর্বল তা দেখুন।" },
];

function categoryLabel(id) {
  return TAXONOMY.kanjiCategories[id] || id;
}

function topicLabel(id) {
  return TAXONOMY.wordTopics[id] || id;
}

function posLabel(id) {
  return TAXONOMY.partsOfSpeech[id] || id;
}

function situationLabel(id) {
  return TAXONOMY.situations[id] || SITUATION_EXTRA[id] || id;
}

/* Step 14 (ক): Life track — seven daily-life domains derived ONLY from existing
   situation/topic tags and exact existing words (reference/life-domains.json). */
const LIFE_DOMAINS = Array.isArray(TAXONOMY.lifeDomains) ? TAXONOMY.lifeDomains : [];
function lifeDomainById(id) {
  return LIFE_DOMAINS.find((d) => d.id === id) || LIFE_DOMAINS[0] || null;
}
function lifeDomainWords(domainId) {
  return WORD_LIST.filter((w) => (w.lifeDomains || []).includes(domainId));
}
function lifeDomainExamples(domainId) {
  const fromKanji = KANJI.flatMap((k) => (k.examples || [])
    .filter((ex) => (ex.lifeDomains || []).includes(domainId))
    .map((ex) => ({ ...ex, kanjiChar: k.char, kanjiLevel: k.level })));
  const fromLife = (typeof LIFE_SENTENCES !== "undefined" ? LIFE_SENTENCES : [])
    .filter((ex) => (ex.lifeDomains || []).includes(domainId))
    .map((ex) => ({ ...ex, kanjiChar: [...String(ex.word || "")].find((c) => /[\u3400-\u9fff]/.test(c)) || "", kanjiLevel: "" }));
  return [...fromKanji, ...fromLife];
}
function lifeDueKanji(domainId) {
  const set = new Set((lifeDomainById(domainId)?.kanji) || []);
  const due = (typeof srsDueKanji === "function") ? srsDueKanji() : [];
  return due.filter((k) => set.has(k.char))
    .sort((a, b) => (state.srs[a.char]?.nextReview || 0) - (state.srs[b.char]?.nextReview || 0));
}
function lifeAllDueCount() {
  const set = new Set(LIFE_DOMAINS.flatMap((d) => d.kanji || []));
  return ((typeof srsDueKanji === "function") ? srsDueKanji() : []).filter((k) => set.has(k.char)).length;
}
function lifeHomeCardMarkup() {
  if (!LIFE_DOMAINS.length) return "";
  const meta = TAXONOMY.lifeTrackMeta || {};
  const totalWords = meta.uniqueWords || LIFE_DOMAINS.reduce((s, d) => s + (d.wordCount || 0), 0);
  const totalSentences = meta.uniqueSentences || LIFE_DOMAINS.reduce((s, d) => s + (d.sentenceCount || 0), 0);
  const dueCount = lifeAllDueCount();
  return `
    <section class="life-card">
      <h2 class="home-section-title">জীবন-ধারা</h2>
      <div class="life-card-head">
        <span class="srs-badge">${icon("pin", 13)} Life track</span>
        <span class="small muted">${LIFE_DOMAINS.length} ক্ষেত্র</span>
      </div>
      <h3>দৈনন্দিন জীবন ও কাজের জাপানি</h3>
      <p>দোকান, হাসপাতাল, ব্যাংক, কাজ, যাতায়াত, বাসা ও সরকারি কাগজ — বিদ্যমান শব্দ ও বাক্য দিয়ে ক্ষেত্রভিত্তিক অনুশীলন।</p>
      <div class="life-card-foot">
        <span class="small muted">${totalWords} শব্দ · ${totalSentences} বাক্য · ${dueCount} due কাঞ্জি</span>
        <button class="btn tonal" data-action="open-life">${icon("arrowRight", 15)} জীবন-ধারা দেখুন</button>
      </div>
    </section>`;
}

function quizPool(level = quizLevel, category = quizCategory) {
  return KANJI.filter((k) => (level === "all" || k.level === level) && (category === "all" || (k.categories || []).includes(category)));
}

function primaryMeaning(k) {
  return k.meaning_bn || k.meaning || k.meaningEn || "";
}

function secondaryMeaning(k) {
  if (!k.meaning_bn) return "";
  return k.meaningEn || k.meaning || "";
}

function readingLine(k) {
  if (!k) return "";
  return [...(k.on || []).slice(0, 1), ...(k.kun || []).slice(0, 1)].join(" · ") || "—";
}

function vocabEntries(k) {
  return (k.vocabIds || []).map((id) => VOCAB[id]).filter(Boolean);
}

function cleanReadingForTts(r) {
  if (!r) return "";
  const stripped = String(r).replace(/[.\-\s]/g, "");
  return stripped.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

function formatOnReadings(arr) {
  if (!arr || !arr.length) return '<span class="dash">—</span>';
  return arr.map((r) => {
    const tts = cleanReadingForTts(r);
    return `
      <button type="button" class="reading-voice-chip on-voice-chip" data-action="speak" data-text="${escapeHtml(tts)}" title="উচ্চারণ শুনতে ট্যাপ করুন: ${escapeHtml(r)}" aria-label="Speak On'yomi ${escapeHtml(r)}">
        <span class="rvc-text">${escapeHtml(r)}</span>
        <span class="rvc-icon" aria-hidden="true">${icon("volume", 12)}</span>
      </button>`;
  }).join("");
}

function formatKunReadings(arr) {
  if (!arr || !arr.length) return '<span class="dash">—</span>';
  return arr.map((r) => {
    const tts = cleanReadingForTts(r);
    let inner = `<span>${escapeHtml(r)}</span>`;
    if (r.includes(".")) {
      const parts = r.split(".");
      inner = `<span class="kun-chip"><span class="kun-stem">${escapeHtml(parts[0])}</span><span class="kun-okuri">.${escapeHtml(parts.slice(1).join("."))}</span></span>`;
    }
    return `
      <button type="button" class="reading-voice-chip kun-voice-chip" data-action="speak" data-text="${escapeHtml(tts)}" title="উচ্চারণ শুনতে ট্যাপ করুন: ${escapeHtml(r)} ('.' এর পরের অংশ ওকুরিগানা)" aria-label="Speak Kun'yomi ${escapeHtml(r)}">
        ${inner}
        <span class="rvc-icon" aria-hidden="true">${icon("volume", 12)}</span>
      </button>`;
  }).join("");
}

/* Step 13: pitch accent markup (UniDic aType, exact word+reading match only).
   aType 0 = flat (all high); 1 = head-high (drop after 1st mora);
   n = high through mora n, drop after mora n. No data -> no markup. */
const PITCH_SMALL_KANA = new Set(["ゃ", "ゅ", "ょ", "ぁ", "ぃ", "ぅ", "ぇ", "ぉ", "ゎ", "ャ", "ュ", "ョ", "ァ", "ィ", "ゥ", "ェ", "ォ", "ヮ", "ゔ"]);

function pitchMoras(reading) {
  const moras = [];
  for (const ch of [...String(reading || "").replace(/\s/g, "")]) {
    if (ch === "ー" || ch === "＿") {
      if (moras.length) moras[moras.length - 1] += ch;
    } else if (PITCH_SMALL_KANA.has(ch) && moras.length) {
      moras[moras.length - 1] += ch;
    } else {
      moras.push(ch);
    }
  }
  return moras;
}

function pitchAccentMarkup(w) {
  if (!w || !w.pitchAccent || !Array.isArray(w.pitchAccent.accents) || !w.pitchAccent.accents.length) return "";
  if (typeof displayPrefs === "function" && displayPrefs().pitchAccent === false) return "";
  const accents = w.pitchAccent.accents;
  const main = accents[0];
  const alts = accents.slice(1);
  const moras = pitchMoras(w.reading);
  const valid = Number.isInteger(main) && main >= 0 && moras.length > 0 && main <= moras.length;
  const bars = valid ? moras.map((_, i) => {
    const high = main === 0 || i < main;
    const drop = main > 0 && i === main - 1;
    return `<i class="pitch-mora ${high ? "high" : "low"}${drop ? " drop" : ""}"></i>`;
  }).join("") : "";
  return `<span class="pitch-over" title="UniDic pitch accent · ${accents.join(", ")}" aria-label="Pitch accent ${accents.join(", ")}">${bars ? `<span class="pitch-bars" aria-hidden="true">${bars}</span>` : ""}<span class="pitch-badge">${main}</span>${alts.length ? `<span class="pitch-alt">/${alts.join(",")}</span>` : ""}</span>`;
}

/* One sentence block — reused by the detail sheet and the settings preview. */
function sentenceMarkup(ex) {
  return `
    <div class="sentence">
      <div class="sentence-head">
        <p class="sentence-jp" lang="ja">${ex.ruby || escapeHtml(ex.japanese)}</p>
        ${(() => { const tts = ex.tts || ex.reading || ex.japanese || ""; return tts ? `<button class="speak-btn" data-action="speak" data-text="${escapeHtml(tts)}" aria-label="Speak example sentence">${icon("volume", 15)}</button>` : ""; })()}
      </div>
      <p class="sentence-reading" lang="ja">${escapeHtml(ex.reading)}</p>
      <p class="sentence-meaning">${ex.meaning_bn ? `<span class="sentence-meaning-bn">${escapeHtml(ex.meaning_bn)}</span>` : ""}${ex.meaning_bn && ex.meaningEn ? " " : ""}${ex.meaningEn ? `<span class="sentence-meaning-en">${escapeHtml(ex.meaningEn)}</span>` : ""}</p>
      ${ex.situationBn ? `<p class="sentence-situation">${icon("pin", 12)}<span>${escapeHtml(ex.situationBn)}</span></p>` : ""}
    </div>`;
}

/* Global reading-display switches (stored in state.prefs). */
const DISPLAY_PREFS = [
  { key: "ruby", icon: "book", short: "Furigana", label: "Furigana above kanji (ফুরিগানা)", desc: "কাঞ্জির ওপর ছোট হিরাগানা ফুরিগানা উচ্চারণ দেখান" },
  { key: "reading", icon: "eye", short: "Kana", label: "Kana reading line", desc: "বাক্য ও শব্দের নিচে পূর্ণ হিরাগানা/কাতাকানা রিডিং লাইন" },
  { key: "pitchAccent", icon: "volume", short: "Pitch", label: "পিচ অ্যাকসেন্ট (Pitch accent)", desc: "শব্দের ওপরে উঁচু-নিচু দাগ ও অ্যাকসেন্ট নম্বর (UniDic)" },
  { key: "bangla", icon: "lang", short: "বাংলা", label: "বাংলা অর্থ ও ব্যাখ্যা", desc: "কাঞ্জি ও শব্দের সহজ বাংলা অনুবাদ ও ভাবার্থ" },
  { key: "english", icon: "book", short: "English", label: "English Meanings", desc: "Show English vocabulary translations and definitions" },
  { key: "romaji", icon: "info", short: "Romaji", label: "রোমাজি উচ্চারণ (Romaji)", desc: "ইংরেজি অক্ষরে উচ্চারণ দেখান (নতুনদের জন্য ঐচ্ছিক, ডিফল্ট বন্ধ)" },
  { key: "emojiVisuals", icon: "sparkles", short: "ভিজ্যুয়াল", label: "ইমোজি ও ভিজ্যুয়াল মেমোরি ফর্মুলা", desc: "ছবি ও ইমোজি দিয়ে কাঞ্জির উৎপত্তি ও অংশ মনে রাখার সমীকরণ" },
  { key: "translation", icon: "lang", short: "Translations", label: "অনুবাদ মাস্টার সুইচ (Translation Master)", desc: "এক ক্লিকে সমস্ত বাংলা ও ইংরেজি অনুবাদ একসাথে অন/অফ করুন" },
  { key: "audioSlow", icon: "volume", short: "Slow Audio", label: "ধীরগতির অডিও (0.65x)", desc: "নতুন শিক্ষার্থীদের স্পষ্ট বোঝার জন্য ধীর ও নিখুঁত উচ্চারণ" },
  { key: "advancedKanji", icon: "sparkles", short: "Advanced", label: "অ্যাডভান্সড কাঞ্জি সহায়িকা (Sound Clues & Okurigana)", desc: "কাঞ্জি শিটে ধ্বনি-সংকেত (Sound Clues) ও জোড়-কাঞ্জি/ওকুরিগানা প্যানেল দেখান বা লুকান" },
];

/* ==========================================================================
   Visual Kanji & Emoji Mnemonics / Origin Formula System
   ========================================================================== */

const COMPONENT_EMOJI_MAP = {
  // Kangxi radicals & common building blocks
  "人": "🚶‍♂️", "亻": "🚶‍♂️", "儿": "🦵", "入": "🚪", "八": "⛩️", "冂": "🏛️", "冖": "🧢", "冫": "🧊", "几": "🪑", "凵": "📦",
  "刀": "🗡️", "刂": "🗡️", "力": "💪", "勹": "📦", "匕": "🥄", "匚": "📦", "十": "➕", "卜": "🔮", "卩": "🧎", "厂": "🧗",
  "厶": "🤫", "又": "🤝", "口": "👄", "囗": "🔲", "土": "🪴", "士": "🥋", "夂": "👣", "夕": "🌆", "大": "🧍", "女": "👩",
  "子": "👶", "宀": "🏠", "寸": "📏", "小": "🤏", "⺌": "✨", "尢": "🦿", "尸": "🧘", "屮": "🌱", "山": "⛰️", "巛": "〰️",
  "川": "🌊", "工": "🔨", "己": "🪢", "巾": "🧣", "干": "🛡️", "幺": "🪡", "广": "🛖", "廴": "🛤️", "廾": "👐", "弋": "🏹",
  "弓": "🏹", "ヨ": "🧹", "彡": "✨", "彳": "🚶", "心": "❤️", "忄": "❤️", "戈": "⚔️", "戸": "🚪", "手": "✋", "扌": "✋",
  "支": "🌿", "攴": "🥢", "攵": "🥢", "文": "📜", "斗": "🪣", "斤": "🪓", "方": "🧭", "无": "🚫", "日": "☀️", "曰": "🗣️",
  "月": "🌙", "木": "🌳", "欠": "🥱", "止": "🛑", "歹": "💀", "殳": "🔨", "毋": "🤱", "比": "⚖️", "毛": "🪶", "氏": "🧬",
  "气": "💨", "水": "💧", "氵": "💧", "火": "🔥", "灬": "🔥", "爪": "🐾", "父": "🧔", "爻": "✖️", "爿": "🪵", "片": "🧩",
  "牙": "🦷", "牛": "🐂", "牜": "🐂", "犬": "🐕", "犭": "🐕", "玄": "🌌", "玉": "💎", "王": "👑", "瓜": "🍈", "瓦": "🧱",
  "甘": "🍬", "生": "🌱", "用": "🧰", "田": "🌾", "疋": "🧦", "疒": "🤒", "癶": "👣", "白": "⚪", "皮": "🥋", "皿": "🍽️",
  "目": "👁️", "矛": "🗡️", "矢": "🏹", "石": "🪨", "示": "⛩️", "礻": "⛩️", "禸": "🐾", "禾": "🌾", "穴": "🕳️", "立": "🧍",
  "竹": "🎋", "⺮": "🎋", "米": "🍚", "糸": "🧵", "缶": "🏺", "网": "🕸️", "羊": "🐑", "羽": "🪶", "老": "👴", "而": "🧔",
  "耒": "🚜", "耳": "👂", "聿": "🖌️", "肉": "🥩", "臣": "🙇", "自": "👃", "至": "🎯", "臼": "🥣", "舌": "👅", "舛": "🤼",
  "舟": "⛵", "艮": "👀", "色": "🎨", "艸": "🌿", "艹": "🌿", "虍": "🐅", "虫": "🐛", "血": "🩸", "行": "🚦", "衣": "👘",
  "衤": "👘", "襾": "👒", "見": "👀", "角": "🦄", "言": "🗣️", "谷": "🏞️", "豆": "🫘", "豕": "🐖", "豸": "🐆", "貝": "🪙",
  "赤": "🔴", "走": "🏃", "足": "🦶", "身": "🧍", "車": "🚗", "辛": "🌶️", "辰": "🐉", "辵": "🏃", "辶": "🏃", "邑": "🏘️",
  "阝": "⛰️", "酉": "🍶", "釆": "🌾", "里": "🏡", "金": "🪙", "钅": "🪙", "長": "📏", "門": "🚪", "阜": "⛰️", "隶": "🪢",
  "隹": "🐦", "雨": "🌧️", "青": "🔷", "非": "❌", "面": "🎭", "革": "👞", "韋": "🥾", "韭": "🧅", "音": "🎵", "頁": "📄",
  "風": "🌬️", "飛": "🕊️", "食": "🍱", "飠": "🍱", "首": "👤", "香": "🌸", "馬": "🐎", "骨": "🦴", "高": "🏰", "髟": "💇",
  "鬥": "⚔️", "鬯": "🏺", "鬲": "🍲", "鬼": "👹", "魚": "🐟", "鳥": "🦅", "鹵": "🧂", "鹿": "🦌", "麥": "🌾", "麻": "🌿",
  "黃": "🟡", "黍": "🌾", "黑": "⚫", "黹": "🪡", "黽": "🐸", "鼎": "🥘", "鼓": "🥁", "鼠": "🐁", "鼻": "👃", "齊": "⚖️",
  "齒": "🦷", "龍": "🐉", "龜": "🐢", "龠": "🪈",
};

const KANJI_EMOJI_MAP = {
  "休": "😴", "明": "✨", "森": "🌲", "林": "🪵", "好": "💖", "男": "👨", "女": "👩", "子": "👶",
  "見": "👀", "聞": "🎧", "間": "⏳", "安": "🛡️", "家": "🏡", "雨": "🌧️", "電": "💡", "語": "💬",
  "話": "🗣️", "読": "📖", "書": "✍️", "買": "🛍️", "校": "🏫", "友": "🧑‍🤝‍🧑", "私": "🙋", "食": "🍱",
  "飲": "🥤", "行": "🚶‍♂️", "来": "🏃‍♂️", "帰": "🏠", "手": "✋", "足": "🦶", "目": "👀", "耳": "👂",
  "口": "👄", "心": "❤️", "山": "🏔️", "川": "🌊", "田": "🌾", "日": "☀️", "月": "🌙", "火": "🔥",
  "水": "💧", "木": "🌳", "金": "🪙", "土": "🪴", "車": "🚗", "道": "🛣️", "花": "🌸", "天": "🌤️",
  "気": "💨", "空": "☁️", "海": "🌊", "魚": "🐟", "鳥": "🐦", "犬": "🐕", "猫": "🐈", "馬": "🐎",
  "牛": "🐂", "時": "⏰", "分": "⏱️", "今": "⚡", "年": "📅", "春": "🌸", "夏": "🌻", "秋": "🍁",
  "冬": "❄️", "朝": "🌅", "昼": "☀️", "夜": "🌃", "夕": "🌆", "北": "🧭", "南": "🌴", "東": "🌅",
  "西": "🌇", "上": "⬆️", "下": "⬇️", "左": "⬅️", "右": "➡️", "中": "🎯", "外": "🚪", "前": "⏩",
  "後": "⏪", "大": "🐘", "小": "🐜", "多": "✨", "少": "🤏", "長": "📏", "短": "✂️", "高": "🗼",
  "新": "🆕", "古": "🏺", "白": "⚪", "黒": "⚫", "赤": "🔴", "青": "🔵", "黄": "🟡", "何": "❓",
  "学": "🎓", "先": "👨‍🏫", "生": "🌱", "名": "🏷️", "本": "📚", "国": "🗺️", "人": "👤", "父": "🧔",
  "母": "👩‍👧", "兄": "👦", "弟": "🧒", "姉": "👧", "妹": "👧", "店": "🏪", "駅": "🚉", "銀": "🏦",
  "病": "🏥", "院": "🏥", "社": "🏢", "会": "🤝", "員": "👔", "仕": "💼", "事": "💼", "薬": "💊",
  "医": "🩺", "者": "👤", "体": "🧍", "頭": "🗣️", "顔": "😀", "声": "📢", "力": "💪", "思": "💭",
  "知": "💡", "考": "🤔", "覚": "🧠", "忘": "💨", "開": "🔓", "閉": "🔒", "始": "▶️", "終": "⏹️",
  "待": "⏳", "立": "🧍", "座": "🧎", "走": "🏃", "歩": "🚶", "止": "🛑", "動": "⚙️", "働": "👷",
  "作": "🛠️", "使": "📱", "持": "🎒", "取": "🤲", "送": "📦", "売": "🏷️", "貸": "🤝", "借": "🤲",
  "教": "👩‍🏫", "習": "📝", "勉": "📖", "強": "💪", "楽": "🎶", "音": "🎵", "歌": "🎤", "画": "🖼️",
  "映": "🎬", "写": "📷", "真": "🎯", "紙": "📄", "手紙": "✉️", "旅": "🧳",
};

function getEmojiForChar(ch) {
  if (!ch) return "🧩";
  if (KANJI_EMOJI_MAP[ch]) return KANJI_EMOJI_MAP[ch];
  if (COMPONENT_EMOJI_MAP[ch]) return COMPONENT_EMOJI_MAP[ch];
  if (typeof RADICALS !== "undefined" && Array.isArray(RADICALS)) {
    const r = RADICALS.find((rad) => rad.char === ch || rad.variant === ch);
    if (r && COMPONENT_EMOJI_MAP[r.char]) return COMPONENT_EMOJI_MAP[r.char];
  }
  return "🧩";
}

function getKanjiVisualFormula(k) {
  if (!k) return null;
  const kanjiEmoji = getEmojiForChar(k.char);
  const parts = [];

  if (Array.isArray(k.components) && k.components.length > 0) {
    for (const comp of k.components) {
      const compChar = comp.char || comp;
      const emoji = getEmojiForChar(compChar);
      const name = comp.meaning_bn || comp.roleBn || (byChar[compChar] ? primaryMeaning(byChar[compChar]) : compChar);
      parts.push({ char: compChar, emoji, label: name });
    }
  } else if (k.radical) {
    const radEntry = radicalEntryFor(k);
    const emoji = getEmojiForChar(k.radical);
    const label = radEntry?.meaning_bn || k.radical;
    parts.push({ char: k.radical, emoji, label: `মূল: ${label}` });
  }

  const originStory = k.storyBn || (k.storyNoteBn ? `${k.storyNoteBn}` : "") || "";
  const bnMeaning = primaryMeaning(k);
  const enMeaning = secondaryMeaning(k) || "";

  return {
    char: k.char,
    emoji: kanjiEmoji,
    parts,
    originStory,
    bnMeaning,
    enMeaning,
  };
}

function prefSwitch(pref) {
  const on = displayPrefs()[pref.key];
  return `
    <button class="setting-row pref-row" data-action="toggle-pref" data-pref="${pref.key}" role="switch" aria-checked="${on}" aria-label="${escapeHtml(pref.label)}">
      <span class="setting-icon">${icon(pref.icon, 16)}</span>
      <span class="setting-copy">
        <strong>${pref.label}</strong>
        <span>${pref.desc}</span>
      </span>
      <span class="switch ${on ? "on" : ""}" aria-hidden="true"><span></span></span>
    </button>`;
}

/* Radical lookup: N5/N4 entries carry an official number; legacy N3 does not. */
function radicalEntryFor(k) {
  if (!k) return null;
  const number = k.radicalInfo?.number;
  if (number && RADICALS[number - 1]) return RADICALS[number - 1];
  const name = k.radical || k.radicalInfo?.character || "";
  return RADICALS.find((r) => r.char === name || r.variant === name) || null;
}

function radicalSiblings(k) {
  const entry = radicalEntryFor(k);
  if (!entry) return [];
  return entry.kanji
    .filter((item) => item.char !== k.char && byChar[item.char])
    .map((item) => byChar[item.char]);
}

const BUSHU_POSITIONS = {
  hen: {
    id: "hen",
    kanji: "偏",
    kana: "へん",
    romaji: "Hen",
    labelBn: "বামপাশে (偏 · Hen)",
    shortBn: "বামপাশে (偏)",
    descBn: "কাঞ্জির বামপাশে বসে মূল অর্থ বা শ্রেণি নির্দেশ করে",
    radicals: [9, 15, 21, 30, 32, 38, 41, 46, 50, 57, 60, 61, 64, 69, 70, 72, 74, 75, 78, 85, 90, 91, 93, 94, 96, 107, 109, 111, 112, 113, 115, 119, 120, 121, 123, 128, 130, 134, 137, 142, 145, 147, 149, 151, 154, 157, 158, 159, 164, 167, 170, 172, 180, 184, 187, 195]
  },
  tsukuri: {
    id: "tsukuri",
    kanji: "旁",
    kana: "つくり",
    romaji: "Tsukuri",
    labelBn: "ডানপাশে (旁 · Tsukuri)",
    shortBn: "ডানপাশে (旁)",
    descBn: "কাঞ্জির ডানপাশে বসে ধ্বনি বা সম্পর্কিত ভাব প্রকাশ করে",
    radicals: [18, 26, 29, 66, 76, 79, 81, 92, 133, 163, 181]
  },
  kanmuri: {
    id: "kanmuri",
    kanji: "冠",
    kana: "かんむり",
    romaji: "Kanmuri",
    labelBn: "ওপরে বা মাথায় (冠 · Kanmuri)",
    shortBn: "মাথায় (冠)",
    descBn: "কাঞ্জির মাথায় মুকুট বা ছাদের মতো বসে",
    radicals: [8, 14, 40, 73, 87, 116, 118, 122, 140, 173]
  },
  ashi: {
    id: "ashi",
    kanji: "脚",
    kana: "あし",
    romaji: "Ashi",
    labelBn: "নিচে বা পায়ে (脚 · Ashi)",
    shortBn: "নিচে পায়ে (脚)",
    descBn: "কাঞ্জির নিচে বা পায়ের দিকে অবস্থান নেয়",
    radicals: [10, 12, 17, 55, 86, 108, 126]
  },
  kamae: {
    id: "kamae",
    kanji: "構",
    kana: "かまえ",
    romaji: "Kamae",
    labelBn: "চারপাশ ঘেরা (構 · Kamae)",
    shortBn: "চারপাশ ঘেরা (構)",
    descBn: "কাঞ্জিকে বক্সের মতো চারপাশ থেকে ঘিরে রাখে",
    radicals: [13, 20, 22, 23, 31, 144, 169]
  },
  tare: {
    id: "tare",
    kanji: "垂",
    kana: "たれ",
    romaji: "Tare",
    labelBn: "ওপর-বাম ঝুলন্ত (垂 · Tare)",
    shortBn: "ওপর-বাম ঝোলা (垂)",
    descBn: "কাঞ্জির ওপর ও বাম পাশ দিয়ে ঝুলে থাকে",
    radicals: [27, 44, 53, 63, 104]
  },
  nyou: {
    id: "nyou",
    kanji: "繞",
    kana: "にょう",
    romaji: "Nyou",
    labelBn: "নিচ-বাম ঘেরা (繞 · Nyou)",
    shortBn: "নিচ-বাম ঘেরা (繞)",
    descBn: "কাঞ্জির নিচ ও বাম পাশ দিয়ে ঘুরে চলে",
    radicals: [54, 156, 162]
  }
};

const RADICAL_VARIANT_NAMES = {
  "亻": { nameJp: "にんべん", romaji: "Ninben", meaning_bn: "মানুষ-বাম রূপ (বামপাশে বসে)" },
  "刂": { nameJp: "りっとう", romaji: "Rittou", meaning_bn: "খাড়া তলোয়ার বা ছুরির রূপ (ডানপাশে বসে)" },
  "忄": { nameJp: "りっしんべん", romaji: "Risshinben", meaning_bn: "খাড়া মন বা অনুভূতি রূপ (বামপাশে বসে)" },
  "扌": { nameJp: "てへん", romaji: "Tehen", meaning_bn: "হাত রূপ (বামপাশে বসে কাজ বোঝায়)" },
  "攵": { nameJp: "のぶん / ぼくづくり", romaji: "Nobun", meaning_bn: "লাঠি বা আঘাতের রূপ (ডানপাশে বসে)" },
  "氵": { nameJp: "さんずい", romaji: "Sanzui", meaning_bn: "তিন ফোঁটা পানি রূপ (বামপাশে বসে)" },
  "灬": { nameJp: "れんが / れっか", romaji: "Renga", meaning_bn: "চার আগুনের শিখা রূপ (নিচে পায়ে বসে)" },
  "爫": { nameJp: "つめかんむり", romaji: "Tsumekanmuri", meaning_bn: "নখ বা থাবা রূপ (মাথায় বসে)" },
  "犭": { nameJp: "けものへん", romaji: "Kemonohen", meaning_bn: "পশু বা জানোয়ার রূপ (বামপাশে বসে)" },
  "礻": { nameJp: "しめすへん", romaji: "Shimesuhen", meaning_bn: "পূজা বা বেদীর রূপ (বামপাশে বসে)" },
  "衤": { nameJp: "ころもへん", romaji: "Koromohen", meaning_bn: "পোশাক বা কাপড়ের রূপ (বামপাশে বসে)" },
  "辶": { nameJp: "しんにょう", romaji: "Shinnyou", meaning_bn: "হাঁটা বা গমনের রূপ (নিচ-বাম দিয়ে ঘুরে)" },
  "艹": { nameJp: "くさかんむり", romaji: "Kusakanmuri", meaning_bn: "ঘাস, ফুল বা উদ্ভিদের রূপ (মাথায় বসে)" },
  "阝": { nameJp: "こざとへん / おおざと", romaji: "Kozatohen/Oozato", meaning_bn: "বামে থাকলে পাহাড়/ঢাল, ডানে থাকলে জনপদ" },
  "月": { nameJp: "にくづき", romaji: "Nikuzuki", meaning_bn: "শরীরের অঙ্গ বা মাংসের রূপ (বামপাশে বসে)" },
  "戶": { nameJp: "とだれ", romaji: "Todare", meaning_bn: "দরজা রূপ (ওপর-বাম থেকে ঝোলে)" },
  "麥": { nameJp: "むぎ", romaji: "Mugi", meaning_bn: "গম/শস্যের ঐতিহ্যবাহী রূপ" }
};

function getRadicalPosition(r) {
  if (!r) return null;
  /* 灬 (রেনগা / নিচের আগুন) সবসময় নিচে বসে */
  if (typeof r === "object" && r.variant === "灬") return BUSHU_POSITIONS.ashi;
  if (typeof r === "object" && typeof r.position === "string") {
    const key = r.position.trim();
    if (!key || key === "single") return null;
    if (BUSHU_POSITIONS[key]) return BUSHU_POSITIONS[key];
  }
  const num = typeof r === "number" ? r : r.number;
  for (const key of Object.keys(BUSHU_POSITIONS)) {
    if (BUSHU_POSITIONS[key].radicals.includes(num)) {
      return BUSHU_POSITIONS[key];
    }
  }
  return null;
}

function radicalSearchBlob(r) {
  const pos = getRadicalPosition(r);
  const vInfo = r.variant ? RADICAL_VARIANT_NAMES[r.variant] : null;
  return [
    r.number,
    r.char,
    r.variant,
    r.strokes,
    r.reading,
    r.romaji,
    r.meaning_bn,
    r.meaning_en,
    r.position,
    pos ? [pos.id, pos.kanji, pos.kana, pos.romaji, pos.shortBn, pos.labelBn, pos.descBn].join(" ") : "single একক",
    vInfo ? [vInfo.nameJp, vInfo.romaji, vInfo.meaning_bn].join(" ") : "",
    ...r.kanji.map((item) => item.char),
  ].join(" ").toLowerCase();
}

/* ---------- Phonetic Component / Sound Clues (音符 Onpu) Engine ---------- */
const PHONETIC_SERIES = [
  { component: "青", reading: "セイ", romaji: "Sei", meaning_bn: "নীল/পরিষ্কার", chars: ["青", "晴", "清", "精", "請", "静"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi セイ (Sei) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "包", reading: "ホウ", romaji: "Hou", meaning_bn: "মোড়ানো", chars: ["包", "抱", "胞", "泡", "砲", "飽"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi ホウ (Hou) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "交", reading: "コウ", romaji: "Kou", meaning_bn: "মেলামেশা", chars: ["交", "校", "効", "郊", "絞", "較"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi コウ (Kou) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "工", reading: "コウ", romaji: "Kou", meaning_bn: "কাজ/নির্মাণ", chars: ["工", "功", "攻", "紅", "空", "項", "江"], tipBn: "বেশিরভাগ ক্ষেত্রে (6/7) On'yomi コウ (Kou) মেলে; ব্যতিক্রম: 空 (クウ)।" },
  { component: "可", reading: "カ", romaji: "Ka", meaning_bn: "সম্ভব", chars: ["可", "河", "何", "荷", "歌", "苛"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi カ (Ka) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "寺", reading: "ジ・シ", romaji: "Ji / Shi", meaning_bn: "মন্দির", chars: ["寺", "時", "持", "侍", "待", "詩", "特"], tipBn: "বেশিরভাগ ক্ষেত্রে (5/7) On'yomi ジ・シ (Ji / Shi) মেলে; ব্যতিক্রম: 待 (タイ), 特 (トク)।" },
  { component: "白", reading: "ハク", romaji: "Haku", meaning_bn: "সাদা", chars: ["白", "拍", "泊", "迫", "舶", "伯"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi ハク (Haku) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "反", reading: "ハン", romaji: "Han", meaning_bn: "বিপরীত", chars: ["反", "坂", "板", "飯", "販", "版"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi ハン (Han) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "分", reading: "ブン・フン", romaji: "Bun / Fun", meaning_bn: "ভাগ", chars: ["分", "粉", "紛", "雰", "盆"], tipBn: "বেশিরভাগ ক্ষেত্রে (4/5) On'yomi ブン・フン (Bun / Fun) মেলে; ব্যতিক্রম: 盆 (ボン)।" },
  { component: "方", reading: "ホウ", romaji: "Hou", meaning_bn: "দিক", chars: ["方", "放", "訪", "防", "妨", "肪", "芳"], tipBn: "বেশিরভাগ ক্ষেত্রে (4/7) On'yomi ホウ (Hou) মেলে; ব্যতিক্রম: 防 (ボウ), 妨 (ボウ), 肪 (ボウ)।" },
  { component: "生", reading: "セイ・ショウ", romaji: "Sei / Shou", meaning_bn: "জীবন", chars: ["生", "性", "姓", "星", "牲"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (5/5) On'yomi セイ・ショウ (Sei / Shou) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "正", reading: "セイ・ショウ", romaji: "Sei / Shou", meaning_bn: "সঠিক", chars: ["正", "政", "整", "証", "症", "征"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi セイ・ショウ (Sei / Shou) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "成", reading: "セイ", romaji: "Sei", meaning_bn: "হওয়া/গঠন", chars: ["成", "城", "誠", "盛"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (4/4) On'yomi セイ (Sei) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "長", reading: "チョウ", romaji: "Chou", meaning_bn: "দীর্ঘ", chars: ["長", "張", "帳", "脹"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (4/4) On'yomi チョウ (Chou) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "官", reading: "カン", romaji: "Kan", meaning_bn: "সরকারি", chars: ["官", "館", "管", "棺"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (4/4) On'yomi カン (Kan) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "主", reading: "シュ・チュウ", romaji: "Shu / Chuu", meaning_bn: "প্রধান", chars: ["主", "住", "注", "柱", "駐", "往"], tipBn: "বেশিরভাগ ক্ষেত্রে (4/6) On'yomi シュ・チュウ (Shu / Chuu) মেলে; ব্যতিক্রম: 住 (ジュウ), 往 (オウ)।" },
  { component: "亡", reading: "ボウ・モウ", romaji: "Bou / Mou", meaning_bn: "হারানো", chars: ["亡", "忘", "忙", "盲", "望", "網"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi ボウ・モウ (Bou / Mou) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "同", reading: "ドウ", romaji: "Dou", meaning_bn: "একই", chars: ["同", "洞", "胴", "銅", "筒"], tipBn: "বেশিরভাগ ক্ষেত্রে (4/5) On'yomi ドウ (Dou) মেলে; ব্যতিক্রম: 筒 (トウ)।" },
  { component: "羊", reading: "ヨウ", romaji: "You", meaning_bn: "ভেড়া", chars: ["羊", "洋", "様", "養", "陽"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (5/5) On'yomi ヨウ (You) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "皮", reading: "ヒ・ハ", romaji: "Hi / Ha", meaning_bn: "চামড়া", chars: ["皮", "彼", "疲", "被", "波", "破"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi ヒ・ハ (Hi / Ha) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "化", reading: "カ", romaji: "Ka", meaning_bn: "পরিবর্তন", chars: ["化", "花", "貨", "靴"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (4/4) On'yomi カ (Ka) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "央", reading: "オウ・エイ", romaji: "Ou / Ei", meaning_bn: "কেন্দ্র", chars: ["央", "映", "英"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (3/3) On'yomi オウ・エイ (Ou / Ei) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "永", reading: "エイ", romaji: "Ei", meaning_bn: "চিরকাল", chars: ["永", "泳", "詠"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (3/3) On'yomi エイ (Ei) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "中", reading: "チュウ", romaji: "Chuu", meaning_bn: "ভেতরে/মাঝে", chars: ["中", "仲", "忠", "沖", "虫"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (5/5) On'yomi チュウ (Chuu) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "丁", reading: "チョウ・テイ", romaji: "Chou / Tei", meaning_bn: "ব্লক/দাগ", chars: ["丁", "町", "庁", "頂", "貯", "停"], tipBn: "বেশিরভাগ ক্ষেত্রে (5/6) On'yomi チョウ・テイ (Chou / Tei) মেলে; ব্যতিক্রম: 貯 (チョ)।" },
  { component: "由", reading: "ユ・ユウ", romaji: "Yu / Yuu", meaning_bn: "কারণ", chars: ["由", "油", "宙", "抽"], tipBn: "বেশিরভাগ ক্ষেত্রে (2/4) On'yomi ユ・ユウ (Yu / Yuu) মেলে; ব্যতিক্রম: 宙 (チュウ), 抽 (チュウ)।" },
  { component: "申", reading: "シン", romaji: "Shin", meaning_bn: "বলা/প্রসারিত", chars: ["申", "神", "伸", "紳"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (4/4) On'yomi シン (Shin) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "各", reading: "カク・ラク", romaji: "Kaku / Raku", meaning_bn: "প্রত্যেক", chars: ["各", "格", "客", "略", "落", "絡", "閣"], tipBn: "বেশিরভাগ ক্ষেত্রে (6/7) On'yomi カク・ラク (Kaku / Raku) মেলে; ব্যতিক্রম: 略 (リャク)।" },
  { component: "合", reading: "ゴウ・トウ", romaji: "Gou / Tou", meaning_bn: "মিলিত", chars: ["合", "答", "給", "拾", "塔"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/5) On'yomi ゴウ・トウ (Gou / Tou) মেলে; ব্যতিক্রম: 給 (キュウ), 拾 (シュウ・ジュウ)।" },
  { component: "古", reading: "コ", romaji: "Ko", meaning_bn: "পুরাতন", chars: ["古", "固", "個", "枯", "故", "湖", "苦"], tipBn: "বেশিরভাগ ক্ষেত্রে (6/7) On'yomi コ (Ko) মেলে; ব্যতিক্রম: 苦 (ク)।" },
  { component: "占", reading: "セン・テン", romaji: "Sen / Ten", meaning_bn: "দখল/বিন্দু", chars: ["占", "店", "点", "粘"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/4) On'yomi セン・テン (Sen / Ten) মেলে; ব্যতিক্রম: 粘 (ネン)।" },
  { component: "召", reading: "ショウ", romaji: "Shou", meaning_bn: "ডাকা", chars: ["召", "招", "昭", "照", "紹", "沼", "超"], tipBn: "বেশিরভাগ ক্ষেত্রে (6/7) On'yomi ショウ (Shou) মেলে; ব্যতিক্রম: 超 (チョウ)।" },
  { component: "肖", reading: "ショウ", romaji: "Shou", meaning_bn: "সাদৃশ্য", chars: ["肖", "消", "硝", "削"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/4) On'yomi ショウ (Shou) মেলে; ব্যতিক্রম: 削 (サク)।" },
  { component: "良", reading: "リョウ・ロウ", romaji: "Ryou / Rou", meaning_bn: "ভালো", chars: ["良", "朗", "浪", "娘"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/4) On'yomi リョウ・ロウ (Ryou / Rou) মেলে; ব্যতিক্রম: 娘 (ジョウ)।" },
  { component: "里", reading: "リ", romaji: "Ri", meaning_bn: "গ্রাম", chars: ["里", "理", "裏", "量"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/4) On'yomi リ (Ri) মেলে; ব্যতিক্রম: 量 (リョウ)।" },
  { component: "非", reading: "ヒ・ハイ", romaji: "Hi / Hai", meaning_bn: "নয়/ভুল", chars: ["非", "悲", "扉", "排", "輩", "俳"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (6/6) On'yomi ヒ・ハイ (Hi / Hai) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "門", reading: "モン・ブン", romaji: "Mon / Bun", meaning_bn: "গেট/দরজা", chars: ["門", "問", "聞", "間", "関"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/5) On'yomi モン・ブン (Mon / Bun) মেলে; ব্যতিক্রম: 間 (カン・ケン), 関 (カン)।" },
  { component: "義", reading: "ギ", romaji: "Gi", meaning_bn: "ন্যায়/অর্থ", chars: ["義", "議", "儀", "犠"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (4/4) On'yomi ギ (Gi) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "直", reading: "チョク・ショク", romaji: "Choku / Shoku", meaning_bn: "সোজা", chars: ["直", "植", "殖", "値", "置"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/5) On'yomi チョク・ショク (Choku / Shoku) মেলে; ব্যতিক্রম: 値 (チ), 置 (チ)।" },
  { component: "相", reading: "ソウ", romaji: "Sou", meaning_bn: "পরস্পর", chars: ["相", "想", "箱", "霜"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (4/4) On'yomi ソウ (Sou) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "甫", reading: "ホ", romaji: "Ho", meaning_bn: "শুরু/ক্ষেত", chars: ["甫", "補", "舗", "捕", "浦"], tipBn: "এই পরিবারের সব কাঞ্জিতেই (5/5) On'yomi ホ (Ho) মেলে — এই তালিকায় কোনো ব্যতিক্রম নেই।" },
  { component: "専", reading: "セン・ハク", romaji: "Sen / Haku", meaning_bn: "বিশেষ", chars: ["専", "博", "縛", "薄"], tipBn: "বেশিরভাগ ক্ষেত্রে (3/4) On'yomi セン・ハク (Sen / Haku) মেলে; ব্যতিক্রম: 縛 (バク)।" },
];

function getSoundFamilyForKanji(k) {
  if (!k) return null;
  // 1. Check curated phonetic series first
  const series = PHONETIC_SERIES.find((s) => s.chars.includes(k.char));
  if (series) {
    const items = series.chars.map((ch) => byChar[ch]).filter(Boolean);
    if (items.length >= 2) {
      const claimed = String(series.reading || "").split("・").map((s) => s.trim()).filter(Boolean);
      const isClaimed = (item) => (Array.isArray(item.on) ? item.on : []).some((o) => claimed.includes(String(o).trim()));
      const exceptions = items.filter((item) => !isClaimed(item));
      return {
        isPhoneticSeries: true,
        component: series.component,
        reading: series.reading,
        romaji: series.romaji,
        meaning_bn: series.meaning_bn,
        tipBn: series.tipBn,
        tts: cleanReadingForTts(series.reading.split("・")[0]),
        items,
        exceptions,
      };
    }
  }

  // 2. Automatic On'yomi Sound Family fallback for any kanji with an On'yomi reading
  const primaryOn = Array.isArray(k.on) && k.on.length ? k.on[0] : "";
  if (!primaryOn) return null;
  const cleanOn = primaryOn.replace(/[.\-\s]/g, "");
  if (!cleanOn) return null;

  const LEVEL_ORDER = { N5: 1, N4: 2, N3: 3, N2: 4, N1: 5 };
  const matches = KANJI.filter((other) => {
    if (other.char === k.char) return false;
    const oList = Array.isArray(other.on) ? other.on : [];
    // Match on the primary on-reading only so the whole family shares
    // the same main pronunciation (e.g. 水 family: 吹/推/遂/衰/酔, not
    // 塁(ルイ)/剤(ザイ)).
    return oList.length > 0 && oList[0].replace(/[.\-\s]/g, "") === cleanOn;
  }).sort((a, b) => {
    // Prioritize same radical first, then same JLPT level, then easier JLPT levels
    const aSameRad = a.radical === k.radical ? 1 : 0;
    const bSameRad = b.radical === k.radical ? 1 : 0;
    if (bSameRad !== aSameRad) return bSameRad - aSameRad;
    const aSameLvl = a.level === k.level ? 1 : 0;
    const bSameLvl = b.level === k.level ? 1 : 0;
    if (bSameLvl !== aSameLvl) return bSameLvl - aSameLvl;
    return (LEVEL_ORDER[a.level] || 9) - (LEVEL_ORDER[b.level] || 9);
  }).slice(0, 5);

  if (!matches.length) return null;
  return {
    isPhoneticSeries: false,
    component: cleanOn,
    reading: cleanOn,
    romaji: "",
    meaning_bn: "সম-উচ্চারণ পরিবার",
    tipBn: `এই সবগুলো কাঞ্জির প্রধান On'yomi উচ্চারণ একই — 「${cleanOn}」। একসাথে উচ্চারণ মিলিয়ে পড়লে মনে রাখা সহজ হয়!`,
    tts: cleanReadingForTts(cleanOn),
    items: [k, ...matches],
  };
}

/* ---------- Okurigana vs Jukugo Word Builder Engine ---------- */
function getOkuriganaVsJukugoForKanji(k) {
  if (!k) return { okuriganaWords: [], jukugoWords: [] };
  const seen = new Set();
  const pool = [];

  // 1. Direct vocabEntries(k)
  for (const v of vocabEntries(k)) {
    if (v && v.word && !seen.has(v.word)) {
      seen.add(v.word);
      pool.push(v);
    }
  }

  // 2. If pool has fewer than 8 words, supplement from WORD_LIST
  if (pool.length < 8 && Array.isArray(WORD_LIST)) {
    for (const v of WORD_LIST) {
      if (v && v.word && v.word.includes(k.char) && !seen.has(v.word)) {
        seen.add(v.word);
        pool.push(v);
        if (pool.length >= 12) break;
      }
    }
  }

  // 3. Also check k.example if still sparse
  if (k.example && k.example.word && !seen.has(k.example.word)) {
    seen.add(k.example.word);
    pool.push({
      word: k.example.word,
      reading: k.example.reading || "",
      meaning_bn: k.example.meaning_bn || k.example.meaning || "",
      tts: k.example.reading || k.example.word,
    });
  }

  const okuriganaWords = [];
  const jukugoWords = [];

  for (const v of pool) {
    const w = String(v.word || "").trim();
    if (!w) continue;
    const hasHiragana = /[\u3040-\u309f]/.test(w);
    const isSingleChar = w === k.char;
    if (isSingleChar || hasHiragana || v.type === "Kun") {
      if (okuriganaWords.length < 6) okuriganaWords.push(v);
    } else {
      if (jukugoWords.length < 6) jukugoWords.push(v);
    }
  }

  return { okuriganaWords, jukugoWords };
}

function formatOkuriganaHighlight(word, targetChar) {
  return Array.from(String(word || "")).map((ch) => {
    if (/[\u3040-\u309f]/.test(ch)) {
      return `<span class="okuri-tail-ch" title="ওকুরিগানা (হিরাগানা লেজ)">${escapeHtml(ch)}</span>`;
    }
    if (ch === targetChar) {
      return `<span class="okuri-stem-ch">${escapeHtml(ch)}</span>`;
    }
    return `<span>${escapeHtml(ch)}</span>`;
  }).join("");
}

function formatJukugoHighlight(word, targetChar) {
  return Array.from(String(word || "")).map((ch) => {
    if (ch === targetChar) {
      return `<span class="jukugo-target-ch">${escapeHtml(ch)}</span>`;
    }
    return `<span>${escapeHtml(ch)}</span>`;
  }).join("");
}

function renderJukugoEquationMarkup(word, currentTargetChar) {
  if (!word || typeof byChar === "undefined") return "";
  const kanjis = Array.from(String(word)).filter((ch) => byChar[ch]);
  if (kanjis.length < 2) return "";

  return `
    <div class="jukugo-math-row">
      <span class="jmr-badge">কাঞ্জি জোড়</span>
      <div class="jmr-equation">
        ${kanjis.map((ch, idx) => {
          const kEntry = byChar[ch];
          const isTarget = ch === currentTargetChar;
          const kMeaning = primaryMeaning(kEntry);
          return `
            ${idx > 0 ? `<span class="jmr-plus">+</span>` : ""}
            <button type="button" class="jmr-kanji-btn ${isTarget ? "current-kanji" : ""}" data-action="open-kanji" data-char="${ch}" title="${escapeHtml(kMeaning)} (ট্যাপ করে কাঞ্জি দেখুন)">
              <span class="jmr-char" lang="ja">${ch}</span>
              <span class="jmr-meaning">${escapeHtml(kMeaning)}</span>
            </button>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function getDerivedKanjiForChar(char) {
  if (!char || typeof KANJI === "undefined") return [];
  const list = [];
  const seen = new Set([char]);
  for (const k of KANJI) {
    if (seen.has(k.char)) continue;
    let match = false;
    if (k.components && Array.isArray(k.components)) {
      if (k.components.some((c) => c && c.char === char)) match = true;
    }
    if (!match && k.radical === char) {
      match = true;
    }
    if (match) {
      seen.add(k.char);
      list.push(k);
    }
  }
  const levelOrder = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 };
  return list.sort((a, b) => {
    const rA = a.level in levelOrder ? levelOrder[a.level] : 9;
    const rB = b.level in levelOrder ? levelOrder[b.level] : 9;
    return rA - rB || (a.strokes || 0) - (b.strokes || 0);
  });
}

const ROMAJI_TABLE = {
  kya: "きゃ", kyu: "きゅ", kyo: "きょ", sha: "しゃ", shu: "しゅ", sho: "しょ",
  cha: "ちゃ", chu: "ちゅ", cho: "ちょ", nya: "にゃ", nyu: "にゅ", nyo: "にょ",
  hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", mya: "みゃ", myu: "みゅ", myo: "みょ",
  rya: "りゃ", ryu: "りゅ", ryo: "りょ", gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
  ja: "じゃ", ju: "じゅ", jo: "じょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ",
  bya: "びゃ", byu: "びゅ", byo: "びょ", pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ",
  ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ",
  sa: "さ", shi: "し", si: "し", su: "す", se: "せ", so: "そ",
  ta: "た", chi: "ち", ti: "ち", tsu: "つ", tu: "つ", te: "て", to: "と",
  na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
  ha: "は", hi: "ひ", fu: "ふ", hu: "ふ", he: "へ", ho: "ほ",
  ma: "ま", mi: "み", mu: "む", me: "め", mo: "も",
  ya: "や", yu: "ゆ", yo: "よ",
  ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ",
  wa: "わ", wo: "を",
  ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご",
  za: "ざ", ji: "じ", zi: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
  da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど",
  ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ",
  pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
  a: "あ", i: "い", u: "う", e: "え", o: "お",
  nn: "ん", n: "ん"
};

function normalizeSearchText(str) {
  return String(str || "").toLowerCase()
    .replace(/ō/g, "o").replace(/ū/g, "u")
    .replace(/ā/g, "a").replace(/ē/g, "e").replace(/ī/g, "i");
}

function isShortLatinQuery(q) {
  return q.length >= 1 && q.length <= 2 && /^[a-z]+$/.test(q);
}

function exactTextOrGloss(text, qNorm) {
  if (!text || !qNorm) return false;
  const norm = normalizeSearchText(text).trim();
  if (!norm) return false;
  if (norm === qNorm) return true;
  return norm.split(/[,/;|]+/).some((part) => part.trim() === qNorm);
}

function romajiToHiragana(str) {
  // Macron থাকলে কানা-রূপান্তরের আগে দীর্ঘ স্বর বসাই, যাতে tōkyō → toukyou → とうきょう হয়
  let s = String(str || "").toLowerCase()
    .replace(/ō/g, "ou").replace(/ū/g, "uu")
    .replace(/ā/g, "aa").replace(/ī/g, "ii").replace(/ē/g, "ei")
    .replace(/[^a-z]/g, "");
  if (!s) return "";
  let res = "";
  let i = 0;
  while (i < s.length) {
    if (s[i] === s[i + 1] && "bcdfghjklmpqrstvwxyz".includes(s[i]) && s[i] !== "n") {
      res += "っ";
      i++;
      continue;
    }
    let matched = false;
    for (let len = 4; len >= 1; len--) {
      const sub = s.slice(i, i + len);
      if (ROMAJI_TABLE[sub]) {
        res += ROMAJI_TABLE[sub];
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      res += s[i];
      i++;
    }
  }
  return res;
}

function kataToHira(str) {
  return (str || "").replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function scoreKanji(k, query, qHira) {
  const rawQ = String(query || "").trim();
  const q = normalizeSearchText(rawQ);
  if (!q) return 0;
  if (k.char === rawQ) return 100000;

  const qH = qHira || "";
  const onList = (k.on || []).map((r) => kataToHira(r));
  const kunList = (k.kun || []).map((r) => r.replace(/[.-]/g, ""));
  const allReadings = [...onList, ...kunList];
  const romajiList = [...(k.onRomaji || "").split(/,\s*/), ...(k.kunRomaji || "").split(/,\s*/)].map(normalizeSearchText).filter(Boolean);
  const vocabs = (k.vocab || (typeof vocabEntries === "function" ? vocabEntries(k) : []));

  // ছোট English query (১-২ অক্ষর): শুধু হুবহু অর্থ-মিল, কোনো substring নয়
  if (isShortLatinQuery(q)) {
    const exactEn = exactTextOrGloss(k.meaning, q) || exactTextOrGloss(k.meaningEn, q)
      || vocabs.some((v) => exactTextOrGloss(v.meaning, q) || exactTextOrGloss(v.meaningEn, q));
    return exactEn ? 60000 : 0;
  }

  let exact = exactTextOrGloss(k.meaning, q) || exactTextOrGloss(k.meaning_bn, q) || exactTextOrGloss(k.meaningEn, q)
    || allReadings.includes(q) || (qH && allReadings.includes(qH)) || romajiList.includes(q);
  if (!exact) {
    exact = vocabs.some((v) => normalizeSearchText(v.word) === q || normalizeSearchText(v.reading) === q
      || normalizeSearchText(v.romaji) === q || (qH && kataToHira(v.reading) === qH)
      || exactTextOrGloss(v.meaning, q) || exactTextOrGloss(v.meaningEn, q) || exactTextOrGloss(v.meaning_bn, q));
  }
  if (!exact && k.example) {
    exact = exactTextOrGloss(k.example.word, q) || exactTextOrGloss(k.example.reading, q)
      || (qH && kataToHira(k.example.reading) === qH)
      || exactTextOrGloss(k.example.meaning, q) || exactTextOrGloss(k.example.meaning_bn, q);
  }
  if (exact) return 60000;

  // শুরুতে মিল
  let prefix = allReadings.some((r) => r.startsWith(q) || (qH && r.startsWith(qH)))
    || romajiList.some((r) => r.startsWith(q))
    || normalizeSearchText(k.meaning).startsWith(q) || normalizeSearchText(k.meaning_bn).startsWith(q) || normalizeSearchText(k.meaningEn).startsWith(q);
  if (!prefix) {
    prefix = vocabs.some((v) => normalizeSearchText(v.word).startsWith(q) || normalizeSearchText(v.reading).startsWith(q)
      || normalizeSearchText(v.romaji).startsWith(q) || (qH && kataToHira(v.reading).startsWith(qH)));
  }
  if (prefix) return 30000;

  // মাঝখানে মিল
  const haystack = searchBlob(k);
  if (haystack.includes(q) || (qH && haystack.includes(qH))) return 10000;
  return 0;
}

function searchBlob(k) {
  if (k._searchNorm !== undefined) return k._searchNorm;
  const vocabText = vocabEntries(k).flatMap((v) => [v.word, v.reading, v.romaji, v.meaning, v.meaning_bn, v.meaningEn]);
  k._searchNorm = normalizeSearchText([
    k.char, k.meaning, k.meaning_bn, k.meaningEn, k.level, k.radical,
    ...(k.on || []), ...(k.kun || []),
    k.onRomaji, k.kunRomaji,
    k.example?.word, k.example?.reading, k.example?.meaning, k.example?.meaning_bn,
    ...vocabText,
  ].filter(Boolean).join(" "));
  return k._searchNorm;
}

function strokesText(n) {
  return `${n} ${n === 1 ? "stroke" : "strokes"}`;
}

function levelRows() {
  return ["N5", "N4", "N3", "N2", "N1"].map((level) => {
    const s = levelStats(level);
    const sub = `${s.total} kanji`;
    return `
      <button class="level-row" data-action="filter-level" data-level="${level}" aria-label="${level} ${LEVEL_NAMES[level]}, ${s.learned} of ${s.total} learned">
        <span class="level-badge ${level}">${level}</span>
        <span class="level-main">
          <span class="level-title">${LEVEL_NAMES[level]} <span class="level-sub">${sub}</span></span>
          <span class="mini-bar"><span style="width:${s.pct}%"></span></span>
        </span>
        <span class="level-count">${s.learned}/${s.total}</span>
      </button>`;
  }).join("");
}

function studyLevelSelectorMarkup(compact = false) {
  const selected = (typeof activeStudyLevels === "function") ? activeStudyLevels() : ["N4"];
  const allLevels = ["N5", "N4", "N3", "N2", "N1"];
  return `
    <div class="hero-level-bar ${compact ? "compact" : "full"}" role="group" aria-label="Target JLPT study levels">
      <span class="hlb-label">${icon("target", 13)} <span>আমার লক্ষ্য (${selected.join("·")}):</span></span>
      <div class="hlb-chips">
        ${allLevels.map((lvl) => {
          const on = selected.includes(lvl);
          return `
            <button class="hlb-chip ${on ? "active " + lvl : ""}" data-action="toggle-study-level" data-level="${lvl}" aria-pressed="${on}" title="${on ? `${lvl} চালু আছে (বন্ধ করতে চাপুন)` : `${lvl} যোগ করতে চাপুন`}">
              <span class="hlb-check">${on ? "✓" : "+"}</span>
              <span>${lvl}</span>
            </button>`;
        }).join("")}
      </div>
    </div>`;
}

function upcomingNewKanji(limit = 3) {
  const selectedLevels = (typeof activeStudyLevels === "function") ? activeStudyLevels() : ["N4"];
  const targetSet = new Set(selectedLevels);
  const learnedSet = new Set(state.learned || []);
  return KANJI.filter((k) => targetSet.has(k.level) && !learnedSet.has(k.char)).slice(0, limit);
}

function homeGreetingMarkup() {
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? "শুভ সকাল"
    : hour >= 12 && hour < 16 ? "শুভ দুপুর"
    : hour >= 16 && hour < 19 ? "শুভ বিকেল"
    : "শুভ রাত";
  const dueList = (typeof srsDueKanji === "function") ? srsDueKanji() : [];
  const line = dueList.length
    ? `আজ ${dueList.length}টি কাঞ্জির রিভিশন বাকি আছে — একটু করে শুরু করুন।`
    : "আজকের রিভিশন শেষ — চাইলে নতুন কাঞ্জি শিখতে পারেন।";
  return `
    <header class="home-head home-greeting">
      <span class="eyebrow"><span class="live-dot"></span> আজ · KanjiTomo</span>
      <h2 class="greeting-title">${greeting}</h2>
      <p class="greeting-sub">${line}</p>
    </header>`;
}

function homeNextActionMarkup() {
  const dueList = (typeof srsDueKanji === "function") ? srsDueKanji() : [];
  const due = dueList.length;
  if (due > 0) {
    return `
      <section class="home-next-card" aria-label="আজকের রিভিশন">
        <h2 class="home-section-title">আজকের পাঠ</h2>
        <button type="button" class="btn primary home-next-btn" data-action="start-srs-review">
          ${icon("sparkles", 20)} আজকের রিভিশন · ${due} due
        </button>
        <p class="home-next-sub">ভুলে যাওয়ার আগেই ${due}টি কাঞ্জি রিভিশন দিন — FSRS পরের বিরতি হিসাব করবে।</p>
      </section>`;
  }
  const nextChars = upcomingNewKanji(3);
  return `
    <section class="home-next-card" aria-label="নতুন কাঞ্জি শিখুন">
      <h2 class="home-section-title">আজকের পাঠ</h2>
      <button type="button" class="btn primary home-next-btn" data-action="start-new-lesson" ${nextChars.length ? `data-char="${nextChars[0].char}"` : ""}>
        ${icon("book", 20)} নতুন ৩টি শিখুন
      </button>
      <p class="home-next-sub">${nextChars.length ? `প্রথম কাঞ্জি 「${nextChars[0].char}」 দিয়ে শুরু করুন — পরবর্তী ${nextChars.length}টি নতুন কাঞ্জি।` : "আপনার নির্বাচিত লেভেলের সব কাঞ্জি শেখা শেষ। লাইব্রেরি থেকে অন্য লেভেল বেছে নিন।"}</p>
    </section>`;
}

function heroCardMarkup() {
  const today = todayKanji();
  const isFav = state.favorites.includes(today.char);
  const isLearned = state.learned.includes(today.char);

  return `
    <section class="hero-card" id="home-hero-card">
      <h2 class="home-section-title">আজকের কাঞ্জি</h2>
      <div class="hero-head">
        <div class="hero-head-tools">
          <button class="hero-pill-btn" data-action="next-daily-kanji" title="নতুন আরেকটি কাঞ্জি দেখুন" aria-label="Next kanji">
            ${icon("refresh", 13)}
            <span>বদলান</span>
          </button>
          <button class="icon-btn ${isFav ? "active" : ""}" data-action="fav" data-char="${today.char}" aria-label="${isFav ? "Remove from favorites" : "Add to favorites"}">
            ${icon(isFav ? "starFilled" : "star", 20)}
          </button>
        </div>
      </div>
      ${studyLevelSelectorMarkup(true)}
      <button class="hero-tap" data-action="open-kanji" data-char="${today.char}" aria-label="Open details for ${today.char}">
        <span class="hero-char" lang="ja">${today.char}</span>
        <span class="hero-info">
          <span class="hero-meaning">${primaryMeaning(today)}</span>
          ${secondaryMeaning(today) ? `<span class="hero-en">${secondaryMeaning(today)}</span>` : ""}
          <span class="hero-reading" lang="ja">${today.on[0] || ""}${today.kun[0] ? " · " + today.kun[0] : ""}</span>
          <span class="hero-tags">
            <span class="level-badge ${today.level}">JLPT ${today.level}</span>
            <span class="mini">${strokesText(today.strokes)}</span>
            ${isLearned ? `<span class="level-badge N5">Learned</span>` : `<span class="mini hero-unlearned-tag">নতুন কাঞ্জি</span>`}
          </span>
        </span>
      </button>
      <div class="hero-actions">
        <button class="btn primary" data-action="open-kanji" data-char="${today.char}">
          ${icon("book", 18)} বিস্তারিত শিখুন
        </button>
        <button class="btn ${isLearned ? "tonal" : "ghost"}" data-action="hero-learn" data-char="${today.char}">
          ${isLearned ? `${icon("check", 17)} শিখা হয়েছে · পরেরটি` : `${icon("check", 17)} শিখলাম · পরেরটি`}
        </button>
      </div>
      <div class="hero-watermark" lang="ja" aria-hidden="true">${today.char}</div>
    </section>`;
}

function homeAccountBarMarkup() {
  const fb = window.firebaseSync;
  const user = fb ? fb.currentUser : null;

  // Once signed in with Google, hide the banner on Home (name is in the header & photo is in topbar)
  if (user) {
    return "";
  }

  return `
    <div class="home-account-bar">
      <div class="hab-user">
        <span class="hab-google-badge">${icon("google", 16)}</span>
        <div class="hab-copy">
          <strong>Google দিয়ে সাইন-ইন করুন</strong>
          <span>আপনার নাম দেখাতে ও সব ডিভাইসে কাঞ্জি প্রগ্রেস অটো-সিঙ্ক করতে কানেক্ট করুন</span>
        </div>
      </div>
      <div class="hab-actions">
        <button class="btn google-mini-btn" data-action="google-signin">
          ${icon("google", 14)} <span>Continue with Google</span>
        </button>
      </div>
    </div>`;
}

function formatStudyDuration(sec = 0) {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function studySessionHomeCardMarkup() {
  return `
    <section class="home-toolkit-card">
      <h2 class="home-section-title">স্টাডি টুলকিট</h2>
      <div class="home-quick-drills">
        <button type="button" class="hqd-btn flashcard" data-action="quick-flashcards">
          <span class="hqd-icon">${icon("grid", 18)}</span>
          <span class="hqd-copy">
            <strong>ফ্ল্যাশকার্ড ড্রিল</strong>
            <span>দ্রুত রিভিশন</span>
          </span>
        </button>
        <button type="button" class="hqd-btn listening" data-action="quick-listening">
          <span class="hqd-icon">${icon("volume", 18)}</span>
          <span class="hqd-copy">
            <strong>লিসেনিং কুইজ</strong>
            <span>শুনে কাঞ্জি চেনা</span>
          </span>
        </button>
        <button type="button" class="hqd-btn lookalike" data-action="open-confusable">
          <span class="hqd-icon">${icon("search", 18)}</span>
          <span class="hqd-copy">
            <strong>যমজ কাঞ্জি</strong>
            <span>এক রকম কাঞ্জি</span>
          </span>
        </button>
        <button type="button" class="hqd-btn kana" data-action="open-kana">
          <span class="hqd-icon">${icon("lang", 18)}</span>
          <span class="hqd-copy">
            <strong>কানা চার্ট ও বোর্ড</strong>
            <span>ভয়েস ও হ্যান্ডরাইটিং</span>
          </span>
        </button>
      </div>
    </section>`;
}

function renderHome() {
  const learned = learnedList();
  const selectedLevels = (typeof activeStudyLevels === "function") ? activeStudyLevels() : ["N4"];
  const targetSet = new Set(selectedLevels);
  const targetTotalKanji = KANJI.filter((k) => targetSet.has(k.level));
  const targetLearnedCount = targetTotalKanji.filter((k) => state.learned.includes(k.char)).length;
  const totalPoolLen = targetTotalKanji.length || KANJI.length;
  const pct = Math.round((targetLearnedCount / totalPoolLen) * 100);
  const remaining = Math.max(0, totalPoolLen - targetLearnedCount);
  const upcoming = targetTotalKanji.filter((k) => !state.learned.includes(k.char)).slice(0, 8);
  const streakCount = streak();
  const dueList = (typeof srsDueKanji === "function") ? srsDueKanji() : [];

  return `
    ${homeGreetingMarkup()}

    <div class="home-focus-band">
      ${homeNextActionMarkup()}

      <div class="home-stat-strip stat-row" aria-label="আজকের সংক্ষিপ্ত পরিসংখ্যান">
        <div class="stat"><span class="stat-value">${learned.length}</span><span class="stat-label">শিখা কাঞ্জি</span></div>
        <div class="stat"><span class="stat-value">${streakCount}</span><span class="stat-label">দিনের ধারা</span></div>
        <div class="stat"><span class="stat-value">${accuracy()}%</span><span class="stat-label">কুইজ সঠিকতা</span></div>
      </div>
    </div>

    ${heroCardMarkup()}

    <div class="home-sections">
    <section class="srs-card ${dueList.length ? "is-due" : ""}">
      <h2 class="home-section-title">রিভিশন ড্যাশবোর্ড</h2>
      <div class="srs-head">
        <span class="srs-badge">${icon(dueList.length ? "refresh" : "check", 13)} Spaced Repetition (FSRS)</span>
        <span class="small muted">${dueList.length} due</span>
      </div>
      <h3>${dueList.length ? "আজকের রিভিশন প্রস্তুত" : "সব রিভিশন সম্পন্ন!"}</h3>
      <p>${dueList.length ? "ভুলে যাওয়ার আগেই এই কাঞ্জিগুলো রিভিশন দিয়ে স্মৃতিতে স্থায়ী করুন।" : "দারুন! আজকের মতো সব রিভিশন শেষ। নতুন কাঞ্জি শিখুন অথবা কুইজ খেলুন।"}</p>

      <div class="srs-dashboard-grid">
        ${(() => {
          const sc = (typeof srsStageCounts === "function") ? srsStageCounts() : { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
          const apprentice = (sc[1] || 0) + (sc[2] || 0);
          const guru = sc[3] || 0;
          const master = sc[4] || 0;
          const enlightened = sc[5] || 0;
          const burned = sc[6] || 0;
          return `
            <div class="srs-dash-item teal">
              <strong>${apprentice}</strong>
              <span>শিক্ষানবিস</span>
            </div>
            <div class="srs-dash-item lav">
              <strong>${guru}</strong>
              <span>গুরু</span>
            </div>
            <div class="srs-dash-item amber">
              <strong>${master}</strong>
              <span>ওস্তাদ</span>
            </div>
            <div class="srs-dash-item coral">
              <strong>${enlightened}</strong>
              <span>সিদ্ধহস্ত</span>
            </div>
            <div class="srs-dash-item gold">
              <strong>${burned}</strong>
              <span>স্থায়ী স্মৃতি</span>
            </div>
          `;
        })()}
      </div>

      ${dueList.length ? `
        <div class="srs-chips">
          ${dueList.slice(0, 8).map((k) => `<span class="srs-chip" lang="ja">${k.char}</span>`).join("")}
          ${dueList.length > 8 ? `<span class="small muted">+${dueList.length - 8} more</span>` : ""}
        </div>
        <button class="btn primary wide" data-action="start-srs-review">
          ${icon("sparkles", 16)} Start Review · রিভিশন শুরু করুন (${dueList.length})
        </button>` : ""}
    </section>

    ${studySessionHomeCardMarkup()}

    <section class="progress-card">
      <h2 class="home-section-title">অগ্রগতি</h2>
      <div class="ring" style="--p:${pct}">
        <div class="ring-inner"><strong>${pct}%</strong><span>of ${totalPoolLen}</span></div>
      </div>
      <div class="progress-copy">
        <h3>${remaining === 0 ? `${selectedLevels.join(" + ")} সম্পন্ন!` : `লক্ষ্য: ${selectedLevels.join(" + ")}`}</h3>
        <p>${remaining === 0 ? "আপনার নির্বাচিত লেভেলের সব কাঞ্জি শেখা শেষ! নতুন লেভেল যোগ করুন।" : `${selectedLevels.join(" ও ")} লেভেলে আরও ${remaining}টি কাঞ্জি বাকি আছে (${targetLearnedCount}/${totalPoolLen})।`}</p>
        <span class="level-badge N4">${currentRank(learned.length)}</span>
      </div>
      <div class="progress-insights" aria-label="সাপ্তাহিক অগ্রগতি ও ধারা">
        <span class="progress-insight"><strong>${streakCount}</strong> দিনের ধারা</span>
        <span class="progress-insight"><strong>${dueList.length}</strong> আজকের due</span>
        <span class="progress-insight"><strong>${learned.length}</strong> মোট শিখা</span>
      </div>
    </section>

    <section class="section up-next-section">
      <div class="section-head">
        <h2 class="home-section-title">পরবর্তী কাঞ্জি <span class="small muted">(${selectedLevels.join(" · ")})</span></h2>
        <button class="text-link" data-action="see-all">See all ${icon("arrowRight", 14)}</button>
      </div>
      ${upcoming.length ? `
        <div class="hscroll">
          ${upcoming.map((k) => `
            <button class="mini-card" data-action="open-kanji" data-char="${k.char}" aria-label="${k.char}, ${primaryMeaning(k)}${secondaryMeaning(k) ? ", " + secondaryMeaning(k) : ""}">
              <span class="mini-char" lang="ja">${k.char}</span>
              <span class="mini-meaning">${primaryMeaning(k)}</span>
              <span class="mini-strokes">${k.level} · ${strokesText(k.strokes)}</span>
            </button>`).join("")}
        </div>` : `
        <div class="empty-state">
          <span class="empty-emoji">完</span>
          <strong>Deck complete</strong>
          <p>Every kanji in your selected levels is marked as learned.</p>
        </div>`}
    </section>

    <section class="section levels-section">
      <div class="section-head">
        <h2 class="home-section-title">লেভেল</h2>
        <span class="small muted">JLPT</span>
      </div>
      <div class="level-list">${levelRows()}</div>
    </section>

    ${lifeHomeCardMarkup()}

    ${homeAccountBarMarkup()}
    </div>
  `;
}


function filteredKanji() {
  const rawQ = searchQuery.trim();
  const q = normalizeSearchText(rawQ);
  const goalSet = new Set((typeof activeStudyLevels === "function") ? activeStudyLevels() : ["N4"]);
  const qHira = q ? kataToHira(romajiToHiragana(rawQ) || q) : "";

  // 1. Filter candidates
  const candidates = KANJI.filter((k) => {
    if (browseFilter === "saved" && !state.favorites.includes(k.char)) return false;
    if (browseFilter === "notes" && !(state.notes && state.notes[k.char] && state.notes[k.char].trim())) return false;
    // সার্চ query থাকলে goal-level সীমা তুলে দেওয়া হয়
    if (!q && browseFilter === "goal" && !goalSet.has(k.level)) return false;
    if (browseFilter !== "all" && browseFilter !== "saved" && browseFilter !== "notes" && browseFilter !== "goal" && k.level !== browseFilter) return false;
    if (browseCategory !== "all" && !(k.categories || []).includes(browseCategory)) return false;
    if (!q) return true;
    if (scoreKanji(k, rawQ, qHira) > 0) return true;
    if (isShortLatinQuery(q)) return false;
    const haystack = searchBlob(k);
    if (haystack.includes(q) || (qHira && haystack.includes(qHira))) return true;
    const userNote = (state.notes && state.notes[k.char]) ? normalizeSearchText(state.notes[k.char]) : "";
    if (userNote && userNote.includes(q)) return true;
    return false;
  });

  // 2. If no search query, return default dataset order
  if (!q) return candidates;

  // 3. Multi-Tier Cognitive Relevance Ranking
  const LEVEL_PRIORITY = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
  return candidates.map((k, origIdx) => {
    const score = scoreKanji(k, rawQ, qHira) || 1;
    return { k, score, origIdx };
  }).sort((a, b) => {
    // 1st: Relevance score (highest first)
    if (b.score !== a.score) return b.score - a.score;
    // 2nd: Active study level preference
    const aInGoal = goalSet.has(a.k.level) ? 1 : 0;
    const bInGoal = goalSet.has(b.k.level) ? 1 : 0;
    if (bInGoal !== aInGoal) return bInGoal - aInGoal;
    // 3rd: JLPT Level priority (N5 -> N4 -> N3 -> N2 -> N1)
    const aLvl = LEVEL_PRIORITY[a.k.level] || 0;
    const bLvl = LEVEL_PRIORITY[b.k.level] || 0;
    if (bLvl !== aLvl) return bLvl - aLvl;
    // 4th: Original array index
    return a.origIdx - b.origIdx;
  }).map((item) => item.k);
}

function kanjiCardMarkup(k, idx = 0) {
  const fav = state.favorites.includes(k.char);
  const learned = state.learned.includes(k.char);
  const hasNote = Boolean(state.notes && state.notes[k.char] && state.notes[k.char].trim());
  const srs = (learned && typeof srsInfoForChar === "function") ? srsInfoForChar(k.char) : null;
  const delay = Math.min(idx % 24, 18) * 12;
  return `
    <button class="kanji-card kc-reveal" style="--kc-delay:${delay}ms" data-action="open-kanji" data-char="${k.char}" aria-label="${k.char}, ${primaryMeaning(k)}${secondaryMeaning(k) ? ", " + secondaryMeaning(k) : ""}, JLPT ${k.level}">
      <span class="kc-top">
        <span class="level-dot ${k.level}"></span>
        ${srs ? `<span class="kc-srs-badge ${srs.color}">${srs.nameBn || `ধাপ ${srs.stage}`}</span>` : ""}
        ${hasNote ? `<span class="kc-note-dot" title="ব্যক্তিগত নোট আছে">📝</span>` : ""}
        ${fav ? `<span class="kc-fav">${icon("starFilled", 12)}</span>` : ""}
      </span>
      <span class="kc-char" lang="ja">${k.char}</span>
      ${k.primaryReading ? `<span class="kc-primary-reading" lang="ja">${escapeHtml(k.primaryReading.display)}</span>` : ""}
      <span class="kc-meaning">${primaryMeaning(k)}</span>
      ${learned ? `<span class="kc-learned">${icon("check", 10)}</span>` : ""}
    </button>`;
}

function kanjiSkeletonCardMarkup(idx = 0, extraClass = "") {
  const delay = (idx % 12) * 40;
  return `
    <div class="kanji-card kanji-skeleton ${extraClass}" style="--sk-delay:${delay}ms" aria-hidden="true">
      <span class="kc-top">
        <span class="sk-bone sk-dot"></span>
        <span class="sk-bone sk-badge"></span>
      </span>
      <span class="sk-bone sk-char"></span>
      <span class="sk-bone sk-meaning"></span>
    </div>`;
}

function kanjiSkeletonMarkup(count = 24, extraClass = "") {
  const cards = [];
  for (let i = 0; i < count; i++) {
    cards.push(kanjiSkeletonCardMarkup(i, extraClass));
  }
  return cards.join("");
}

function kanjiGridMarkup(fullList) {
  const list = fullList || filteredKanji();
  if (!list.length) {
    const saved = browseFilter === "saved";
    const notesOnly = browseFilter === "notes";
    return `
      <div class="empty-state" style="grid-column:1/-1">
        <span class="empty-emoji">${notesOnly ? "📝" : "漢"}</span>
        <strong>${saved ? "Nothing saved yet" : notesOnly ? "কোনো ব্যক্তিগত নোট নেই" : "No kanji found"}</strong>
        <p>${saved ? "Tap the star on any kanji to build your own review deck." : notesOnly ? "যেকোনো কাঞ্জি ওপেন করে 'আমার ব্যক্তিগত নোট' বক্সে আপনার নিজের ট্রিক লিখে সংরক্ষণ করুন।" : browseCategory !== "all" ? "Try another category, level or search word." : "Try another word, reading or level filter."}</p>
      </div>`;
  }
  const limit = (typeof kanjiLimit === "number" && kanjiLimit > 0) ? kanjiLimit : 72;
  const shown = list.slice(0, limit);
  return shown.map((k, idx) => kanjiCardMarkup(k, idx)).join("");
}

function syncKanjiPaginationUI(list) {
  const limit = (typeof kanjiLimit === "number" && kanjiLimit > 0) ? kanjiLimit : 72;
  const shownCount = Math.min(list.length, limit);
  const remaining = Math.max(0, list.length - shownCount);

  const count = document.getElementById("kanji-count");
  if (count) {
    count.textContent = list.length > shownCount
      ? `Showing ${shownCount} of ${list.length} kanji${searchQuery ? " found" : ""}`
      : `${list.length} kanji${searchQuery ? " found" : ""}`;
  }

  const topicCountEl = document.getElementById("kanji-topic-count");
  if (topicCountEl) {
    const catCount = KANJI.filter((k) => browseCategory === "all" || (k.categories || []).includes(browseCategory)).length;
    topicCountEl.textContent = `${catCount} kanji`;
  }

  const wrap = document.getElementById("kanji-more-wrap");
  if (wrap) {
    wrap.classList.toggle("hidden", remaining === 0);
  }
  const shownLabel = document.getElementById("kanji-shown-label");
  if (shownLabel) {
    shownLabel.textContent = `${shownCount} / ${list.length} kanji loaded`;
  }
  const moreBtn = document.getElementById("kanji-more");
  if (moreBtn) {
    const nextBatch = Math.min(72, remaining);
    moreBtn.disabled = false;
    moreBtn.innerHTML = `<span>আরও ${nextBatch}টি কাঞ্জি দেখুন (${remaining}টি বাকি)</span>${icon("arrowRight", 15)}`;
  }
}

let kanjiHydrateTimer = null;

function scheduleKanjiHydration(delayMs = 150) {
  if (kanjiHydrateTimer) {
    clearTimeout(kanjiHydrateTimer);
    kanjiHydrateTimer = null;
  }
  kanjiHydrateTimer = setTimeout(() => {
    kanjiHydrateTimer = null;
    const grid = document.getElementById("kanji-grid");
    if (!grid) return;
    const list = filteredKanji();
    grid.innerHTML = kanjiGridMarkup(list);
    grid.setAttribute("aria-busy", "false");
    syncKanjiPaginationUI(list);
    if (typeof setupKanjiInfiniteScroll === "function") {
      setupKanjiInfiniteScroll();
    }
  }, delayMs);
}

function renderKanjiGrid(options = {}) {
  if (kanjiHydrateTimer) {
    clearTimeout(kanjiHydrateTimer);
    kanjiHydrateTimer = null;
  }
  const list = filteredKanji();
  const grid = document.getElementById("kanji-grid");
  const useSkeleton = options.showSkeleton !== false && list.length > 0 && typeof window !== "undefined";
  if (grid) {
    if (useSkeleton) {
      const skCount = Math.min(24, list.length);
      grid.setAttribute("aria-busy", "true");
      grid.innerHTML = kanjiSkeletonMarkup(skCount);
      syncKanjiPaginationUI(list);
      scheduleKanjiHydration(typeof options.delay === "number" ? options.delay : 140);
      return;
    }
    grid.setAttribute("aria-busy", "false");
    grid.innerHTML = kanjiGridMarkup(list);
  }
  syncKanjiPaginationUI(list);
  if (typeof setupKanjiInfiniteScroll === "function") {
    setupKanjiInfiniteScroll();
  }
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "N5", label: "N5" },
  { id: "N4", label: "N4" },
  { id: "N3", label: "N3" },
  { id: "N2", label: "N2" },
  { id: "N1", label: "N1" },
  { id: "saved", label: "Saved", starred: true },
  { id: "notes", label: "Notes 📝" },
];

function renderBrowse() {
  const list = filteredKanji();
  const limit = (typeof kanjiLimit === "number" && kanjiLimit > 0) ? kanjiLimit : 72;
  const shownCount = Math.min(list.length, limit);
  const remaining = Math.max(0, list.length - shownCount);
  const nextBatch = Math.min(72, remaining);
  const categoryCount = KANJI.filter((k) => browseCategory === "all" || (k.categories || []).includes(browseCategory)).length;
  const vocabCount = ((typeof DATA_META !== "undefined" && DATA_META.words) || WORD_LIST.length).toLocaleString();
  const useInitialSkeleton = list.length > 0 && typeof requestAnimationFrame === "function";
  if (useInitialSkeleton) {
    scheduleKanjiHydration(160);
  }


  const isSearching = Boolean(searchQuery && searchQuery.trim());

  return `
    <div class="view-head browse-view-head ${isSearching ? "search-collapsed" : ""}">
      <span class="eyebrow">Library</span>
      <h2>Kanji</h2>
      <p>লক্ষ্য অনুযায়ী কাঞ্জি — মোট ${KANJI.length}টি কাঞ্জি থেকে লেভেল, বিষয় বা অর্থ দিয়ে খুঁজুন।</p>
    </div>

    <div class="browse-controls-card" id="browse-controls-card">
      <div class="search-bar-row">
        <div class="search-field">
          ${icon("search", 20)}
          <input id="kanji-search" type="search" value="${escapeHtml(searchQuery)}" placeholder="কাঞ্জি, বাংলা অর্থ বা উচ্চারণ খুঁজুন…" autocomplete="off" spellcheck="false" aria-label="Search kanji" />
          <button class="search-clear ${searchQuery ? "" : "hidden"}" data-action="clear-search" aria-label="Clear search">${icon("x", 16)}</button>
        </div>
        <button type="button" class="search-done-btn" data-action="exit-search-focus" aria-label="Exit search">সম্পন্ন</button>
      </div>

      <div class="filter-block browse-level-filter">
        <div class="filter-block-head">
          <span class="eyebrow">JLPT Level</span>
          <span class="small muted">Filter by proficiency</span>
        </div>
        <div class="chips seg-track scroll-hint-chips" role="tablist" aria-label="Filter kanji">
          <button class="chip ${browseFilter === "goal" ? "active" : ""}" data-action="filter" data-filter="goal" role="tab" aria-selected="${browseFilter === "goal"}">
            🎯 লক্ষ্য (${((typeof activeStudyLevels === "function") ? activeStudyLevels() : ["N4"]).join("·")})
          </button>
          ${FILTERS.map((f) => `
            <button class="chip ${browseFilter === f.id ? "active" : ""}" data-action="filter" data-filter="${f.id}" role="tab" aria-selected="${browseFilter === f.id}">
              ${f.starred ? icon("star", 14) : ""}${f.label}
            </button>`).join("")}
        </div>
      </div>

      <div class="filter-block browse-topic-filter ${isSearching ? "search-collapsed" : ""}">
        <div class="filter-block-head">
          <span class="eyebrow">Topic · বিষয়</span>
          <span class="small muted" id="kanji-topic-count">${categoryCount} kanji</span>
        </div>
        <div class="chips soft-chips scroll-hint-chips" role="group" aria-label="Filter by topic">
          <button class="chip ${browseCategory === "all" ? "active" : ""}" data-action="filter-category" data-category="all" aria-pressed="${browseCategory === "all"}">All topics</button>
          ${KANJI_CATEGORIES.map((c) => `
            <button class="chip ${browseCategory === c.id ? "active" : ""}" data-action="filter-category" data-category="${c.id}" aria-pressed="${browseCategory === c.id}">
              ${escapeHtml(c.bn)}
            </button>`).join("")}
        </div>
      </div>
    </div>

    <section class="ref-hub ${isSearching ? "search-collapsed" : ""}" id="browse-ref-hub" aria-label="Study tools and reference guides">
      <div class="ref-hub-head">
        <span class="eyebrow">Study Toolkit · সহায়িকা ও টুলস</span>
        <span class="ref-hub-sub">7 interactive modules</span>
      </div>
      <div class="ref-entries">
        <button class="ref-entry kana" data-action="open-kana">
          <span class="ref-entry-glyph" lang="ja" aria-hidden="true">あ</span>
          <span class="ref-entry-copy">
            <span class="ref-entry-title-row">
              <strong>Hiragana &amp; Katakana</strong>
              <span class="ref-entry-pill" lang="ja">かな · ১০৪ বর্ণ</span>
            </span>
            <span class="ref-entry-sub">চার্ট, বাংলা উচ্চারণ, ভয়েস ও বড় লেখার বোর্ড</span>
          </span>
          <span class="ref-entry-arrow" aria-hidden="true">${icon("arrowRight", 16)}</span>
        </button>

        <button class="ref-entry confusable" data-action="open-confusable">
          <span class="ref-entry-glyph" lang="ja" aria-hidden="true">似</span>
          <span class="ref-entry-copy">
            <span class="ref-entry-title-row">
              <strong>Look-Alike Kanji</strong>
              <span class="ref-entry-pill" lang="ja">類似漢字 · তুলনা</span>
            </span>
            <span class="ref-entry-sub">দেখতে একই রকম যমজ কাঞ্জির পার্থক্য ও কৌশল</span>
          </span>
          <span class="ref-entry-arrow" aria-hidden="true">${icon("arrowRight", 16)}</span>
        </button>

        <button class="ref-entry radicals" data-action="open-radicals">
          <span class="ref-entry-glyph" lang="ja" aria-hidden="true">部</span>
          <span class="ref-entry-copy">
            <span class="ref-entry-title-row">
              <strong>Radicals</strong>
              <span class="ref-entry-pill" lang="ja">部首 · ${RADICALS.length}</span>
            </span>
            <span class="ref-entry-sub">${RADICALS.length} radicals with Bengali &amp; English meanings</span>
          </span>
          <span class="ref-entry-arrow" aria-hidden="true">${icon("arrowRight", 16)}</span>
        </button>

        <button class="ref-entry words" data-action="open-words">
          <span class="ref-entry-glyph" lang="ja" aria-hidden="true">語</span>
          <span class="ref-entry-copy">
            <span class="ref-entry-title-row">
              <strong>Words</strong>
              <span class="ref-entry-pill" lang="ja">単語 · ${vocabCount}</span>
            </span>
            <span class="ref-entry-sub">${vocabCount} vocabulary words &amp; audio</span>
          </span>
          <span class="ref-entry-arrow" aria-hidden="true">${icon("arrowRight", 16)}</span>
        </button>

        <button class="ref-entry grammar" data-action="open-grammar">
          <span class="ref-entry-glyph" lang="ja" aria-hidden="true">文</span>
          <span class="ref-entry-copy">
            <span class="ref-entry-title-row">
              <strong>Grammar</strong>
              <span class="ref-entry-pill" lang="ja">文法 · N5–N3</span>
            </span>
            <span class="ref-entry-sub">N5–N3 বাংলা ব্যাকরণ সহায়িকা</span>
          </span>
          <span class="ref-entry-arrow" aria-hidden="true">${icon("arrowRight", 16)}</span>
        </button>

        <button class="ref-entry reader" data-action="open-reader">
          <span class="ref-entry-glyph" lang="ja" aria-hidden="true">読</span>
          <span class="ref-entry-copy">
            <span class="ref-entry-title-row">
              <strong>Text Reader</strong>
              <span class="ref-entry-pill" lang="ja">読解 · Analyzer</span>
            </span>
            <span class="ref-entry-sub">ফুরিগানা ও কাঞ্জি অ্যানালাইজার</span>
          </span>
          <span class="ref-entry-arrow" aria-hidden="true">${icon("arrowRight", 16)}</span>
        </button>

        <button class="ref-entry printable" data-action="open-printable">
          <span class="ref-entry-glyph" lang="ja" aria-hidden="true">練</span>
          <span class="ref-entry-copy">
            <span class="ref-entry-title-row">
              <strong>Printable Grid</strong>
              <span class="ref-entry-pill" lang="ja">原稿用紙 · PDF</span>
            </span>
            <span class="ref-entry-sub">হাতের লেখা অনুশীলনের PDF শিট</span>
          </span>
          <span class="ref-entry-arrow" aria-hidden="true">${icon("arrowRight", 16)}</span>
        </button>
      </div>
    </section>

    <div class="results-meta">
      <span id="kanji-count">${list.length > shownCount ? `Showing ${shownCount} of ${list.length} kanji${searchQuery ? " found" : ""}` : `${list.length} kanji${searchQuery ? " found" : ""}`}</span>
      <div class="results-meta-right">
        ${(() => {
          const learnedSet = new Set((state && state.learned) || []);
          const firstUnlearnedIdx = list.findIndex((k) => !learnedSet.has(k.char));
          const hasLearnedInList = list.some((k) => learnedSet.has(k.char));
          if (hasLearnedInList && firstUnlearnedIdx > 0) {
            const nextK = list[firstUnlearnedIdx];
            return `
              <button type="button" class="resume-limit-btn" data-action="jump-resume-kanji" data-char="${nextK.char}" data-index="${firstUnlearnedIdx}" title="যেখান থেকে শেখা বাকি আছে (#${firstUnlearnedIdx + 1}: ${nextK.char}) সেখান থেকে শুরু করুন">
                <span>▶ যেখান থেকে বাকি (#${firstUnlearnedIdx + 1} ${nextK.char})</span>
              </button>
            `;
          }
          return `<span>Tap a card to study</span>`;
        })()}
      </div>
    </div>

    <div class="kanji-grid" id="kanji-grid" aria-busy="${useInitialSkeleton ? "true" : "false"}">${useInitialSkeleton ? kanjiSkeletonMarkup(Math.min(24, list.length)) : kanjiGridMarkup(list)}</div>

    <div id="kanji-more-wrap" class="kanji-more-wrap ${remaining > 0 ? "" : "hidden"}">
      <span id="kanji-shown-label" class="kanji-shown-label">${shownCount} / ${list.length} kanji loaded</span>
      <button class="btn tonal kanji-more-btn" id="kanji-more" data-action="kanji-more">
        <span>আরও ${nextBatch}টি কাঞ্জি দেখুন (${remaining}টি বাকি)</span>${icon("arrowRight", 15)}
      </button>
    </div>
  `;
}

/* ---------- Words ---------- */

function wordSearchBlob(w) {
  if (w._searchNorm !== undefined) return w._searchNorm;
  w._searchNorm = normalizeSearchText([w.word, w.reading, w.romaji, w.meaning, w.meaning_bn, w.meaningEn].filter(Boolean).join(" "));
  return w._searchNorm;
}

function wordMatchTier(w, q, qHira) {
  const exactMeaning = exactTextOrGloss(w.meaning, q) || exactTextOrGloss(w.meaningEn, q);
  // ছোট English query (১-২ অক্ষর): শুধু হুবহু অর্থ-মিল, substring নয়
  if (isShortLatinQuery(q)) return exactMeaning ? 0 : -1;

  const wordN = normalizeSearchText(w.word);
  const readN = normalizeSearchText(w.reading);
  const romN = normalizeSearchText(w.romaji);
  const readH = kataToHira(w.reading || "");

  if (wordN === q || readN === q || romN === q || (qHira && readH === qHira) || exactMeaning || exactTextOrGloss(w.meaning_bn, q)) return 0;

  const enN = normalizeSearchText(w.meaning);
  const enAltN = normalizeSearchText(w.meaningEn);
  const bnN = normalizeSearchText(w.meaning_bn);
  if (wordN.startsWith(q) || readN.startsWith(q) || romN.startsWith(q) || (qHira && readH.startsWith(qHira))
    || enN.startsWith(q) || enAltN.startsWith(q) || bnN.startsWith(q)) return 1;

  if (wordSearchBlob(w).includes(q) || (qHira && readH.includes(qHira))) return 2;
  return -1;
}

function filteredWords() {
  const q = normalizeSearchText(wordsQuery.trim());
  const qHira = q ? kataToHira(romajiToHiragana(wordsQuery.trim()) || q) : "";
  const scored = [];
  for (const w of WORD_LIST) {
    if (wordsLevel !== "all") {
      if (wordsLevel === "N2+") {
        if (w.jlpt !== "N2" && w.jlpt !== "N1") continue;
      } else if (w.jlpt !== wordsLevel) {
        continue;
      }
    }
    if (wordsTopic !== "all" && !(w.topics || []).includes(wordsTopic)) continue;
    if (!matchesWordPos(w.pos, wordsPos)) continue;
    if (!q) { scored.push({ w, tier: 0 }); continue; }
    const tier = wordMatchTier(w, q, qHira);
    if (tier >= 0) scored.push({ w, tier });
  }
  // হুবহু মিল (0) → শুরুতে মিল (1) → মাঝখানে মিল (2); ভেতরে WORD_LIST-এর মূল ক্রম (stable sort)
  scored.sort((a, b) => a.tier - b.tier);
  return scored.map((x) => x.w);
}

function wordListMarkup(list) {
  return list.map((w) => {
    const en = w.meaning_bn ? (w.meaningEn || w.meaning) : w.meaningEn;
    const pos = w.pos ? String(w.pos).split(";")[0].trim() : "";
    return `
      <article class="word-card${w.tts ? " has-speak" : ""}">
        <span class="word-jp">
          ${pitchAccentMarkup(w)}
          <span class="vocab-word">${w.ruby || escapeHtml(w.word)}</span>
          ${w.kanjiForm ? `<span class="word-kanji" title="কাঞ্জি রূপ">(${escapeHtml(w.kanjiForm)})</span>` : ""}
          ${w.reading ? `<span class="vocab-reading">${escapeHtml(w.reading)}</span>` : ""}
        </span>
        <span class="word-body">
          <span class="word-meaning">${escapeHtml(w.meaning_bn || w.meaningEn || w.meaning || "")}</span>
          ${en && en !== w.meaning_bn ? `<span class="word-en">${escapeHtml(en)}</span>` : ""}
          ${w.situationBn ? `<span class="word-situation">${icon("pin", 11)}<span>${escapeHtml(w.situationBn)}</span></span>` : ""}
        </span>
        <span class="word-tags">
          ${w.jlpt ? `<span class="tag-pill ${w.jlpt}">${w.jlpt}</span>` : ""}
          ${pos ? `<span class="tag-pill">${escapeHtml(posLabel(pos))}</span>` : ""}
          ${(w.topics || []).slice(0, 2).map((t) => `<span class="tag-pill soft">${escapeHtml(topicLabel(t))}</span>`).join("")}
        </span>
        ${w.tts ? `<button class="speak-btn" data-action="speak" data-text="${escapeHtml(w.tts)}" aria-label="Speak ${escapeHtml(w.word)}">${icon("volume", 16)}</button>` : ""}
      </article>`;
  }).join("");
}

function renderWords() {
  const all = filteredWords();
  const shown = all.slice(0, wordsLimit);
  const remaining = all.length - shown.length;
  const loadingBanner = (typeof dataLoadingBanner === "function" && typeof VocabDataLoader !== "undefined")
    ? dataLoadingBanner([VocabDataLoader], "শব্দের তথ্য") : "";
  const topicCount = WORD_LIST.filter((w) => wordsTopic === "all" || (w.topics || []).includes(wordsTopic)).length;
  const posCount = WORD_LIST.filter((w) => matchesWordPos(w.pos, wordsPos)).length;

  return `
    <button class="back-link" data-action="open-browse">${icon("arrowLeft", 15)} Kanji library</button>

    <div class="view-head">
      <span class="eyebrow">Library</span>
      <h2>Words</h2>
      <p>Every vocabulary word behind the deck — search, filter by topic, level or part of speech, and tap the speaker to hear it.</p>
    </div>

    ${loadingBanner}

    <div class="search-field">
      ${icon("search", 20)}
      <input id="word-search" type="search" value="${escapeHtml(wordsQuery)}" placeholder="Search word, reading or meaning…" autocomplete="off" spellcheck="false" aria-label="Search vocabulary" />
      <button class="search-clear ${wordsQuery ? "" : "hidden"}" data-action="clear-word-search" aria-label="Clear search">${icon("x", 16)}</button>
    </div>

    <div class="filter-block">
      <div class="filter-block-head">
        <span class="eyebrow">Level</span>
      </div>
      <div class="chips soft-chips seg-track" role="group" aria-label="Filter words by level">
        <button class="chip ${wordsLevel === "all" ? "active" : ""}" data-action="word-level" data-level="all" aria-pressed="${wordsLevel === "all"}">All</button>
        ${WORD_LEVELS.map((level) => `
          <button class="chip ${wordsLevel === level ? "active" : ""}" data-action="word-level" data-level="${level}" aria-pressed="${wordsLevel === level}">${level}</button>`).join("")}
      </div>
    </div>

    <div class="filter-block">
      <div class="filter-block-head">
        <span class="eyebrow">Topic</span>
        <span class="small muted">${topicCount} word${topicCount === 1 ? "" : "s"}</span>
      </div>
      <div class="chips soft-chips scroll-hint-chips" role="group" aria-label="Filter words by topic">
        <button class="chip ${wordsTopic === "all" ? "active" : ""}" data-action="word-topic" data-topic="all" aria-pressed="${wordsTopic === "all"}">All topics</button>
        ${WORD_TOPICS.map((t) => `
          <button class="chip ${wordsTopic === t.id ? "active" : ""}" data-action="word-topic" data-topic="${t.id}" aria-pressed="${wordsTopic === t.id}">${escapeHtml(t.bn)}</button>`).join("")}
      </div>
    </div>

    <div class="filter-block">
      <div class="filter-block-head">
        <span class="eyebrow">Part of speech</span>
        <span class="small muted">${posCount} word${posCount === 1 ? "" : "s"}</span>
      </div>
      <div class="chips soft-chips scroll-hint-chips" role="group" aria-label="Filter words by part of speech">
        <button class="chip ${wordsPos === "all" ? "active" : ""}" data-action="word-pos" data-pos="all" aria-pressed="${wordsPos === "all"}">All grammar</button>
        ${PARTS_OF_SPEECH_CHIPS.map((p) => `
          <button class="chip ${wordsPos === p.id ? "active" : ""}" data-action="word-pos" data-pos="${p.id}" aria-pressed="${wordsPos === p.id}">${escapeHtml(p.bn)}</button>`).join("")}
      </div>
    </div>

    <div class="results-meta">
      <span id="word-count">${all.length} word${all.length === 1 ? "" : "s"}${wordsQuery.trim() ? " found" : ""}</span>
      <span class="results-meta-hint">${icon("volume", 11)}<span>Tap to listen</span></span>
    </div>

    <div class="word-list" id="word-list">${wordListMarkup(shown)}</div>

    <div class="empty ${all.length || loadingBanner ? "hidden" : ""}" id="word-empty">
      <strong>No word found</strong>
      <p>Try another topic, grammar type or search word.</p>
    </div>

    <button class="btn tonal wide ${remaining > 0 ? "" : "hidden"}" id="words-more" data-action="words-more" style="margin-top:var(--space-4)">
      Show ${Math.min(remaining, 60)} more · ${remaining} left
    </button>
  `;
}

function renderLife() {
  const domain = lifeDomainById(typeof lifeDomain !== "undefined" ? lifeDomain : "shop");
  const loaders = [typeof VocabDataLoader !== "undefined" ? VocabDataLoader : null,
    typeof KanjiDataLoader !== "undefined" ? KanjiDataLoader : null].filter(Boolean);
  const loadingBanner = dataLoadingBanner(loaders, "দৈনন্দিন জীবনের তথ্য");
  const words = domain ? lifeDomainWords(domain.id) : [];
  const examples = domain ? lifeDomainExamples(domain.id) : [];
  const due = domain ? lifeDueKanji(domain.id) : [];
  const wLimit = typeof lifeWordsLimit !== "undefined" ? lifeWordsLimit : 60;
  const eLimit = typeof lifeExamplesLimit !== "undefined" ? lifeExamplesLimit : 20;
  const shownWords = words.slice(0, wLimit);
  const shownExamples = examples.slice(0, eLimit);
  const wordsLeft = words.length - shownWords.length;
  const examplesLeft = examples.length - shownExamples.length;

  return `
    <button class="back-link" data-action="open-home">${icon("arrowLeft", 15)} হোম</button>

    <div class="view-head">
      <span class="eyebrow">Life track</span>
      <h2>দৈনন্দিন জীবন ও কাজের জাপানি</h2>
      <p>বিদ্যমান শব্দ ও বাক্য থেকে ক্ষেত্রভিত্তিক তালিকা — কেনাকাটা, হাসপাতাল, অফিস, যাতায়াত আরও অনেক কিছু।</p>
    </div>

    ${loadingBanner}

    <div class="filter-block">
      <div class="filter-block-head">
        <span class="eyebrow">ক্ষেত্র</span>
        <span class="small muted">${LIFE_DOMAINS.length}টি ক্ষেত্র</span>
      </div>
      <div class="chips soft-chips scroll-hint-chips" role="group" aria-label="Life track ক্ষেত্র বাছাই">
        ${LIFE_DOMAINS.map((d) => `
          <button class="chip ${domain && domain.id === d.id ? "active" : ""}" data-action="life-domain" data-domain="${d.id}" aria-pressed="${domain && domain.id === d.id}">${escapeHtml(d.bn)}</button>`).join("")}
      </div>
    </div>

    ${domain ? `
      <section class="life-srs-box ${due.length ? "is-due" : ""}">
        <div class="life-srs-head">
          <span class="srs-badge">${icon("refresh", 13)} কাঞ্জি রিভিশন (FSRS)</span>
          <span class="small muted">${due.length} due / ${domain.kanji.length} কাঞ্জি</span>
        </div>
        <p>${escapeHtml(domain.hintBn)} — এই ক্ষেত্রের শব্দে যে কাঞ্জিগুলো আছে, শিখা কাঞ্জিগুলোর মাত্র due হলে রিভিশন দেখানো হয়।</p>
        ${due.length ? `
          <div class="srs-chips">
            ${due.slice(0, 12).map((k) => `<button class="srs-chip" data-action="open-kanji" data-char="${k.char}" lang="ja">${k.char}</button>`).join("")}
            ${due.length > 12 ? `<span class="small muted">+${due.length - 12}</span>` : ""}
          </div>
          <button class="btn primary wide" data-action="start-life-srs-review">
            ${icon("sparkles", 16)} এই ক্ষেত্রের কাঞ্জি রিভিউ (${due.length})
          </button>` : `<span class="small muted">এই ক্ষেত্রের কোনো কাঞ্জি রিভিশন বাকি নেই।</span>`}
      </section>

      <section class="life-section">
        <div class="section-head">
          <h3>শব্দ (${words.length})</h3>
          <span class="small muted">${escapeHtml(domain.bn)}</span>
        </div>
        <div class="word-list" id="life-word-list">${wordListMarkup(shownWords)}</div>
        ${wordsLeft > 0 ? `
          <button class="btn tonal wide" data-action="life-words-more" style="margin-top:var(--space-3)">
            আরও ${Math.min(wordsLeft, 60)}টি শব্দ · ${wordsLeft} বাকি
          </button>` : ""}
      </section>

      <section class="life-section">
        <div class="section-head">
          <h3>বাক্য (${examples.length})</h3>
          <span class="small muted">ব্যবহার দেখুন</span>
        </div>
        <div class="sentence-list" id="life-sentence-list">
          ${shownExamples.map((ex) => `
            <div class="life-sentence-wrap">
              ${ex.kanjiChar ? `<button class="life-sentence-kanji" data-action="open-kanji" data-char="${ex.kanjiChar}" lang="ja">${ex.kanjiChar}</button>` : ""}
              ${sentenceMarkup(ex)}
            </div>`).join("")}
        </div>
        ${examplesLeft > 0 ? `
          <button class="btn tonal wide" data-action="life-examples-more" style="margin-top:var(--space-3)">
            আরও ${Math.min(examplesLeft, 20)}টি বাক্য · ${examplesLeft} বাকি
          </button>` : ""}
      </section>` : ""}
  `;
}

function radicalFamilyChips(entry) {
  return entry.kanji.map((item) => {
    const inApp = byChar[item.char];
    if (inApp) {
      return `<button class="radical-kanji ${item.level}" data-action="open-kanji" data-char="${item.char}" aria-label="${item.char}, ${escapeHtml(primaryMeaning(inApp))}, JLPT ${item.level}">${item.char}</button>`;
    }
    return `<span class="radical-kanji reference" title="Not in this deck">${item.char}</span>`;
  }).join("");
}

function renderRadicals() {
  const totalRefs = RADICALS.reduce((sum, r) => sum + r.kanji.length, 0);
  const activePos = typeof radicalPositionFilter !== "undefined" ? radicalPositionFilter : "all";
  const activeStroke = typeof radicalStrokeFilter !== "undefined" ? radicalStrokeFilter : "all";

  return `
    <button class="back-link" data-action="open-browse">${icon("arrowLeft", 15)} Kanji library</button>

    <div class="view-head">
      <span class="eyebrow">Reference · 部首</span>
      <h2>Radicals & Positions</h2>
      <p>২১৪টি আসল কাংসি র‍্যাডিক্যাল — বাংলা ও ইংরেজি অর্থ, কাঞ্জিতে ব্যবহৃত রূপ (Variants), দাগসংখ্যা ও ঐতিহ্যবাহী ৭টি অবস্থানের সারণী।</p>
    </div>

    <!-- 7 Positions Interactive Explainer Banner -->
    <div class="bushu-explainer-card">
      <div class="bushu-explainer-header">
        <span class="bushu-explainer-icon">🧭</span>
        <div>
          <strong>জাপানি কাঞ্জির ঐতিহ্যবাহী ৭টি অবস্থান (7 Bushu Positions)</strong>
          <p>কাঞ্জির কোন অংশে র‍্যাডিক্যাল বসছে, তা চিনে নেওয়া কাঞ্জি দ্রুত আয়ত্ত করার বৈজ্ঞানিক কৌশল:</p>
        </div>
      </div>
      <div class="bushu-positions-grid">
        <button class="bushu-mini-pill ${activePos === 'hen' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="hen">
          <span class="bushu-tag-glyph pos-hen">偏</span>
          <span class="bushu-tag-text"><strong>বামপাশে (Hen)</strong><small>亻氵扌木口</small></span>
        </button>
        <button class="bushu-mini-pill ${activePos === 'tsukuri' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="tsukuri">
          <span class="bushu-tag-glyph pos-tsukuri">旁</span>
          <span class="bushu-tag-text"><strong>ডানপাশে (Tsukuri)</strong><small>刂欠頁殳攵</small></span>
        </button>
        <button class="bushu-mini-pill ${activePos === 'kanmuri' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="kanmuri">
          <span class="bushu-tag-glyph pos-kanmuri">冠</span>
          <span class="bushu-tag-text"><strong>মাথায় ছাদ (Kanmuri)</strong><small>艹宀竹雨穴</small></span>
        </button>
        <button class="bushu-mini-pill ${activePos === 'ashi' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="ashi">
          <span class="bushu-tag-glyph pos-ashi">脚</span>
          <span class="bushu-tag-text"><strong>নিচে পায়ে (Ashi)</strong><small>灬皿兒八廾</small></span>
        </button>
        <button class="bushu-mini-pill ${activePos === 'kamae' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="kamae">
          <span class="bushu-tag-glyph pos-kamae">構</span>
          <span class="bushu-tag-text"><strong>চারপাশ ঘেরা (Kamae)</strong><small>囗門匚行冂</small></span>
        </button>
        <button class="bushu-mini-pill ${activePos === 'tare' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="tare">
          <span class="bushu-tag-glyph pos-tare">垂</span>
          <span class="bushu-tag-text"><strong>ওপর-বাম ঝোলা (Tare)</strong><small>厂广尸疒戸</small></span>
        </button>
        <button class="bushu-mini-pill ${activePos === 'nyou' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="nyou">
          <span class="bushu-tag-glyph pos-nyou">繞</span>
          <span class="bushu-tag-text"><strong>নিচ-বাম ঘেরা (Nyou)</strong><small>辶廴走</small></span>
        </button>
      </div>
    </div>

    <!-- Search input -->
    <div class="search-field">
      ${icon("search", 20)}
      <input id="radical-search" type="search" value="${escapeHtml(radicalQuery)}" placeholder="Search radical, variant, meaning, reading or position (যেমন: 水, sanzui, বাম, 偏, #85)..." autocomplete="off" spellcheck="false" aria-label="Search radicals" />
      <button class="search-clear ${radicalQuery ? "" : "hidden"}" data-action="clear-radical-search" aria-label="Clear radical search">${icon("x", 16)}</button>
    </div>

    <!-- Position Filter Row -->
    <div class="bushu-filter-section">
      <div class="bushu-filter-label">📍 অবস্থান ফিল্টার (Positions):</div>
      <div class="bushu-filter-scroll">
        <button class="bushu-chip ${activePos === 'all' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="all">সব অবস্থান (All)</button>
        <button class="bushu-chip pos-hen ${activePos === 'hen' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="hen">偏 · বামপাশে (Hen)</button>
        <button class="bushu-chip pos-tsukuri ${activePos === 'tsukuri' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="tsukuri">旁 · ডানপাশে (Tsukuri)</button>
        <button class="bushu-chip pos-kanmuri ${activePos === 'kanmuri' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="kanmuri">冠 · মাথায় ছাদ (Kanmuri)</button>
        <button class="bushu-chip pos-ashi ${activePos === 'ashi' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="ashi">脚 · নিচে পায়ে (Ashi)</button>
        <button class="bushu-chip pos-kamae ${activePos === 'kamae' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="kamae">構 · চারপাশ ঘেরা (Kamae)</button>
        <button class="bushu-chip pos-tare ${activePos === 'tare' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="tare">垂 · ওপর-বাম ঝোলা (Tare)</button>
        <button class="bushu-chip pos-nyou ${activePos === 'nyou' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="nyou">繞 · নিচ-বাম ঘেরা (Nyou)</button>
        <button class="bushu-chip pos-single ${activePos === 'single' ? 'active' : ''}" data-action="set-radical-position-filter" data-position="single">একক রূপ (Independent)</button>
      </div>
    </div>

    <!-- Stroke Filter Row -->
    <div class="bushu-filter-section">
      <div class="bushu-filter-label">✏️ স্ট্রোক ফিল্টার (Strokes):</div>
      <div class="bushu-filter-scroll">
        <button class="bushu-chip ${activeStroke === 'all' ? 'active' : ''}" data-action="set-radical-stroke-filter" data-strokes="all">সব স্ট্রোক</button>
        ${[1, 2, 3, 4, 5, 6, 7, 8].map(s => `
          <button class="bushu-chip ${activeStroke === String(s) ? 'active' : ''}" data-action="set-radical-stroke-filter" data-strokes="${s}">${s}画</button>
        `).join("")}
        <button class="bushu-chip ${activeStroke === '9+' ? 'active' : ''}" data-action="set-radical-stroke-filter" data-strokes="9+">9+画</button>
      </div>
    </div>

    <div class="results-meta">
      <span id="radical-count">${RADICALS.length} radicals</span>
      <span>${totalRefs} refs · colored = in deck</span>
    </div>

    <div class="radical-list" id="radical-list">
      ${RADICALS.map((r) => {
        const pos = getRadicalPosition(r);
        const vInfo = r.variant ? RADICAL_VARIANT_NAMES[r.variant] : null;
        const posKey = pos ? pos.id : "single";
        return `
        <details class="radical-card" data-number="${r.number}" data-strokes="${r.strokes}" data-position="${posKey}" data-search="${escapeHtml(radicalSearchBlob(r))}">
          <summary>
            <div class="radical-glyph-box">
              <span class="radical-glyph" aria-hidden="true">${r.char}</span>
              ${r.variant ? `<span class="radical-glyph-variant" title="কাঞ্জিতে রূপ">${r.variant}</span>` : ""}
            </div>
            <div class="radical-copy">
              <div class="radical-copy-title-row">
                <strong>${escapeHtml(r.meaning_bn)}</strong>
                ${r.meaning_en ? `<span class="radical-en-meaning" style="font-size: var(--font-label);color:var(--muted);font-weight: var(--fw-regular)">${escapeHtml(r.meaning_en)}</span>` : ""}
                ${r.variant ? `<span class="variant-tag-chip">রূপ: ${escapeHtml(r.variant)}</span>` : ""}
                ${pos ? `<span class="bushu-pos-badge pos-${pos.id}">${pos.shortBn}</span>` : `<span class="bushu-pos-badge pos-single">একক</span>`}
              </div>
              <div class="radical-copy-sub-row">
                <span>#${String(r.number).padStart(3, "0")}${r.strokes ? ` · ${strokesText(r.strokes)}` : ""} · ${r.kanji.length} kanji</span>
              </div>
            </div>
            <span class="radical-chevron" aria-hidden="true">${icon("chevron", 16)}</span>
          </summary>
          <div class="radical-body">
            <!-- Pedagogical Breakdown Box -->
            <div class="radical-pedagogy-card">
              <div class="pedagogy-row">
                <span class="pedagogy-label">আসল কাংসি রূপ:</span>
                <span class="pedagogy-val" lang="ja"><strong>${r.char}</strong> (${escapeHtml(r.meaning_bn)}${r.meaning_en ? ` · ${escapeHtml(r.meaning_en)}` : ""})</span>
              </div>
              ${r.variant ? `
                <div class="pedagogy-row">
                  <span class="pedagogy-label">কাঞ্জিতে রূপ (Variant):</span>
                  <span class="pedagogy-val" lang="ja">
                    <strong class="variant-highlight">${r.variant}</strong> 
                    ${vInfo ? `<span class="muted">(${escapeHtml(vInfo.nameJp)} · ${escapeHtml(vInfo.romaji)}) — ${escapeHtml(vInfo.meaning_bn)}</span>` : ""}
                  </span>
                </div>
              ` : `
                <div class="pedagogy-row">
                  <span class="pedagogy-label">কাঞ্জিতে রূপ:</span>
                  <span class="pedagogy-val muted">মূল রূপেই সরাসরি কাঞ্জিতে বসে (কোনো রূপান্তর নেই)</span>
                </div>
              `}
              <div class="pedagogy-row">
                <span class="pedagogy-label">ঐতিহ্যবাহী অবস্থান:</span>
                <span class="pedagogy-val">
                  ${pos ? `
                    <span class="bushu-pos-badge pos-${pos.id}" style="margin-right:var(--space-2)">${pos.kanji} (${pos.kana})</span>
                    <strong>${pos.labelBn}</strong>: ${pos.descBn}
                  ` : `
                    <span class="bushu-pos-badge pos-single" style="margin-right:var(--space-2)">একক</span>
                    <strong>একক বা স্বাধীন রূপ</strong>: কাঞ্জির মূল দেহ হিসেবে ব্যবহৃত হয়।
                  `}
                </span>
              </div>
              <div class="pedagogy-row">
                <span class="pedagogy-label">জাপানি উচ্চারণ:</span>
                <span class="pedagogy-val" lang="ja">
                  ${r.reading ? `<span class="reading-chip">${escapeHtml(r.reading)}</span>` : ""}
                  ${r.romaji ? `<span class="romaji-chip">${escapeHtml(r.romaji)}</span>` : ""}
                </span>
              </div>
            </div>

            <div class="radical-family-head">
              <span class="eyebrow" style="font-size: var(--font-label)">এই র‍্যাডিক্যালের কাঞ্জি পরিবার (${r.kanji.length} টি)</span>
            </div>
            <div class="radical-family">${radicalFamilyChips(r)}</div>
          </div>
        </details>`;
      }).join("")}
    </div>

    <div class="empty hidden" id="radical-empty">
      <strong>কোনো র‍্যাডিক্যাল পাওয়া যায়নি</strong>
      <p>ভিন্ন কোনো সার্চ শব্দ, বাংলা অর্থ, কাঞ্জি অথবা অন্য ফিল্টার বেছে নিন।</p>
    </div>
  `;
}

let grammarLevel = "all";
let grammarQuery = "";
let grammarTab = "list"; // "list" | "guide" | "traps"

function renderConjugationGuide() {
  return `
    <div class="guide-container" style="display:flex;flex-direction:column;gap:var(--space-5)">
      
      <!-- Intro Banner -->
      <div style="background:linear-gradient(135deg, rgba(var(--success-rgb), 0.15) 0%, rgba(var(--level-n4-rgb), 0.1) 100%);border:1px solid var(--border);border-radius:var(--radius-card);padding:var(--space-5) var(--space-6)">
        <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-2)">
          <span style="font-size: var(--font-title)">📖</span>
          <h3 style="margin:0;font-size: var(--font-heading);color:var(--text);font-weight: var(--fw-bold)">রূপান্তরই জাপানি ভাষার আসল প্রাণ!</h3>
        </div>
        <p style="margin:0;font-size: var(--font-small);line-height:1.6;color:var(--text-2)">
          জাপানি ব্যাকরণে মুখস্থ করার চেয়ে রূপান্তরের ছন্দটা (Conjugation Pattern) একবার বুঝে নেওয়া হাজার গুণ সহজ। এই সহায়িকায় ক্রিয়াপদ, বিশেষণ ও বিশেষ্যের নিয়মগুলো গল্প, ছড়া এবং বাস্তব উদাহরণের মাধ্যমে সাজানো হয়েছে — যা আয়ত্ত করলে N5 থেকে N3-এর পথ অত্যন্ত সহজ হয়ে যাবে।
        </p>
      </div>

      <!-- Section 1: Verb Groups & 8 Imposters -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon">1</div>
          <div>
            <h3 class="guide-card-title">ক্রিয়াপদের ৩টি গ্রুপ চেনার সহজ গল্প ও রূপান্তর</h3>
            <div class="guide-card-subtitle">Verb Groups (動詞のグループ) ও ছদ্মবেশী ৮টি ফাঁদ</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          জাপানি ভাষার অভিধানের (Dictionary form) প্রতিটি ক্রিয়াপদ শেষ হয় <strong>'U' (উ) ধ্বনি</strong> দিয়ে। কাজের ধরন ও রূপান্তরের নিয়ম অনুযায়ী এদের তিনটি পরিবার বা গ্রুপে ভাগ করা হয়েছে:
        </p>

        <!-- Verb Groups Explanation -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:var(--space-3);margin-bottom:var(--space-4)">
          
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-2)">
              <strong style="color:var(--primary);font-size: var(--font-body)">গ্রুপ ১: গোদান (五段動詞)</strong>
              <span class="chip-pill">U-ending</span>
            </div>
            <p style="font-size: var(--font-small);line-height:1.5;color:var(--text-2);margin:0 0 var(--space-2)">
              <strong>"পাঁচ সুরের দল":</strong> রূপান্তরের সময় এদের শেষ ধ্বনি ৫টি স্তরে (a, i, u, e, o) ওঠানামা করে। জাপানি বর্ণমালার ৯টি শেষ অক্ষর নিয়ে এই গ্রুপ গঠিত:
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:var(--space-1);margin-bottom:var(--space-2)">
              <span class="chip-pill">う (u)</span>
              <span class="chip-pill">つ (tsu)</span>
              <span class="chip-pill">る (ru)</span>
              <span class="chip-pill">む (mu)</span>
              <span class="chip-pill">ぶ (bu)</span>
              <span class="chip-pill">ぬ (nu)</span>
              <span class="chip-pill">く (ku)</span>
              <span class="chip-pill">ぐ (gu)</span>
              <span class="chip-pill">す (su)</span>
            </div>
            <div style="font-size: var(--font-label);color:var(--muted)">
              যেমন: <code>買う (kau)</code>, <code>待つ (matsu)</code>, <code>飲む (nomu)</code>, <code>書く (kaku)</code>, <code>話す (hanasu)</code>।
            </div>
          </div>

          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-2)">
              <strong style="color:var(--level-n4);font-size: var(--font-body)">গ্রুপ ২: ইচিদান (一段動詞)</strong>
              <span class="chip-pill">iru / eru</span>
            </div>
            <p style="font-size: var(--font-small);line-height:1.5;color:var(--text-2);margin:0 0 var(--space-2)">
              <strong>"ভদ্র ও সহজ দল":</strong> এদের চেনার সোনার কাঠি মাত্র দুটি:
              <br>১. শেষ অক্ষরটি <strong>অবশ্যই 'る' (ru)</strong> হবে।
              <br>২. তার আগের অক্ষরের ধ্বনি <strong>'ই' (I) বা 'এ' (E)</strong> হবে!
            </p>
            <p style="font-size: var(--font-label);color:var(--text-2);margin:0 0 var(--space-2)">
              রূপান্তর সবচেয়ে সহজ: শুধু শেষ <code>る</code> মুছে যা খুশি লাগান!
            </p>
            <div style="font-size: var(--font-label);color:var(--muted)">
              যেমন: <code>食べる (taberu)</code> [be = e sound], <code>見る (miru)</code> [mi = i sound], <code>起きる (okiru)</code>।
            </div>
          </div>

          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-2)">
              <strong style="color:var(--accent);font-size: var(--font-body)">গ্রুপ ৩: অনিয়মিত (不規則)</strong>
              <span class="chip-pill">মাত্র ২টি!</span>
            </div>
            <p style="font-size: var(--font-small);line-height:1.5;color:var(--text-2);margin:0 0 var(--space-2)">
              <strong>"বেয়াড়া দুই বন্ধু":</strong> পুরো জাপানি ডিকশনারিতে মাত্র দুটি শব্দ এই গ্রুপে আছে। এরা কোনো সাধারণ নিয়ম মানে না, এদের সরাসরি মনে রাখতে হয়:
            </p>
            <div style="font-size: var(--font-small);line-height:1.6;color:var(--text)">
              1. <strong>する (suru)</strong> - করা ➔ <code>します</code>, <code>して</code>, <code>した</code>, <code>しない</code>
              <br>2. <strong>来る (くる - kuru)</strong> - আসা ➔ <code>きます</code>, <code>きて</code>, <code>きた</code>, <code>こない</code>
            </div>
          </div>

        </div>

        <!-- The 8 Imposters Warning -->
        <div class="guide-callout warning">
          <div style="display:flex;align-items:center;gap:var(--space-2);font-weight: var(--fw-bold);color:var(--accent);font-size: var(--font-small);margin-bottom:var(--space-2)">
            ${icon("alert", 16)} <span>সাবধান! ছদ্মবেশী ৮টি ট্র্যাপ (Group 1 Imposters)</span>
          </div>
          <p style="margin:0 0 var(--space-3);font-size: var(--font-small)">
            এই ৮টি শব্দের শেষে <strong>る</strong> আছে এবং আগের ধ্বনি <strong>I বা E</strong>, দেখতে অবিকল গ্রুপ ২-এর মতো! কিন্তু রক্তের দিক থেকে এরা খাঁটি <strong>গ্রুপ ১ (Godan)</strong>! পরীক্ষায় শিক্ষার্থীদের ফাঁদে ফেলতে এগুলোই বারবার দেওয়া হয়:
          </p>
          <div class="guide-table-wrap">
            <table class="guide-table">
              <thead>
                <tr>
                  <th>ক্রিয়াপদ</th>
                  <th>অর্থ</th>
                  <th>কেন ট্র্যাপ?</th>
                  <th>মাসু ফর্ম (Masu)</th>
                  <th>তে-ফর্ম (Te)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">帰る</strong> (かえる)</td>
                  <td>ফেরা / Return</td>
                  <td>'e' + ru দেখে গ্রুপ ২ মনে হয়</td>
                  <td><code style="color:var(--primary)">帰ります</code> (❌ 帰ます নয়)</td>
                  <td><code style="color:var(--primary)">帰って</code> (❌ 帰て নয়)</td>
                </tr>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">走る</strong> (はしる)</td>
                  <td>দৌড়ানো / Run</td>
                  <td>'i' + ru দেখে গ্রুপ ২ মনে হয়</td>
                  <td><code style="color:var(--primary)">走ります</code></td>
                  <td><code style="color:var(--primary)">走って</code></td>
                </tr>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">入る</strong> (はいる)</td>
                  <td>প্রবেশ করা / Enter</td>
                  <td>'i' + ru দেখে গ্রুপ ২ মনে হয়</td>
                  <td><code style="color:var(--primary)">入ります</code></td>
                  <td><code style="color:var(--primary)">入って</code></td>
                </tr>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">切る</strong> (きる)</td>
                  <td>কাটা / Cut</td>
                  <td>জামা পরা <code>着る</code> (Group 2) এর যমজ!</td>
                  <td><code style="color:var(--primary)">切ります</code> (জামা পরা: 着ます)</td>
                  <td><code style="color:var(--primary)">切って</code> (জামা পরা: 着て)</td>
                </tr>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">知る</strong> (しる)</td>
                  <td>জানা / Know</td>
                  <td>'i' + ru গ্রুপ ১</td>
                  <td><code style="color:var(--primary)">知ります</code></td>
                  <td><code style="color:var(--primary)">知って</code></td>
                </tr>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">喋る</strong> (しゃべる)</td>
                  <td>আড্ডা দেওয়া / Chat</td>
                  <td>'e' + ru গ্রুপ ১</td>
                  <td><code style="color:var(--primary)">喋ります</code></td>
                  <td><code style="color:var(--primary)">喋って</code></td>
                </tr>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">要る</strong> (いる)</td>
                  <td>দরকার হওয়া / Need</td>
                  <td>থাকা <code>居る</code> (Group 2) এর যমজ!</td>
                  <td><code style="color:var(--primary)">要ります</code> (থাকা: 居ます)</td>
                  <td><code style="color:var(--primary)">要って</code> (থাকা: 居て)</td>
                </tr>
                <tr>
                  <td><strong lang="ja" style="font-size: var(--font-body)">減る</strong> (へる)</td>
                  <td>কমে যাওয়া / Decrease</td>
                  <td>'e' + ru গ্রুপ ১</td>
                  <td><code style="color:var(--primary)">減ります</code></td>
                  <td><code style="color:var(--primary)">減って</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </article>

      <!-- Section 2: Te-form & Ta-form Song -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon">2</div>
          <div>
            <h3 class="guide-card-title">তে-ফর্ম (て形) ও তা-ফর্মের জাদুকরী ছড়া</h3>
            <div class="guide-card-subtitle">The Te-Form Song (て形の歌) ও অতীত রূপান্তরের গোপন রহস্য</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          জাপানি কিন্ডারগার্টেন এবং ভাষা শিক্ষার ক্লাসে এই ছড়াটি গেয়ে গেয়ে লাখ লাখ শিক্ষার্থী এক বসাতেই তে-ফর্ম শিখে ফেলে। এটি সুর দিয়ে মনে রাখুন:
        </p>

        <!-- Rhyme box -->
        <div class="rhyme-box">
          <div style="font-weight: var(--fw-bold);color:var(--primary);margin-bottom:var(--space-2);font-size: var(--font-body)">
            🎵 তে-ফর্মের সুরের জাদু (The Te-Form Rhyme):
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:var(--space-3)">
            <div>🎶 <strong>う・つ・る</strong> (উ-ৎসু-রু) ➔ <code style="color:var(--primary);font-size: var(--font-body)">って (tte)</code></div>
            <div>🎶 <strong>む・ぶ・ぬ</strong> (মু-বু-নু) ➔ <code style="color:var(--primary);font-size: var(--font-body)">んで (nde)</code></div>
            <div>🎶 <strong>く</strong> (কু) ➔ <code style="color:var(--primary);font-size: var(--font-body)">いて (ite)</code></div>
            <div>🎶 <strong>ぐ</strong> (গু) ➔ <code style="color:var(--primary);font-size: var(--font-body)">いで (ide)</code></div>
            <div>🎶 <strong>す</strong> (সু) ➔ <code style="color:var(--primary);font-size: var(--font-body)">して (shite)</code></div>
            <div>✨ <strong>গ্রুপ ২</strong> ➔ <code>る</code> ফেলে দিয়ে সোজা <code>て</code>!</div>
            <div>✨ <strong>গ্রুপ ৩</strong> ➔ <code>する</code> হয় <code>して</code>, <code>くる</code> হয় <code>きて</code>!</div>
          </div>
        </div>

        <!-- Super Exception Alert -->
        <div class="guide-callout danger">
          <div style="display:flex;align-items:center;gap:var(--space-2);font-weight: var(--fw-bold);color:var(--danger);font-size: var(--font-small);margin-bottom:var(--space-1)">
            ${icon("alert", 16)} <span>চরম ব্যতিক্রম ফাঁদ (Super Exception Alert)</span>
          </div>
          <div style="font-size: var(--font-small);line-height:1.6">
            <strong>行く (いく - যাওয়া):</strong> শেষ অক্ষর 'く' থাকা সত্ত্বেও নিয়ম ভেঙে এটি <code>いいて</code> হবে না! এটি হবে <strong>「いって」 (itte)</strong>! JLPT N5 ও N4 পরীক্ষায় এটি নিয়মিত আসে।
          </div>
        </div>

        <!-- Ta form tip -->
        <div class="guide-callout success">
          <div style="font-weight: var(--fw-bold);color:var(--success);font-size: var(--font-small);margin-bottom:var(--space-1)">
            💡 তা-ফর্ম (Ta-form - অতীত কাল) শেখার শর্টকাট:
          </div>
          <div style="font-size: var(--font-small);line-height:1.6">
            তে-ফর্ম যার মুখস্থ, তার তা-ফর্ম শেখা শেষ! শুধু <strong>'て'</strong> এর জায়গায় <strong>'た'</strong> এবং <strong>'で'</strong> এর জায়গায় <strong>'だ'</strong> বসিয়ে দিন!
            <br>যেমন: <code>買って (katte)</code> ➔ <code>買った (katta - কিনেছিলাম)</code>, <code>飲んで (nonde)</code> ➔ <code>飲んだ (nonda - পান করেছিলাম)</code>, <code>行って (itte)</code> ➔ <code>行った (itta - গিয়েছিলাম)</code>।
          </div>
        </div>

        <!-- Matrix Table -->
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr>
                <th>শেষ ধ্বনি</th>
                <th>অভিধান রূপ</th>
                <th>মাসু রূপ (Masu)</th>
                <th>তে-ফর্ম (Te)</th>
                <th>তা-ফর্ম (Ta - Past)</th>
                <th>নাই-ফর্ম (Nai - Neg)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>う</strong></td>
                <td><span lang="ja">買う</span> (কেনা)</td>
                <td>買います</td>
                <td><strong style="color:var(--primary)" lang="ja">買って</strong></td>
                <td>買った</td>
                <td>買わない</td>
              </tr>
              <tr>
                <td><strong>つ</strong></td>
                <td><span lang="ja">待つ</span> (অপেক্ষা)</td>
                <td>待ちます</td>
                <td><strong style="color:var(--primary)" lang="ja">待って</strong></td>
                <td>待った</td>
                <td>待たない</td>
              </tr>
              <tr>
                <td><strong>る</strong> (G1)</td>
                <td><span lang="ja">取る</span> (নেওয়া)</td>
                <td>取ります</td>
                <td><strong style="color:var(--primary)" lang="ja">取って</strong></td>
                <td>取った</td>
                <td>取らない</td>
              </tr>
              <tr>
                <td><strong>む</strong></td>
                <td><span lang="ja">飲む</span> (পান করা)</td>
                <td>飲みます</td>
                <td><strong style="color:var(--primary)" lang="ja">飲んで</strong></td>
                <td>飲んだ</td>
                <td>飲まない</td>
              </tr>
              <tr>
                <td><strong>ぶ</strong></td>
                <td><span lang="ja">遊ぶ</span> (খেলা)</td>
                <td>遊びます</td>
                <td><strong style="color:var(--primary)" lang="ja">遊んで</strong></td>
                <td>遊んだ</td>
                <td>遊ばない</td>
              </tr>
              <tr>
                <td><strong>ぬ</strong></td>
                <td><span lang="ja">死ぬ</span> (মারা যাওয়া)</td>
                <td>死にます</td>
                <td><strong style="color:var(--primary)" lang="ja">死んで</strong></td>
                <td>死んだ</td>
                <td>死なない</td>
              </tr>
              <tr>
                <td><strong>く</strong></td>
                <td><span lang="ja">書く</span> (লেখা)</td>
                <td>書きます</td>
                <td><strong style="color:var(--primary)" lang="ja">書いて</strong></td>
                <td>書いた</td>
                <td>書かない</td>
              </tr>
              <tr>
                <td><strong>ぐ</strong></td>
                <td><span lang="ja">泳ぐ</span> (সাঁতার)</td>
                <td>泳ぎます</td>
                <td><strong style="color:var(--primary)" lang="ja">泳いで</strong></td>
                <td>泳いだ</td>
                <td>泳がない</td>
              </tr>
              <tr>
                <td><strong>す</strong></td>
                <td><span lang="ja">話す</span> (কথা বলা)</td>
                <td>話します</td>
                <td><strong style="color:var(--primary)" lang="ja">話して</strong></td>
                <td>話した</td>
                <td>話さない</td>
              </tr>
              <tr style="background:rgba(var(--level-n4-rgb), 0.06)">
                <td><strong>G2</strong> (iru/eru)</td>
                <td><span lang="ja">食べる</span> (খাওয়া)</td>
                <td>食べます</td>
                <td><strong style="color:var(--level-n4)" lang="ja">食べて</strong></td>
                <td>食べた</td>
                <td>食べない</td>
              </tr>
              <tr style="background:rgba(var(--accent-rgb), 0.06)">
                <td><strong>G3</strong> (suru)</td>
                <td><span lang="ja">する</span> (করা)</td>
                <td>します</td>
                <td><strong style="color:var(--accent)" lang="ja">して</strong></td>
                <td>した</td>
                <td>しない</td>
              </tr>
              <tr style="background:rgba(var(--accent-rgb), 0.06)">
                <td><strong>G3</strong> (kuru)</td>
                <td><span lang="ja">来る</span> (আসা)</td>
                <td>来ます (きます)</td>
                <td><strong style="color:var(--accent)" lang="ja">来て (きて)</strong></td>
                <td>来た (きた)</td>
                <td>来ない (こない)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <!-- Section 3: Adjective Transformations -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon">3</div>
          <div>
            <h3 class="guide-card-title">বিশেষণ রূপান্তরের নিয়মাবলি ও 'いい' ফাঁদ</h3>
            <div class="guide-card-subtitle">い-বিশেষণ (True Adjective) বনাম な-বিশেষণ (Nominal Adjective)</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          জাপানি ভাষায় বিশেষণ দুই জাতের। এদের রূপান্তর একদম আলাদা নিয়মে চলে:
        </p>

        <!-- Adjectives comparison -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:var(--space-4);margin-bottom:var(--space-4)">
          
          <!-- I-adj -->
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <h4 style="margin:0 0 var(--space-2);color:var(--primary);font-size: var(--font-body)">১. い-বিশেষণ (True Adjectives)</h4>
            <p style="font-size: var(--font-small);line-height:1.5;color:var(--text-2);margin:0 0 var(--space-3)">
              শব্দের শেষ অক্ষরটি <strong>い</strong> (যেমন: 高い, 寒い, 暑い, 美味しい)। শেষ 'い' অক্ষরটি পরিবর্তন করে ৪টি রূপ তৈরি হয়:
            </p>
            <ul style="margin:0;padding-left:var(--space-5);font-size: var(--font-small);line-height:1.8;color:var(--text)">
              <li><strong>বর্তমান হ্যাঁ (+):</strong> <code>暑い</code> (গরম)</li>
              <li><strong>বর্তমান না (-):</strong> い তুলে <strong>くない</strong> ➔ <code>暑くない</code> (গরম নয়)</li>
              <li><strong>অতীত হ্যাঁ (+):</strong> い তুলে <strong>かった</strong> ➔ <code>暑かった</code> (গরম ছিল)</li>
              <li><strong>অতীত না (-):</strong> い তুলে <strong>くなかった</strong> ➔ <code>暑くなかった</code> (গরম ছিল না)</li>
              <li><strong>সংযুক্তি (এবং):</strong> い তুলে <strong>くて</strong> ➔ <code>暑くて</code> (গরম এবং...)</li>
              <li><strong>ক্রিয়া-বিশেষণ (ভাবে):</strong> い তুলে <strong>く</strong> ➔ <code>暑くなる</code> (গরম হয়ে যাওয়া)</li>
            </ul>
          </div>

          <!-- Na-adj -->
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <h4 style="margin:0 0 var(--space-2);color:var(--level-n4);font-size: var(--font-body)">২. な-বিশেষণ (Nominal Adjectives)</h4>
            <p style="font-size: var(--font-small);line-height:1.5;color:var(--text-2);margin:0 0 var(--space-3)">
              এরা বিশেষণের কাজ করলেও ব্যাকরণে বিশেষ্যের মতো আচরণ করে (যেমন: 静か, きれい, 元気, 親切)। বিশেষ্যের সাথে বসলে মাঝখানে <strong>な</strong> লাগে!
            </p>
            <ul style="margin:0;padding-left:var(--space-5);font-size: var(--font-small);line-height:1.8;color:var(--text)">
              <li><strong>বিশেষ্যের সাথে:</strong> <code>きれいな花</code> (সুন্দর ফুল), <code>静かな部屋</code> (শান্ত রুম)</li>
              <li><strong>বর্তমান হ্যাঁ (+):</strong> <code>静かです / だ</code> (শান্ত)</li>
              <li><strong>বর্তমান না (-):</strong> <code>静かじゃない / ではありません</code></li>
              <li><strong>অতীত হ্যাঁ (+):</strong> <code>静かでした / だった</code> (শান্ত ছিল)</li>
              <li><strong>অতীত না (-):</strong> <code>静かじゃなかった</code> (শান্ত ছিল না)</li>
              <li><strong>সংযুক্তি (এবং):</strong> <strong>で</strong> ➔ <code>静かで、きれいです</code> (শান্ত এবং সুন্দর)</li>
            </ul>
          </div>

        </div>

        <!-- The II Trap -->
        <div class="guide-callout danger">
          <div style="display:flex;align-items:center;gap:var(--space-2);font-weight: var(--fw-bold);color:var(--danger);font-size: var(--font-small);margin-bottom:var(--space-2)">
            ${icon("alert", 16)} <span>শতাব্দীর সেরা ট্র্যাপ: 「いい」 (ভালো)</span>
          </div>
          <div style="font-size: var(--font-small);line-height:1.6">
            <code>いい</code> শব্দটি এসেছে প্রাচীন জাপানি শব্দ <strong>「よい」 (yoi)</strong> থেকে! তাই বর্তমান হ্যাঁ-বোধক ছাড়া আর সব রূপান্তরে <code>よい</code>-এর ওপর সূত্র প্রয়োগ করতে হবে। পরীক্ষায় <code>いくない</code> লিখলেই শূন্য!
            <div style="display:flex;flex-wrap:wrap;gap:var(--space-2);margin-top:var(--space-2)">
              <span class="chip-pill" style="border-color:var(--success);color:var(--success)">না-বোধক: よくない (❌ いくない নয়)</span>
              <span class="chip-pill" style="border-color:var(--success);color:var(--success)">অতীত: よかった (❌ いかった নয়)</span>
              <span class="chip-pill" style="border-color:var(--success);color:var(--success)">অতীত না: よくなかった</span>
              <span class="chip-pill" style="border-color:var(--success);color:var(--success)">সংযুক্তি: よくて</span>
            </div>
          </div>
        </div>

      </article>

      <!-- Section 4: Nouns -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon">4</div>
          <div>
            <h3 class="guide-card-title">বিশেষ্য (Noun) রূপান্তর ও সংযুক্তি নিয়ম</h3>
            <div class="guide-card-subtitle">বিশেষ্য + বিশেষ্য এবং কালের রূপান্তর</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          জাপানি ভাষায় বিশেষ্যের রূপান্তর হুবহু <strong>な-বিশেষণের মতো</strong> কাজ করে:
        </p>

        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr>
                <th>অবস্থা / কাল</th>
                <th>গঠন</th>
                <th>নম্র রূপ (Polite)</th>
                <th>সাধারণ রূপ (Plain)</th>
                <th>বাংলা অর্থ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>বর্তমান হ্যাঁ (+)</td>
                <td>Noun + です / だ</td>
                <td>学生です</td>
                <td>学生だ</td>
                <td>ছাত্র/ছাত্রী হয়</td>
              </tr>
              <tr>
                <td>বর্তমান না (-)</td>
                <td>Noun + じゃない</td>
                <td>学生じゃありません</td>
                <td>学生じゃない</td>
                <td>ছাত্র/ছাত্রী নয়</td>
              </tr>
              <tr>
                <td>অতীত হ্যাঁ (+)</td>
                <td>Noun + でした / だった</td>
                <td>学生でした</td>
                <td>学生だった</td>
                <td>ছাত্র/ছাত্রী ছিল</td>
              </tr>
              <tr>
                <td>অতীত না (-)</td>
                <td>Noun + じゃなかった</td>
                <td>学生じゃありませんでした</td>
                <td>学生じゃなかった</td>
                <td>ছাত্র/ছাত্রী ছিল না</td>
              </tr>
              <tr>
                <td>সংযুক্তি (এবং)</td>
                <td>Noun + で</td>
                <td colspan="2">学生で、毎朝日本語を勉強しています。</td>
                <td>ছাত্র এবং প্রতিদিন সকালে জাপানি পড়ে।</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="guide-callout success">
          <strong>বিশেষ্য + বিশেষ্য সংযোগের জাদু:</strong> দুটি বিশেষ্যকে একসাথে জুড়তে সবসময় মাঝখানে <strong>「の」</strong> বসে। যেমন: <code>日本</code> (জাপান) + <code>車</code> (গাড়ি) = <code>日本の車</code> (জাপানের গাড়ি)।
        </div>

      </article>

    </div>
  `;
}

function renderGrammarTraps() {
  return `
    <div class="guide-container" style="display:flex;flex-direction:column;gap:var(--space-5)">
      
      <!-- Intro Banner -->
      <div style="background:linear-gradient(135deg, rgba(var(--danger-rgb), 0.12) 0%, rgba(var(--accent-rgb), 0.1) 100%);border:1px solid rgba(var(--danger-rgb), 0.25);border-radius:var(--radius-card);padding:var(--space-5) var(--space-6)">
        <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-2)">
          <span style="font-size: var(--font-title)">⚠️</span>
          <h3 style="margin:0;font-size: var(--font-heading);color:var(--text);font-weight: var(--fw-bold)">JLPT পরীক্ষায় মানুষ যেগুলোতে সবচেয়ে বেশি ভুল করে!</h3>
        </div>
        <p style="margin:0;font-size: var(--font-small);line-height:1.6;color:var(--text-2)">
          JLPT N5 থেকে N3 পরীক্ষায় প্রতিবছর পরীক্ষার্থীরা যে প্রশ্নগুলোতে বিভ্রান্ত হয়ে মার্ক হারায় — সেগুলোর গভীরে গিয়ে ৭টি মারাত্মক ফাঁদ (Deadly Traps) এখানে গল্পের মতো ও তুলনামূলক উদাহরণ দিয়ে পরিষ্কার করে দেওয়া হলো।
        </p>
      </div>

      <!-- Trap 1: Wa vs Ga -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon" style="color:var(--danger);background:rgba(var(--danger-rgb), 0.12)">1</div>
          <div>
            <h3 class="guide-card-title">「は」 (Wa) বনাম 「が」 (Ga) — স্পটলাইট কার ওপর?</h3>
            <div class="guide-card-subtitle">জাপানি ভাষার চিরন্তন বিভ্রান্তি ও জাদুকরী সমাধান</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          টর্চলাইটের আলো কল্পনা করুন। বাক্যের কোন অংশে আলো ফেলছেন — সেটাই হলো は ও が এর আসল পার্থক্য:
        </p>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:var(--space-3);margin-bottom:var(--space-4)">
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <strong style="color:var(--primary);font-size: var(--font-body)">A は B (আলো B-এর ওপর)</strong>
            <p style="font-size: var(--font-label);color:var(--text-2);margin:var(--space-2) 0">
              "A সম্পর্কে বলছি (Topic), আসল নতুন খবরটা হলো B!" যেমন: <code>私は田中です</code> (আমি হলাম তানাকা - নামটাই আসল খবর)।
            </p>
          </div>
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <strong style="color:var(--level-n4);font-size: var(--font-body)">A が B (আলো A-এর ওপর)</strong>
            <p style="font-size: var(--font-label);color:var(--text-2);margin:var(--space-2) 0">
              "আসল নায়ক হলো A! কে কাজটা করেছে? A করেছে!" যেমন: <code>田中さんが来ました</code> (তানাকা সাহেব এসেছেন - তিনিই নায়ক!)।
            </p>
          </div>
        </div>

        <div class="wrong-right-box">
          <div class="wrong-item">
            <span class="comparison-tag-wrong">❌ ভুল (Common Mistake)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">だれは来ましたか？</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">প্রশ্নবোধক শব্দের সাথে は লাগানো কঠোরভাবে নিষিদ্ধ!</div>
          </div>
          <div class="right-item">
            <span class="comparison-tag-right">⭕ সঠিক (JLPT Standard)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">だれが来ましたか？ ➔ 田中さんが来ました。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">প্রশ্নবোধক শব্দ ও তার উত্তরে সবসময় が বসবে!</div>
          </div>
        </div>

        <div class="guide-callout warning">
          <strong>উপবাক্যে (Subordinate Clause) は নিষিদ্ধ:</strong> কোনো নির্ভর বাক্যাংশে (যেমন: <code>〜とき</code>, <code>〜まえに</code>, <code>〜から</code>) ভেতরের কর্তা সবসময় <strong>が</strong> নেবে!
          <br>❌ <code>私は帰った時...</code> নয় ➔ ⭕ <code>私が帰った時、誰もいなかった。</code>
        </div>
      </article>

      <!-- Trap 2: Ni vs De -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon" style="color:var(--accent);background:rgba(var(--accent-rgb), 0.12)">2</div>
          <div>
            <h3 class="guide-card-title">「に」 (Ni) বনাম 「で」 (De) — স্থান নির্বাচনের মারাত্মক ভুল</h3>
            <div class="guide-card-subtitle">কাজের স্থান (Action) বনাম অস্তিত্বের স্থান (Existence)</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          স্থান বোঝাতে এই দুটি পার্টিকেল ছাত্ররা সবচেয়ে বেশি গুলিয়ে ফেলে:
        </p>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:var(--space-3);margin-bottom:var(--space-4)">
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <strong style="color:var(--primary);font-size: var(--font-body)">で (কাজের স্থান / Action Location)</strong>
            <p style="font-size: var(--font-label);color:var(--text-2);margin:var(--space-2) 0">
              যেখানে মানুষ বা প্রাণী সক্রিয়ভাবে কোনো কর্ম করে।
              <br><code>図書館で勉強する</code> (লাইব্রেরিতে পড়াশোনা করা)।
            </p>
          </div>
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <strong style="color:var(--level-n4);font-size: var(--font-body)">に (থাকার স্থান / Static Existence)</strong>
            <p style="font-size: var(--font-label);color:var(--text-2);margin:var(--space-2) 0">
              যেখানে কোনো ব্যক্তি বা বস্তু কেবল অবস্থান করে বা থাকে (いる / ある / 住む)।
              <br><code>部屋に猫がいる</code> (রুমে বিড়াল আছে)।
            </p>
          </div>
        </div>

        <div class="wrong-right-box">
          <div class="wrong-item">
            <span class="comparison-tag-wrong">❌ ভুল (পার্টি বা ইভেন্ট ফাঁদ)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">明日、東京にコンサートがある。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">ある দেখে に বসালে শূন্য পাবেন! কনসার্ট কোনো জড়বস্তু নয়!</div>
          </div>
          <div class="right-item">
            <span class="comparison-tag-right">⭕ সঠিক (JLPT Standard)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">明日、東京でコンサートがある。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">কনসার্ট, পার্টি, মিটিং হলো ইভেন্ট বা কর্মযজ্ঞ, তাই で হবে!</div>
          </div>
        </div>
      </article>

      <!-- Trap 3: Ageru vs Kureru vs Morau -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon" style="color:var(--success);background:rgba(var(--success-rgb), 0.12)">3</div>
          <div>
            <h3 class="guide-card-title">「あげる」 / 「くれる」 / 「もらう」 — অনুগ্রহের দিকনির্দেশক কম্পাস</h3>
            <div class="guide-card-subtitle">উপহার ও উপকার আদান-প্রদানের মানসিক মানচিত্র</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          জাপানি সংস্কৃতিতে সুবিধার দিক (Direction of Benefit) অত্যন্ত স্পর্শকাতর। এই কম্পাসটি মনে রাখুন:
        </p>

        <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4);margin-bottom:var(--space-4)">
          <div style="font-size: var(--font-small);line-height:1.8;color:var(--text)">
            👉 <strong>あげる (বাইরের দিকে):</strong> আমি অন্যকে দিই (বা একজন অপরজনকে দেয়)। <strong>কেউ আমাকে দিলে কখনোই あげる বলা যাবে না!</strong>
            <br>👉 <strong>くれる (ভেতরের দিকে):</strong> কেউ আমাকে বা আমার পরিবারের কাউকে দিলে বা উপকার করলে।
            <br>👉 <strong>もらう (গ্রহীতার চোখ দিয়ে):</strong> আমি বা কেউ অন্য কারও থেকে উপহার/উপকার গ্রহণ করেছি।
          </div>
        </div>

        <div class="wrong-right-box">
          <div class="wrong-item">
            <span class="comparison-tag-wrong">❌ মারাত্মক ভুল (পরীক্ষায় নিয়মিত আসে)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">田中さんが私に本をあげました。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">আমাকে কেউ দিলে あげる বলা জাপানি ব্যাকরণে চরম ভুল!</div>
          </div>
          <div class="right-item">
            <span class="comparison-tag-right">⭕ সঠিক (JLPT Standard)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">田中さんが私に本をくれました。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">আমাকে দিলে সবসময় くれる (kureru) হবে! অথবা もらいました।</div>
          </div>
        </div>

        <div class="guide-callout success">
          <strong>উপকারের রূপান্তর:</strong> কোনো কাজ করে দেওয়ার ক্ষেত্রেও একই নিয়ম খাটে: <code>教えてあげる</code> (আমি শিখিয়ে দেব), <code>教えてくれる</code> (আমাকে শিখিয়ে দেয়), <code>教えてもらう</code> (কারও কাছ থেকে শিখে নেওয়া)।
        </div>
      </article>

      <!-- Trap 4: Transitive vs Intransitive -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon" style="color:var(--primary);background:rgba(var(--primary-rgb), 0.12)">4</div>
          <div>
            <h3 class="guide-card-title">「自動詞」 (অকর্মক) বনাম 「他動詞」 (সকর্মক) — কে কাজ করছে?</h3>
            <div class="guide-card-subtitle">স্বয়ংক্রিয় অবস্থা বনাম মানুষের ইচ্ছাকৃত কর্ম</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          জাপানি ভাষায় একই কাজের দুটি আলাদা রূপ থাকে। কে কাজটা করছে তার ওপর ভিত্তি করে পার্টিকেল ও ক্রিয়া বদলে যায়:
        </p>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));gap:var(--space-3);margin-bottom:var(--space-4)">
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <strong style="color:var(--primary);font-size: var(--font-body)">他動詞 (Tadoushi - সকর্মক): を</strong>
            <p style="font-size: var(--font-label);color:var(--text-2);margin:var(--space-2) 0">
              মানুষ ইচ্ছাকৃতভাবে কোনো বস্তুর ওপর কাজটা করে। সাথে <strong>を</strong> বসে।
              <br><code>私がドアを開ける (akeru)</code> ➔ আমি দরজা খুলি।
            </p>
          </div>
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-4)">
            <strong style="color:var(--level-n4);font-size: var(--font-body)">自動詞 (Jidoushi - অকর্মক): が</strong>
            <p style="font-size: var(--font-label);color:var(--text-2);margin:var(--space-2) 0">
              স্বয়ংক্রিয়ভাবে বা প্রাকৃতিকভাবে কোনো অবস্থা তৈরি হওয়া। সাথে <strong>が</strong> বসে।
              <br><code>ドアが開く (aku)</code> ➔ দরজা খোলে / খোলা আছে।
            </p>
          </div>
        </div>

        <!-- 7 pairs table -->
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr>
                <th>অর্থ</th>
                <th>自動詞 (অকর্মক: が)</th>
                <th>他動詞 (সকর্মক: を)</th>
                <th>মনে রাখার ট্রিক</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>খোলা (Open)</td>
                <td><strong lang="ja" style="color:var(--level-n4)">開く</strong> (あく)</td>
                <td><strong lang="ja" style="color:var(--primary)">開ける</strong> (あける)</td>
                <td>~eru থাকলে সচরাচর সকর্মক হয়</td>
              </tr>
              <tr>
                <td>বন্ধ হওয়া (Close)</td>
                <td><strong lang="ja" style="color:var(--level-n4)">閉まる</strong> (しまる)</td>
                <td><strong lang="ja" style="color:var(--primary)">閉める</strong> (しめる)</td>
                <td>-aru অকর্মক, -eru সকর্মক</td>
              </tr>
              <tr>
                <td>নিভে যাওয়া (Turn off)</td>
                <td><strong lang="ja" style="color:var(--level-n4)">消える</strong> (きえる)</td>
                <td><strong lang="ja" style="color:var(--primary)">消す</strong> (けす)</td>
                <td>-su থাকলে সবসময় সকর্মক!</td>
              </tr>
              <tr>
                <td>জ্বলা (Turn on)</td>
                <td><strong lang="ja" style="color:var(--level-n4)">つく</strong> (付く)</td>
                <td><strong lang="ja" style="color:var(--primary)">つける</strong> (付ける)</td>
                <td>বাত্তি নিজে জ্বললে つく, মানুষ জ্বালালে つける</td>
              </tr>
              <tr>
                <td>পড়া (Drop / Fall)</td>
                <td><strong lang="ja" style="color:var(--level-n4)">落ちる</strong> (おちる)</td>
                <td><strong lang="ja" style="color:var(--primary)">落とす</strong> (おとす)</td>
                <td>-su সকর্মক (মানুষ হাত থেকে ফেলল)</td>
              </tr>
              <tr>
                <td>বের হওয়া (Exit)</td>
                <td><strong lang="ja" style="color:var(--level-n4)">出る</strong> (でる)</td>
                <td><strong lang="ja" style="color:var(--primary)">出す</strong> (だす)</td>
                <td>আমি বের হই 出る, চিঠি ড্রপবক্সে ফেলি 出す</td>
              </tr>
              <tr>
                <td>ঢোকা (Enter)</td>
                <td><strong lang="ja" style="color:var(--level-n4)">入る</strong> (はいる)</td>
                <td><strong lang="ja" style="color:var(--primary)">入れる</strong> (いれる)</td>
                <td>চিনি কাপে ঢালি 入れる, রুমে ঢুকি 入る</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <!-- Trap 5: Potential / Tai Particle Trap -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon" style="color:rgba(var(--level-n4-rgb), 0.12);background:rgba(var(--level-n4-rgb), 0.12)">5</div>
          <div>
            <h3 class="guide-card-title">সক্ষমতা ও ইচ্ছার পার্টিকেল ট্র্যাপ — 「を」 নাকি 「が」?</h3>
            <div class="guide-card-subtitle">Potential Form (〜できる / 〜話せる) ও 〜たい এর ব্যাকরণ নিয়ম</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          সাধারণ বাক্যে <code>日本語を話す</code> (জাপানি ভাষায় কথা বলা - を বসে)। কিন্তু যখনই আপনি বলবেন "আমি জাপানি ভাষায় কথা বলতে <strong>পারি</strong>" (সক্ষমতা) — তখন JLPT-র স্ট্যান্ডার্ড ব্যাকরণে <strong>が</strong> বসাতে হবে!
        </p>

        <div class="wrong-right-box">
          <div class="wrong-item">
            <span class="comparison-tag-wrong">❌ JLPT পরীক্ষায় নম্বর কাটা যায়</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">私は日本語を話せます。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">কথ্য ভাষায় চললেও JLPT পরীক্ষার অপশনে を ভুল ধরা হয়!</div>
          </div>
          <div class="right-item">
            <span class="comparison-tag-right">⭕ সঠিক (JLPT Standard)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">私は日本語が話せます。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">সক্ষমতার বিষয়বস্তু নির্দেশ করতে সবসময় が বসে!</div>
          </div>
        </div>

        <div class="guide-callout success">
          <strong>〜たい (ইচ্ছা) এর ক্ষেত্রে:</strong> <code>水が飲みたい</code> এবং <code>水を飲みたい</code> — দুটিই শুদ্ধ। তবে <code>が</code> দিলে তৃষ্ণার তীব্রতা বা বস্তুটির প্রতি গভীর ফোকাস বোঝায়!
        </div>
      </article>

      <!-- Trap 6: Plain form in subordinate clauses -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon" style="color:var(--danger);background:rgba(var(--danger-rgb), 0.12)">6</div>
          <div>
            <h3 class="guide-card-title">উপবাক্যে (Subordinate Clauses) সাধারণ রূপের (Plain Form) বাধ্যবাধকতা</h3>
            <div class="guide-card-subtitle">〜とき, 〜まえに, 〜あとで, 〜から এর আগে মাসু ফর্মের ভুল</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          জাপানি ভাষার লোহার মতো শক্ত নিয়ম: কোনো বাক্যাংশের ভেতরে যখন <code>〜とき (যখন)</code>, <code>〜まえに (আগে)</code>, <code>〜あとで (পরে)</code>, <code>〜から (যেহেতু)</code> ইত্যাদি বসে — তার আগের ক্রিয়াপদটি <strong>অবশ্যই সাধারণ রূপ (Plain Form / 辞書形 / た形 / ない形)</strong> হতে হবে! ভেতরে কখনোই <code>〜ます</code> বা <code>〜です</code> বসবে না! নম্রতা প্রকাশ পাবে কেবল পুরো বাক্যের শেষ ক্রিয়াপদে।
        </p>

        <div class="wrong-right-box">
          <div class="wrong-item">
            <span class="comparison-tag-wrong">❌ ভুল (অতি-নম্রতার ফাঁদ)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">学校へ行きます前に、朝ご飯を食べます。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">উপবাক্যে 行きます বসানো সম্পূর্ণ ব্যাকরণবিরুদ্ধ!</div>
          </div>
          <div class="right-item">
            <span class="comparison-tag-right">⭕ সঠিক (JLPT Standard)</span>
            <div lang="ja" style="font-size: var(--font-small);font-weight: var(--fw-bold)">学校へ行く前に、朝ご飯を食べます。</div>
            <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">ভেতরে অভিধান রূপ 行く বসবে, নম্রতা শেষে 食べます-এ হবে!</div>
          </div>
        </div>
      </article>

      <!-- Trap 7: Causative-Passive -->
      <article class="guide-card">
        <div class="guide-card-head">
          <div class="guide-card-icon" style="color:var(--danger);background:rgba(var(--danger-rgb), 0.12)">7</div>
          <div>
            <h3 class="guide-card-title">使役受身 (Causative-Passive) — "অনিচ্ছা সত্ত্বেও বাধ্য হওয়া"</h3>
            <div class="guide-card-subtitle">〜させられる / 〜される (N4 ও N3-র সবচেয়ে ভীতিকর প্যাটার্ন)</div>
          </div>
        </div>

        <p style="font-size: var(--font-small);line-height:1.6;color:var(--text-2);margin-bottom:var(--space-3)">
          N4 ও N3 এর পরীক্ষার্থীদের সবচেয়ে বেশি রাতের ঘুম হারাম করে এই রূপান্তরটি। কিন্তু এর মূল ভাবটি বুঝলে পানির মতো পরিষ্কার:
        </p>

        <div class="guide-callout danger">
          <div style="font-size: var(--font-small);font-weight: var(--fw-bold);color:var(--danger);margin-bottom:var(--space-2)">
            💡 মূল ভাব: "নিজের বিন্দুমাত্র ইচ্ছা ছিল না, কিন্তু কারও চাপে বা নির্দেশে বাধ্য হয়ে করতে হয়েছে!"
          </div>
          <div style="font-size: var(--font-small);line-height:1.6">
            উদাহরণ:
            <br>• <strong>母に野菜を食べさせられた。</strong> (মায়ের নির্দেশে বাধ্য হয়ে সবজি খেতে হয়েছে - আমার খেতে একদম মন ছিল না)।
            <br>• <strong>部長に歌を歌わされた。</strong> (ম্যানেজারের চাপে বাধ্য হয়ে পার্টিতে গান গাইতে হয়েছে)।
          </div>
        </div>

        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr>
                <th>গ্রুপ</th>
                <th>অভিধান রূপ</th>
                <th>使役受身 (বাধ্য হয়ে করা)</th>
                <th>সংক্ষিপ্ত রূপ (কথ্য ও JLPT)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>গ্রুপ ১ (Godan)</td>
                <td>飲む (পান করা)</td>
                <td>飲ませられる</td>
                <td><strong style="color:var(--primary)">飲まされる</strong></td>
              </tr>
              <tr>
                <td>গ্রুপ ১ (Godan)</td>
                <td>待つ (অপেক্ষা)</td>
                <td>待たせられる</td>
                <td><strong style="color:var(--primary)">待たされる</strong></td>
              </tr>
              <tr>
                <td>গ্রুপ ২ (Ichidan)</td>
                <td>食べる (খাওয়া)</td>
                <td><strong style="color:var(--level-n4)">食べさせられる</strong></td>
                <td>—</td>
              </tr>
              <tr>
                <td>গ্রুপ ৩ (Irregular)</td>
                <td>する (করা)</td>
                <td><strong style="color:var(--accent)">させられる</strong></td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

    </div>
  `;
}

function renderGrammar() {
  const all = (typeof GRAMMAR !== "undefined" ? GRAMMAR : []);
  const loadingBanner = (typeof dataLoadingBanner === "function" && typeof GrammarDataLoader !== "undefined")
    ? dataLoadingBanner([GrammarDataLoader], "ব্যাকরণের তথ্য") : "";
  const filtered = all.filter((g) => {
    if (grammarLevel !== "all" && g.level !== grammarLevel) return false;
    if (grammarQuery.trim()) {
      const q = grammarQuery.toLowerCase().trim();
      return (
        g.pattern.toLowerCase().includes(q) ||
        g.romaji.toLowerCase().includes(q) ||
        g.meaning_bn.toLowerCase().includes(q) ||
        g.meaningEn.toLowerCase().includes(q) ||
        (g.explanationBn && g.explanationBn.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return `
    <button class="back-link" data-action="open-browse">${icon("arrowLeft", 15)} Kanji library</button>

    <div class="view-head">
      <span class="eyebrow">Reference · ব্যাকরণ ও রূপান্তর মাস্টারক্লাস</span>
      <h2>Grammar & Mastery (文法と活用)</h2>
      <p>JLPT N5, N4 ও N3-এর জন্য প্রয়োজনীয় ব্যাকরণ প্যাটার্ন, রূপান্তরের জাদুকরী নিয়ম ও পরীক্ষার সবচেয়ে বিভ্রান্তিকর ফাঁদসমূহ।</p>
    </div>

    <!-- Navigation Tabs -->
    <div class="chips soft-chips grammar-nav-tabs" role="tablist" style="margin-bottom:var(--space-5);display:flex;gap:var(--space-2);flex-wrap:wrap">
      <button class="chip ${grammarTab === "list" ? "active" : ""}" data-action="grammar-tab" data-tab="list">
        ${icon("book", 15)} ব্যাকরণ প্যাটার্ন তালিকা (${all.length || (loadingBanner ? "…" : "0")})
      </button>
      <button class="chip ${grammarTab === "guide" ? "active" : ""}" data-action="grammar-tab" data-tab="guide">
        ${icon("refresh", 15)} রূপান্তর সহায়িকা ও গল্প
      </button>
      <button class="chip ${grammarTab === "traps" ? "active" : ""}" data-action="grammar-tab" data-tab="traps">
        ${icon("target", 15)} সাধারণ ভুলের ৭টি ফাঁদ (Traps)
      </button>
    </div>

    ${grammarTab === "guide" ? renderConjugationGuide() :
      grammarTab === "traps" ? renderGrammarTraps() : `
      
      <!-- Pattern List Mode -->
      ${loadingBanner}
      <div class="search-field">
        ${icon("search", 20)}
        <input id="grammar-search" type="search" value="${escapeHtml(grammarQuery)}" placeholder="প্যাটার্ন বা অর্থ দিয়ে খুঁজুন (যেমন: tara, হতে পারে, কারণ)…" autocomplete="off" spellcheck="false" aria-label="Search grammar" />
        <button class="search-clear ${grammarQuery ? "" : "hidden"}" data-action="clear-grammar-search" aria-label="Clear search">${icon("x", 16)}</button>
      </div>

      <div class="chips soft-chips" role="group" aria-label="Filter grammar by level" style="margin-bottom:var(--space-4)">
        <button class="chip ${grammarLevel === "all" ? "active" : ""}" data-action="grammar-level" data-level="all">All (${all.length})</button>
        ${["N5", "N4", "N3"].map((lvl) => {
          const count = all.filter((g) => g.level === lvl).length;
          return `<button class="chip ${grammarLevel === lvl ? "active" : ""}" data-action="grammar-level" data-level="${lvl}">${lvl} (${count})</button>`;
        }).join("")}
      </div>

      <div class="grammar-list" style="display:flex;flex-direction:column;gap:var(--space-3);margin-top:var(--space-4)">
        ${filtered.length ? filtered.map((g) => `
          <article class="grammar-card" style="background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-card);padding:var(--space-4) var(--space-5)">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:var(--space-3);margin-bottom:var(--space-2)">
              <div>
                <h3 style="font-family:var(--font-jp);font-size: var(--font-heading);font-weight: var(--fw-bold);color:var(--text);margin:0">${escapeHtml(g.pattern)}</h3>
                <span style="font-size: var(--font-label);color:var(--muted);font-family:monospace">${escapeHtml(g.romaji)}</span>
              </div>
              <span class="level-badge ${g.level}">JLPT ${g.level}</span>
            </div>

            <div style="font-size: var(--font-small);font-weight: var(--fw-bold);color:var(--primary);margin-bottom:var(--space-2)">
              ${g.meaning_bn ? escapeHtml(g.meaning_bn) + " " : ""}<span style="font-size: var(--font-label);font-weight: var(--fw-regular);color:var(--text-2)">(${escapeHtml(g.meaningEn)})</span>
            </div>

            <div style="background:var(--surface-2);border-radius:var(--radius-sm);padding:var(--space-2) var(--space-3);font-size: var(--font-label);color:var(--text);margin-bottom:var(--space-3);border-left:3px solid var(--primary)">
              <strong>গঠন (Formation):</strong> <code style="font-family:inherit;color:var(--text)">${escapeHtml(g.formation)}</code>
            </div>

            ${(g.explanationBn || g.explanationEn) ? `<p style="font-size: var(--font-small);line-height:1.5;color:var(--text-2);margin:0 0 var(--space-3)">${escapeHtml(g.explanationBn || g.explanationEn)}</p>` : ""}

            ${g.examples && g.examples.length ? `
              <div style="border-top:1px dashed var(--border);padding-top:var(--space-3);display:flex;flex-direction:column;gap:var(--space-2)">
                ${g.examples.map((ex) => `
                  <div style="background:rgba(var(--white-rgb), 0.02);border-radius:var(--radius-button);padding:var(--space-2) var(--space-3)">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-2)">
                      <div class="grammar-ex-jp" lang="ja">${ex.ruby || escapeHtml(ex.japanese)}</div>
                      <button class="speak-btn" data-action="speak" data-text="${escapeHtml(ex.japanese)}" aria-label="Listen">${icon("volume", 13)}</button>
                    </div>
                    <div style="font-size: var(--font-label);color:var(--muted);margin-top:var(--space-1)">${escapeHtml(ex.meaning_bn || ex.meaningEn || "")}</div>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </article>
        `).join("") : `
          <div class="empty">
            <strong>কোনো ব্যাকরণ পাওয়া যায়নি</strong>
            <p>অন্য কোনো অনুসন্ধান বা লেভেল দিয়ে দেখুন।</p>
          </div>
        `}
      </div>
    `}
  `;
}

let readerInputText = "";
let readerAnalyzedTokens = null;
let readerWordPopup = null;

function renderReader() {
  return `
    <button class="back-link" data-action="open-browse">${icon("arrowLeft", 15)} Kanji library</button>

    <div class="view-head">
      <span class="eyebrow">Reader & Analyzer · রিডার</span>
      <h2>Text Reader (読解)</h2>
      <p>যেকোনো জাপানি প্যারাগ্রাফ বা বাক্য পেস্ট করুন — স্বয়ংক্রিয়ভাবে ফুরিগানা তৈরি হবে এবং কাঞ্জিতে ট্যাপ করলেই ডিটেইলস দেখতে পাবেন।</p>
    </div>

    <div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-card);padding:var(--space-4);margin-bottom:var(--space-4)">
      <textarea id="reader-textarea" rows="4" style="width:100%;box-sizing:border-box;background:var(--surface-2);color:var(--text);border:1px solid var(--border);border-radius:var(--radius-button);padding:var(--space-3);font-family:var(--font-jp);font-size: var(--font-body);line-height:1.6;resize:vertical" placeholder="এখানে জাপানি টেক্সট পেস্ট করুন (যেমন: 私は毎朝七時に起きて、日本語を勉強します。)">${escapeHtml(readerInputText)}</textarea>

      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--space-2);margin-top:var(--space-3)">
        <div style="display:flex;flex-wrap:wrap;gap:var(--space-2)">
          <span style="font-size: var(--font-label);color:var(--muted);align-self:center">নমুনা:</span>
          <button class="chip soft-chip" data-action="reader-sample" data-sample="1">N5 বাক্য</button>
          <button class="chip soft-chip" data-action="reader-sample" data-sample="2">N4 বাক্য</button>
          <button class="chip soft-chip" data-action="reader-sample" data-sample="3">N3 বাক্য</button>
        </div>

        <button class="btn primary small" data-action="reader-analyze">
          ${icon("sparkles", 14)} ফুরিগানা তৈরি করুন
        </button>
      </div>
    </div>

    ${readerAnalyzedTokens ? `
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-card);padding:var(--space-5)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-4)">
          <span class="eyebrow" style="color:var(--primary)">শব্দে ট্যাপ করলে বাংলা অর্থ · কাঞ্জিতে ট্যাপ করলে বিস্তারিত</span>
          <button class="btn tonal small" data-action="speak" data-text="${escapeHtml(readerInputText)}">
            ${icon("volume", 14)} পুরো পাঠ শুনুন
          </button>
        </div>

        <div class="reader-content" style="font-family:var(--font-jp);font-size: var(--font-title);line-height:2.2;word-break:break-word">
          ${readerAnalyzedTokens}
        </div>
      </section>
    ` : ""}

    ${readerWordPopup ? `
      <div class="reader-word-pop" role="dialog" aria-label="শব্দের অর্থ">
        <div class="rwp-card">
          <button type="button" class="rwp-close" data-action="reader-word-close" aria-label="বন্ধ করুন">✕</button>
          <div class="rwp-word" lang="ja">${escapeHtml(readerWordPopup.word)}</div>
          <div class="rwp-reading" lang="ja">${escapeHtml(readerWordPopup.reading || "—")}</div>
          <div class="rwp-meaning">${escapeHtml(readerWordPopup.meaning || "অর্থ পাওয়া যায়নি")}</div>
          <div class="rwp-actions">
            <button type="button" class="btn ghost small" data-action="reader-word-close">বন্ধ</button>
            ${readerWordPopup.kanji ? `<button type="button" class="btn primary small" data-action="open-kanji" data-char="${escapeHtml(readerWordPopup.kanji)}">কাঞ্জি বিস্তারিত</button>` : ""}
          </div>
        </div>
      </div>
    ` : ""}
  `;
}

let printableLevel = "target";
let printablePage = 0;
let printablePerPage = 5;
let printableStartNum = 1;
let printableCustomChars = "";
let printableShowMeaning = true;
let printableStyleMode = "school"; // "school" | "alt"

/* Official Joyo Kanji Kun'yomi supplement for N4 kanji whose kun array was empty in raw JSON */
const JOYO_KUN_SUPPLEMENT = {
  "字": ["あざ"],
  "図": ["はか.る"],
  "室": ["むろ"],
  "理": ["ことわり"],
  "医": ["い.やす"],
  "発": ["た.つ"],
  "験": ["ため.す"],
  "業": ["わざ"],
  "病": ["や.む", "やまい"],
  "勉": ["つと.める"],
  "質": ["ただ.す"],
  "工": ["たくみ"],
  "台": ["うてな"],
};

/* Preferred primary Kun'yomi overrides where raw JSON lists prefix/archaic reading first */
const PREFERRED_PRIMARY_KUN = {
  "一": ["ひと.つ"],
  "二": ["ふた.つ"],
  "三": ["みっ.つ", "み.つ"],
  "四": ["よっ.つ", "よん"],
  "五": ["いつ.つ"],
  "六": ["むっ.つ", "む.つ"],
  "七": ["なな.つ", "なな"],
  "八": ["やっ.つ", "や.つ"],
  "九": ["ここの.つ"],
  "大": ["おお.きい"],
  "小": ["ちい.さい"],
  "天": ["あめ"],
  "雨": ["あめ"],
  "日": ["ひ"],
  "食": ["た.べる"],
  "後": ["うし.ろ", "あと", "おく.れる"],
  "白": ["しろ.い", "しろ"],
  "赤": ["あか.い", "あか"],
  "青": ["あお.い", "あお"],
  "黒": ["くろ.い", "くろ"],
  "高": ["たか.い", "たか"],
  "別": ["わか.れる", "わ.ける"],
  "引": ["ひ.く", "ひ.ける"],
};

function kataToHiraStr(str = "") {
  return String(str).replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

function hiraToKataStr(str = "") {
  return String(str).replace(/[\u3041-\u3096]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) + 0x60)
  );
}

function getEffectiveKunList(k) {
  if (!k) return [];
  const rawKun = Array.isArray(k.kun) && k.kun.length > 0
    ? k.kun
    : (JOYO_KUN_SUPPLEMENT[k.char] || []);
  if (rawKun.length === 0) return [];

  const preferred = PREFERRED_PRIMARY_KUN[k.char] || [];
  // Filter out pure prefix/suffix tokens like "ひと-", "おお-", "-か" if better readings exist
  const nonAffix = rawKun.filter((r) => !r.startsWith("-") && !r.endsWith("-"));
  const baseList = nonAffix.length > 0 ? nonAffix : rawKun.map((r) => r.replace(/^-|-$/g, ""));

  // Sort preferred readings to front while preserving all valid readings
  const ordered = [
    ...preferred.filter((p) => baseList.includes(p) || rawKun.includes(p)),
    ...baseList.filter((r) => !preferred.includes(r)),
  ];
  return [...new Set(ordered)].filter(Boolean);
}

function makeSchoolOnRow(k, onRaw) {
  const clean = String(onRaw || "").replace(/[.\-ー\s]/g, "");
  const kata = hiraToKataStr(clean);
  const hira = kataToHiraStr(clean);
  return {
    label: kata || "オン",
    subLabel: "音読み",
    unit: [{ furi: hira, char: k.char }],
  };
}

function makeSchoolKunRow(k, kunRaw) {
  const raw = String(kunRaw || "").trim().replace(/^-|-$/g, "");
  if (raw.includes(".")) {
    const parts = raw.split(".");
    const stemHira = kataToHiraStr(parts[0]);
    const okuriHira = kataToHiraStr(parts.slice(1).join(""));
    const okuriChars = Array.from(okuriHira).slice(0, 3);
    // Keep unit length 2, 3, or 4 so 12 columns divide evenly
    return {
      label: `${stemHira}ー${okuriHira}`,
      subLabel: "訓読み",
      unit: [
        { furi: stemHira, char: k.char },
        ...okuriChars.map((ch) => ({ furi: "", char: ch })),
      ],
    };
  }
  const hira = kataToHiraStr(raw.replace(/[\-ー\s]/g, ""));
  return {
    label: hira || "くん",
    subLabel: "訓読み",
    unit: [{ furi: hira, char: k.char }],
  };
}

function makeSchoolCompoundRow(k) {
  const vList = vocabEntries(k);
  const allCandidates = [
    ...vList.map((v) => ({ word: v.word, reading: kataToHiraStr(v.reading || "") })),
    ...(k.example && k.example.word
      ? [{ word: k.example.word, reading: kataToHiraStr(k.example.reading || "") }]
      : []),
  ].filter((c) => c.word && c.reading && c.word.length === 2);

  // Prefer 2-character pure Kanji compounds (no hiragana okurigana mixed in)
  const pureKanjiTwo = allCandidates.find((c) => /^[一-龯々ヶ]{2}$/.test(c.word)) || allCandidates[0];
  if (pureKanjiTwo && pureKanjiTwo.word.length === 2) {
    const w = pureKanjiTwo.word;
    const r = pureKanjiTwo.reading;
    const kIdx = w.indexOf(k.char);
    const onHiraList = (k.on || []).map((o) => kataToHiraStr(o.replace(/[.\-]/g, ""))).filter(Boolean);
    const kunHiraList = getEffectiveKunList(k).map((ku) => kataToHiraStr(ku.split(".")[0].replace(/[.\-]/g, ""))).filter(Boolean);
    const knownReadings = [...onHiraList, ...kunHiraList];

    let f0 = "";
    let f1 = "";
    let matched = false;
    for (const kr of knownReadings) {
      if (!kr) continue;
      if (kIdx === 0 && r.startsWith(kr) && r.length > kr.length) {
        f0 = kr;
        f1 = r.slice(kr.length);
        matched = true;
        break;
      }
      if (kIdx === 1 && r.endsWith(kr) && r.length > kr.length) {
        f0 = r.slice(0, r.length - kr.length);
        f1 = kr;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const mid = Math.ceil(r.length / 2);
      f0 = r.slice(0, mid);
      f1 = r.slice(mid);
    }

    // Never insert 'ー' inside an On'yomi or compound reading! Use clean '・' between the 2 kanji readings.
    return {
      label: `${f0}・${f1}`,
      subLabel: w,
      unit: [
        { furi: f0, char: w[0] },
        { furi: f1, char: w[1] },
      ],
    };
  }

  const kunList = getEffectiveKunList(k);
  if (kunList[0]) return makeSchoolKunRow(k, kunList[0]);
  if (k.on && k.on[0]) return makeSchoolOnRow(k, k.on[0]);
  return {
    label: k.char,
    subLabel: "",
    unit: [{ furi: "", char: k.char }],
  };
}

function getSchoolWorksheetRows(k) {
  // Exact match for the user's school worksheet sample preset (14 別, 15 引)
  if (printableStyleMode === "school") {
    if (k.char === "別") {
      return [
        { label: "ベツ", subLabel: "音読み", unit: [{ furi: "べつ", char: "別" }] },
        {
          label: "わかーれる",
          subLabel: "訓読み",
          unit: [
            { furi: "わか", char: "別" },
            { furi: "", char: "れ" },
            { furi: "", char: "る" },
          ],
        },
      ];
    }
    if (k.char === "引" && printableLevel === "school_demo") {
      return [
        {
          label: "ひーく",
          subLabel: "訓読み",
          unit: [
            { furi: "ひ", char: "引" },
            { furi: "", char: "く" },
          ],
        },
        {
          label: "びーき",
          subLabel: "割引",
          unit: [
            { furi: "わり", char: "割" },
            { furi: "びき", char: "引" },
          ],
        },
      ];
    }
  }

  const onList = k.on || [];
  const kunList = getEffectiveKunList(k);

  // Mode 2 ("alt"): Practice 2nd Kun'yomi (e.g., 別 -> わか.れる & わ.ける) or Kun + Jukugo Compound
  if (printableStyleMode === "alt") {
    if (kunList.length >= 2) {
      return [
        makeSchoolKunRow(k, kunList[0]),
        makeSchoolKunRow(k, kunList[1]),
      ];
    }
    if (onList.length > 0 && kunList.length === 1) {
      return [
        makeSchoolKunRow(k, kunList[0]),
        makeSchoolCompoundRow(k),
      ];
    }
    if (onList.length >= 2) {
      return [
        makeSchoolOnRow(k, onList[0]),
        makeSchoolOnRow(k, onList[1]),
      ];
    }
    return [
      onList[0] ? makeSchoolOnRow(k, onList[0]) : makeSchoolCompoundRow(k),
      makeSchoolCompoundRow(k),
    ];
  }

  // Mode 1 ("school" — Default): Row 1 = On'yomi (Katakana), Row 2 = Primary Kun'yomi (Hiragana + okurigana)
  if (onList.length > 0 && kunList.length > 0) {
    return [
      makeSchoolOnRow(k, onList[0]),
      makeSchoolKunRow(k, kunList[0]),
    ];
  }
  if (kunList.length >= 2) {
    return [
      makeSchoolKunRow(k, kunList[0]),
      makeSchoolKunRow(k, kunList[1]),
    ];
  }
  if (onList.length >= 2) {
    return [
      makeSchoolOnRow(k, onList[0]),
      makeSchoolOnRow(k, onList[1]),
    ];
  }
  if (onList.length === 1) {
    return [
      makeSchoolOnRow(k, onList[0]),
      makeSchoolCompoundRow(k),
    ];
  }
  if (kunList.length === 1) {
    return [
      makeSchoolKunRow(k, kunList[0]),
      makeSchoolCompoundRow(k),
    ];
  }
  return [
    makeSchoolCompoundRow(k),
    { label: "れんしゅう", subLabel: "", unit: [{ furi: "", char: k.char }] },
  ];
}

function buildTwelveSchoolCells(unit) {
  const safeUnit = Array.isArray(unit) && unit.length > 0 ? unit : [{ furi: "", char: "" }];
  const L = safeUnit.length;
  const cells = [];
  for (let col = 0; col < 12; col++) {
    const item = safeUnit[col % L];
    const isFirstGroup = col < L;
    // Complete repetitions only (if L=3, 12%3=0 so all 12 cells are active)
    const maxActiveCol = Math.floor(12 / L) * L;
    const isActive = col < maxActiveCol;
    cells.push({
      furi: isActive ? (item.furi || "") : "",
      traceChar: isFirstGroup && isActive ? (item.char || "") : "",
      groupEnd: isActive && ((col + 1) % L === 0) && col < 11,
    });
  }
  return cells;
}

function extractKanjiOnly(text = "") {
  if (!text) return [];
  // Match standard CJK Unified Ideographs range + Kanji iteration marks
  const kanjiRegex = /[\u4e00-\u9faf\u3400-\u4dbf々〆]/g;
  const matches = String(text).match(kanjiRegex) || [];
  return [...new Set(matches)];
}

function getPrintableKanjiPool() {
  if (printableLevel === "school_demo") {
    const demoChars = ["別", "引", "車", "電", "食", "飲"];
    return demoChars.map((c) => byChar[c]).filter(Boolean);
  }
  if (printableLevel === "custom" && printableCustomChars.trim()) {
    const chars = extractKanjiOnly(printableCustomChars.trim());
    const matched = chars.map((c) => byChar[c]).filter(Boolean);
    if (matched.length > 0) return matched;
  }
  if (printableLevel === "fav") {
    return state.favorites.map((c) => byChar[c]).filter(Boolean);
  }
  if (printableLevel === "target") {
    const lvls = typeof activeStudyLevels === "function" ? activeStudyLevels() : ["N4"];
    return KANJI.filter((k) => lvls.includes(k.level));
  }
  return KANJI.filter((k) => k.level === printableLevel);
}

function getCurrentPrintableSlice() {
  const pool = getPrintableKanjiPool();
  const totalPages = Math.max(1, Math.ceil(pool.length / printablePerPage));
  if (printablePage >= totalPages) printablePage = totalPages - 1;
  if (printablePage < 0) printablePage = 0;
  const startIdx = printablePage * printablePerPage;
  const items = pool.slice(startIdx, startIdx + printablePerPage);
  const baseNum = printableLevel === "school_demo" && printablePage === 0
    ? 14
    : (printableStartNum + startIdx);
  return { pool, totalPages, startIdx, items, baseNum };
}

function renderSchoolBlockMarkup(k, itemNumber) {
  const [row1, row2] = getSchoolWorksheetRows(k);
  const cells1 = buildTwelveSchoolCells(row1.unit);
  const cells2 = buildTwelveSchoolCells(row2.unit);
  const onStr = (k.on && k.on.length) ? k.on.join(", ") : "—";
  const kunArr = getEffectiveKunList(k);
  const kunStr = kunArr.length ? kunArr.join(", ") : "—";

  return `
    <div class="school-block" data-char="${escapeHtml(k.char)}">
      <!-- Top Number & Info Strip -->
      <div class="school-num-bar">
        <div class="school-num-badge">${itemNumber}</div>
        <div class="school-num-meta">
          ${printableShowMeaning ? `
            <span class="school-meta-bn">${escapeHtml(primaryMeaning(k))}</span>
            ${secondaryMeaning(k) ? `<span class="school-meta-en">· ${escapeHtml(secondaryMeaning(k))}</span>` : ""}
          ` : ""}
          <span class="school-meta-readings" lang="ja">音: <strong>${escapeHtml(onStr)}</strong> · 訓: <strong>${escapeHtml(kunStr)}</strong></span>
          <span class="school-meta-strokes">${k.level} · ${k.strokes} strokes</span>
        </div>
      </div>

      <!-- Row 1: Master Kanji + 10 Practice Boxes (first 3 trace, 7 blank) -->
      <div class="school-main-row">
        <div class="school-master-cell" title="${escapeHtml(primaryMeaning(k))}">
          <span class="school-master-kanji" lang="ja">${escapeHtml(k.char)}</span>
        </div>
        <div class="school-kanji-grid">
          ${Array.from({ length: 10 }).map((_, idx) => `
            <div class="school-kbox ${idx < 3 ? "is-trace" : ""}">
              <span class="school-guide-v" aria-hidden="true"></span>
              <span class="school-guide-h" aria-hidden="true"></span>
              ${idx < 3 ? `<span class="school-trace-char" lang="ja">${escapeHtml(k.char)}</span>` : ""}
            </div>
          `).join("")}
        </div>
      </div>

      <!-- Rows 2 & 3: 読み方 (Reading & Word Writing Practice, 12 columns) -->
      <div class="school-yomi-section">
        <div class="school-yomi-sidebar">
          <div class="school-yomi-vlabel" lang="ja" aria-label="読み方">
            <span>読</span><span>み</span><span>方</span>
          </div>
          <div class="school-yomi-labels">
            <div class="school-yomi-label-cell" lang="ja">
              <span class="school-yomi-text">${escapeHtml(row1.label)}</span>
            </div>
            <div class="school-yomi-label-cell" lang="ja">
              <span class="school-yomi-text">${escapeHtml(row2.label)}</span>
            </div>
          </div>
        </div>

        <div class="school-yomi-rows">
          <div class="school-yomi-row">
            ${cells1.map((c) => `
              <div class="school-yomi-col ${c.groupEnd ? "group-end" : ""}">
                <div class="school-furi-cell" lang="ja">${escapeHtml(c.furi)}</div>
                <div class="school-wbox ${c.traceChar ? "is-trace" : ""}">
                  ${c.traceChar ? `<span class="school-wtrace-char" lang="ja">${escapeHtml(c.traceChar)}</span>` : ""}
                </div>
              </div>
            `).join("")}
          </div>

          <div class="school-yomi-row">
            ${cells2.map((c) => `
              <div class="school-yomi-col ${c.groupEnd ? "group-end" : ""}">
                <div class="school-furi-cell" lang="ja">${escapeHtml(c.furi)}</div>
                <div class="school-wbox ${c.traceChar ? "is-trace" : ""}">
                  ${c.traceChar ? `<span class="school-wtrace-char" lang="ja">${escapeHtml(c.traceChar)}</span>` : ""}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPrintable() {
  const { pool, totalPages, items, baseNum } = getCurrentPrintableSlice();
  const targetLvls = typeof activeStudyLevels === "function" ? activeStudyLevels().join("·") : "N5·N4";

  return `
    <button class="back-link no-print" data-action="open-browse">${icon("arrowLeft", 15)} Kanji library</button>

    <div class="view-head no-print">
      <span class="eyebrow">Japanese School Worksheet · জাপানি স্কুল প্র্যাকটিস শিট</span>
      <h2>Printable Grid (漢字練習帳)</h2>
      <p>জাপানি ল্যাঙ্গুয়েজ স্কুলের আসল স্টাইলে কাঞ্জি ও 読み方 (Onyomi ও Kunyomi উচ্চারণ) লেখার অনুশীলন শিট। সরাসরি <strong>A4 ছবি (PNG) ডাউনলোড</strong> করুন অথবা <strong>প্রিন্ট / PDF</strong> হিসেবে সেভ করুন।</p>
    </div>

    <div class="school-controls-card no-print">
      <!-- Row 1: Level & Preset Filter Chips -->
      <div class="school-ctrl-group">
        <span class="school-ctrl-label">সেট নির্বাচন:</span>
        <div class="school-chip-row">
          <button class="chip ${printableLevel === "target" ? "active" : ""}" data-action="printable-level" data-level="target">🎯 আমার লক্ষ্য (${targetLvls})</button>
          <button class="chip ${printableLevel === "school_demo" ? "active" : ""}" data-action="printable-level" data-level="school_demo">🏫 স্কুল শিট নমুনা (14 別 · 15 引)</button>
          <button class="chip ${printableLevel === "N5" ? "active" : ""}" data-action="printable-level" data-level="N5">N5</button>
          <button class="chip ${printableLevel === "N4" ? "active" : ""}" data-action="printable-level" data-level="N4">N4</button>
          <button class="chip ${printableLevel === "N3" ? "active" : ""}" data-action="printable-level" data-level="N3">N3</button>
          <button class="chip ${printableLevel === "N2" ? "active" : ""}" data-action="printable-level" data-level="N2">N2</button>
          <button class="chip ${printableLevel === "N1" ? "active" : ""}" data-action="printable-level" data-level="N1">N1</button>
          <button class="chip ${printableLevel === "fav" ? "active" : ""}" data-action="printable-level" data-level="fav">★ ফেভারিট (${state.favorites.length})</button>
        </div>
      </div>

      <!-- Row 2: Custom Kanji Input + Worksheet Style Options -->
      <div class="school-ctrl-split">
        <div class="school-custom-box">
          <label class="school-ctrl-label" for="printable-custom-input">নিজের কাঞ্জি বা জাপানি বাক্য পেস্ট করুন (অটো-ফিল্টার):</label>
          <div class="school-custom-input-row">
            <input
              id="printable-custom-input"
              type="text"
              class="school-custom-input"
              placeholder="যেকোনো জাপানি লেখা বা বাক্য পেস্ট করুন (যেমন: 私は日本語を勉強します)"
              value="${escapeHtml(printableCustomChars)}"
            />
            <button class="btn secondary small" data-action="printable-custom-apply">শিট তৈরি</button>
          </div>
        </div>

        <div class="school-options-box">
          <div class="school-opt-pills">
            <button class="chip ${printableStyleMode === "school" ? "active" : ""}" data-action="printable-mode" data-mode="school" title="প্রথম সারিতে Onyomi এবং দ্বিতীয় সারিতে মূল Kunyomi অনুশীলন">Onyomi + Kunyomi (স্কুল স্ট্যান্ডার্ড)</button>
            <button class="chip ${printableStyleMode === "alt" ? "active" : ""}" data-action="printable-mode" data-mode="alt" title="কাঞ্জির ২য় Kunyomi (যেমন 別-এর わか.れる ও わ.ける) বা যৌগিক শব্দ অনুশীলন">সব Kunyomi / ২য় উচ্চারণ</button>
            <button class="chip ${printableShowMeaning ? "active" : ""}" data-action="printable-meaning-toggle">${printableShowMeaning ? "✓ বাংলা অর্থ সহ" : "+ বাংলা অর্থ"}</button>
          </div>
        </div>
      </div>

      <!-- Row 3: Pagination + Per-Page + Download / Print Action Buttons -->
      <div class="school-ctrl-footer">
        <div class="school-pager">
          <button class="btn secondary small" data-action="printable-page-prev" ${printablePage <= 0 ? "disabled" : ""}>◀ আগের পেজ</button>
          <span class="school-page-indicator">পেজ <strong>${printablePage + 1}</strong> / ${totalPages} <small>(${pool.length}টি কাঞ্জি)</small></span>
          <button class="btn secondary small" data-action="printable-page-next" ${printablePage >= totalPages - 1 ? "disabled" : ""}>পরের পেজ ▶</button>
          <div class="school-perpage-chips" title="প্রতি পেজে কয়টি ব্লক থাকবে (A4 স্ট্যান্ডার্ড ৫টি)">
            ${[3, 4, 5, 6].map((n) => `
              <button class="chip ${printablePerPage === n ? "active" : ""}" data-action="printable-per-page" data-count="${n}">${n}টি/পেজ ${n === 5 ? "(A4)" : ""}</button>
            `).join("")}
          </div>
        </div>

        <div class="school-action-btns">
          <button class="btn primary small" data-action="download-printable-sheet">
            ${icon("download", 15)} A4 শিট ডাউনলোড (PNG)
          </button>
          <button class="btn secondary small" data-action="window-print">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            প্রিন্ট / Save PDF
          </button>
        </div>
      </div>
    </div>

    <!-- Scrollable Wrapper for Mobile so the School Grid stays true-to-scale -->
    <div class="school-sheet-scroll-wrap">
      <div class="printable-sheet-paper school-sheet-paper" id="printable-area">
        <div class="school-sheet-header">
          <div class="school-sheet-title-block">
            <span class="school-sheet-jp-tag">漢字練習帳 · KANJI PRACTICE WORKSHEET</span>
            <h3>JLPT ${printableLevel === "school_demo" ? "School Worksheet (別・引)" : printableLevel === "target" ? targetLvls : printableLevel === "fav" ? "Favorites" : printableLevel === "custom" ? "Custom Set" : printableLevel} — কাঞ্জি ও 読み方 অনুশীলন শিট</h3>
          </div>
          <div class="school-sheet-sign">
            <span>名前 (Name): ______________________</span>
            <span>日付 (Date): ____/____/____</span>
          </div>
        </div>

        <div class="school-blocks-list">
          ${items.length > 0
            ? items.map((k, idx) => renderSchoolBlockMarkup(k, baseNum + idx)).join("")
            : `<div style="padding:var(--space-7);text-align:center;color:rgba(var(--surface-rgb), 0.12)">এই সেটে কোনো কাঞ্জি পাওয়া যায়নি। অন্য লেভেল নির্বাচন করুন।</div>`
          }
        </div>
      </div>
    </div>
  `;
}

/* ---------- Confusing Look-Alike Kanji Studio (দেখতে একই রকম যমজ কাঞ্জি) ---------- */

const CONFUSABLE_GROUPS = [
  {
    id: "katsu_kei_katsu_katsu",
    level: "N1",
    levels: ["N1"],
    titleBn: "তৃষ্ণা, ঘোষণা, বাদামী ও ধমক",
    chars: ["渇", "掲", "褐", "喝"],
    tipBn: "渇 (তৃষ্ণা)-এর বামে পানি (氵); 掲 (ঘোষণা/ঝোলানো)-এর বামে হাত (扌); 褐 (বাদামী)-এর বামে পোশাক (衤); আর 喝 (ধমক/চিৎকার)-এর বামে মুখ (口) আছে!"
  },
  {
    id: "sui_chu",
    level: "N1",
    levels: ["N1"],
    titleBn: "ক্ষয় বনাম আন্তরিকতা",
    chars: ["衰", "衷"],
    tipBn: "衰 (ক্ষয়/দুর্বল)-এর মাঝখানে দাগগুলো একটু জটিল এবং এটি পোশাক (衣) থেকে এসেছে; আর 衷 (আন্তরিকতা)-এর মাঝখানে একদম পরিষ্কার 'মধ্য' (中) কাঞ্জিটি আছে!"
  },
  {
    id: "ki_mi_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "নিজ বনাম সাপ",
    chars: ["己", "巳"],
    tipBn: "己 (নিজ)-এর ওপরের মুখ খোলা থাকে; আর 巳 (সাপ)-এর ওপরের মুখটি পুরোপুরি বন্ধ!"
  },
  {
    id: "hito_hairu_hachi",
    level: "N5",
    levels: ["N5"],
    titleBn: "মানুষ, প্রবেশ ও আট",
    chars: ["人", "入", "八"],
    tipBn: "人 (মানুষ)-এর বাম দিকের স্ট্রোকটি লম্বা; 入 (প্রবেশ করা)-এর ডান দিকের স্ট্রোকটি উপর থেকে এসে বাঁ দিকে হেলান দেয়; আর 八 (আট)-এর মাঝখানে ফাঁকা জায়গা থাকে!"
  },
  {
    id: "tsuchi_shi",
    level: "N5",
    levels: ["N5", "N1"],
    titleBn: "মাটি বনাম সামুরাই/যোদ্ধা",
    chars: ["土", "士"],
    tipBn: "土 (মাটি — ত্সুচি)-এর নিচের দাগটি লম্বা (মাটির ভিত্তি চওড়া হয়); আর 士 (সামুরাই — শি)-এর উপরের দাগটি লম্বা (যোদ্ধার কাঁধ চওড়া হয়)!"
  },
  {
    id: "sen_hosu",
    level: "N5",
    levels: ["N5", "N2"],
    titleBn: "হাজার, দশ ও শুকানো",
    chars: ["千", "十", "干"],
    tipBn: "十 (দশ)-এর উপরে কিছু নেই; 千 (হাজার)-এর উপরে বাঁকানো হেলানো দাগ (ノ) আছে; আর 干 (শুকানো)-এর উপরে সোজা সমান্তরাল ছাদ (一) আছে!"
  },
  {
    id: "dai_tai_inu",
    level: "N5",
    levels: ["N5", "N4", "N3"],
    titleBn: "বড়, মোটা, কুকুর ও আকাশ",
    chars: ["大", "太", "犬", "天"],
    tipBn: "大 (বড়)-তে কোনো ফোঁটা নেই; নিচে ফোঁটা দিলে 太 (মোটা — পেট মোটা); ডানপাশে উপরে ফোঁটা দিলে 犬 (কুকুর — কানের কাছে ফোঁটা); আর উপরে আরেকটি ছাদ দিলে 天 (আকাশ)!"
  },
  {
    id: "hi_shiro_hyaku_me",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "সূর্য, সাদা, একশ ও চোখ",
    chars: ["日", "白", "百", "目"],
    tipBn: "日 (সূর্য/দিন)-এর ভেতরে ১টি দাগ; উপরে ছোট ঝুঁটি (ノ) দিলে 白 (সাদা); উপরে সোজা এক (一) দিলে 百 (একশ); আর ভেতরে ২টি দাগ দিলে 目 (চোখ)!"
  },
  {
    id: "ki_hon_kyuu_karada",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "গাছ, বই, বিশ্রাম ও শরীর",
    chars: ["木", "本", "休", "体"],
    tipBn: "木 হলো গাছ; গাছের গোড়ায় দাগ দিলে 本 (মূল/বই); মানুষ (亻) গাছের (木) পাশে দাঁড়ালে 休 (বিশ্রাম); আর মানুষ (亻) মূল (本) মিলে 体 (শরীর)!"
  },
  {
    id: "ushi_uma_nen",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "গরু, দুপুর, বছর ও অর্ধেক",
    chars: ["牛", "午", "年", "半"],
    tipBn: "牛 (গরু)-এর মাঝের খাড়া দাগটি উপরের লাইন ভেদ করে শিং-এর মতো বের হয়ে থাকে; আর 午 (দুপুর/ঘোড়া)-এর মাথা উপরের লাইনের নিচেই থেমে যায়!"
  },
  {
    id: "migi_hidari_ishi",
    level: "N5",
    levels: ["N5", "N3"],
    titleBn: "ডান, বাম, পাথর ও নাম",
    chars: ["右", "左", "石", "名"],
    tipBn: "右 (ডান — মিগি)-এর নিচে মুখ (口 — ডান হাতে খাওয়া); 左 (বাম — হিদারি)-এর নিচে কাজ/স্কেল (工); আর 石 (পাথর)-এর উপরের বাঁ দাগটি ছাদ ভেদ করে ওঠে না!"
  },
  {
    id: "ue_shita_tomaru",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "উপরে, নিচে, থামা ও সঠিক",
    chars: ["上", "下", "止", "正"],
    tipBn: "上 (উপরে)-এ দাগ নিচের রেখার উপরে দাঁড়িয়ে; 下 (নিচে)-এ দাগ উপরের রেখা থেকে নিচে ঝুলে আছে; 止 (থামা)-এ নিচে ভিত্তি ও ডানে পা; আর উপরে ছাদ দিলে 正 (সঠিক)!"
  },
  {
    id: "kiku_tou_aida_aku_shimeru",
    level: "N5",
    levels: ["N5", "N4", "N3"],
    titleBn: "দরজা পরিবারের ৫ ভাই (শোনা, প্রশ্ন, মাঝখান, খোলা, বন্ধ)",
    chars: ["聞", "問", "間", "開", "閉"],
    tipBn: "দরজার (門) ভেতরে: কান (耳) থাকলে 聞 (শোনা); মুখ (口) থাকলে 問 (প্রশ্ন করা); সূর্য (日) থাকলে 間 (ফাঁক/মাঝখান); দুই হাত দিয়ে ঠেললে 開 (খোলা); আর তীর/তালা দিলে 閉 (বন্ধ)!"
  },
  {
    id: "hanasu_kataru_yomu",
    level: "N5",
    levels: ["N5"],
    titleBn: "কথা বলা, ভাষা ও পড়া",
    chars: ["話", "語", "読"],
    tipBn: "সবগুলোর বামে কথা (言) আছে: ডানে জিভ (舌) থাকলে 話 (কথা বলা); ডানে পাঁচটি মুখ (吾) থাকলে 語 (ভাষা); আর ডানে বিক্রি/বই (売) থাকলে 読 (পড়া)!"
  },
  {
    id: "kaku_hiru_ga",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "লেখা, দুপুর ও ছবি",
    chars: ["書", "昼", "画"],
    tipBn: "書 (লেখা)-এর উপরে তুলি (聿) ও নিচে日; 昼 (দুপুর)-এর উপরে 尺 ও নিচে সূর্য ও মাটি (旦); আর 画 (ছবি/স্ট্রোক)-এর চারপাশে ফ্রেমের বাক্স (凵) আছে!"
  },
  {
    id: "tou_dou_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "দল ও গোষ্ঠী",
    chars: ["党", "団"],
    tipBn: "党 (দল)-এর নিচে ভাই (兄) আছে; আর 団 (দল/গোষ্ঠী)-এর ভেতরে বুদ্ধিমত্তা (寸) ও বাইরে সীমানা (囗) আছে।"
  },
  {
    id: "ku_nioi_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "এলাকা ও গন্ধ",
    chars: ["区", "匂"],
    tipBn: "区 (এলাকা)-এর ভেতরে ক্রস (乂) খোলা বাক্সের মতো; আর 匂 (গন্ধ)-এর ভেতরে ছোট 力 এবং বাইরে মোড়ানো 勹 আছে।"
  },
  {
    id: "han_bou_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "বিক্রি ও বাণিজ্য",
    chars: ["販", "貿"],
    tipBn: "販 (বিক্রি)-এর বামে প্রকাশ-অংশ (反) এবং নিচে শামুক (貝); আর 貿 (বাণিজ্য)-এর উপরে 刀+米-এর মতো আকৃতি, নিচে শামুক (貝)।"
  },
  {
    id: "tetsu_dou_kou_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "লোহা, তামা ও খনিজ",
    chars: ["鉄", "銅", "鉱"],
    tipBn: "তিনটিতেই বামে ধাতু (金)। 鉄 (লোহা)-এর ডানে 失, 銅 (তামা)-এর ডানে 同, আর 鉱 (খনিজ)-এর ডানে 広 আছে।"
  },
  {
    id: "ho_sou_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "পরিপূরক, পোশাক ও নৌযাত্রা",
    chars: ["補", "装", "航"],
    tipBn: "補 (পরিপূরক)-এর বামে কাপড় (衤); 装 (সাজ)-এর উপরে খাটো কাপড় (壮) নিচে কাপড় (衣); আর 航 (নৌযাত্রা)-এর বামে নৌকা (舟) আছে।"
  },
  {
    id: "iwa_kishi_sumi_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "পাথর, উপকূল ও কয়লা",
    chars: ["岩", "岸", "炭"],
    tipBn: "岩 (পাথর)-এর উপরে পাহাড় (山) নিচে পাথর (石); 岸 (উপকূল)-এর উপরে পাহাড় (山) নিচে কাগজ-বাঁক (厂+干); আর 炭 (কয়লা)-এর উপরে পাহাড় (山) নিচে ছাই (灰) আছে।"
  },
  {
    id: "tei_soko_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "নিচু ও তলদেশ",
    chars: ["低", "底"],
    tipBn: "低 (নিচু)-এর বামে মানুষ (亻), আর 底 (তলদেশ)-এর বামে ঢালু ছাদ (广) আছে। ডান অংশ 氐 দুটোতেই এক।"
  },
  {
    id: "mai_ban_eda_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "গণনা, তক্তা ও ডালপালা",
    chars: ["枚", "板", "枝"],
    tipBn: "枚 (গণনা)-এর বামে কাঠ (木) ডানে আঘাত (攵); 板 (তক্তা)-এর বামে কাঠ (木) ডানে বিপরীত (反); আর 枝 (ডাল)-এর বামে কাঠ (木) ডানে খালি হাত (支) আছে।"
  },
  {
    id: "kon_ryou_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "মেশানো ও মাছ ধরা",
    chars: ["混", "漁"],
    tipBn: "দুটোতেই বামে পানি (氵)। 混 (মেশানো)-এর ডানে সূর্য+তুলনা (昆), আর 漁 (মাছ ধরা)-এর ডানে মাছ (魚) আছে।"
  },
  {
    id: "koi_nayami_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "ভালোবাসা ও দুশ্চিন্তা",
    chars: ["恋", "悩"],
    tipBn: "恋 (ভালোবাসা)-এর উপরে সরল-অংশ (亦) নিচে মন (心); আর 悩 (দুশ্চিন্তা)-এর বামে খাড়া মন (忄) এবং ডানে সরল চিন্তা (⺍+巾) আছে।"
  },
  {
    id: "setsu_kan_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "সংযোগ ও বিনিময়",
    chars: ["接", "換"],
    tipBn: "দুটোতেই বামে হাত (扌)। 接 (সংযোগ)-এর ডানে স্ত্রী-অংশ (妾), আর 換 (বিনিময়)-এর ডানে জোড়া-হাত (奐) আছে।"
  },
  {
    id: "fun_tsubu_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "গুঁড়ো ও দানা",
    chars: ["粉", "粒"],
    tipBn: "দুটোতেই বামে ধান (米)। 粉 (গুঁড়ো)-এর ডানে ভাগ (分), আর 粒 (দানা)-এর ডানে দাঁড়ানো (立) আছে।"
  },
  {
    id: "shou_nen_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "পোড়ানো ও দহন",
    chars: ["焼", "燃"],
    tipBn: "দুটোতেই বামে আগুন (火)। 焼 (পোড়ানো)-এর ডানে উঁচু (尭), আর দহন (燃)-এর ডানে প্রকৃতি (然) আছে।"
  },
  {
    id: "ketsu_sara_shio_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "রক্ত, থালা ও লবণ",
    chars: ["血", "皿", "塩"],
    tipBn: "血 (রক্ত)-এর উপরে ফোঁটা (丿) নিচে থালা (皿); 皿 (থালা) একাই থালা; আর লবণ (塩)-এর উপরে উষ্ণ-অংশ (昜-রূপ) নিচে থালা (皿) আছে।"
  },
  {
    id: "mune_ude_kata_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "বুক, হাত ও কাঁধ",
    chars: ["胸", "腕", "肩"],
    tipBn: "胸 (বুক) ও হাত (腕)-এর বামে দেহ (月)। 胸-এর ডানে বাঁক (匈), 腕-এর ডানে হামাগুড়ি (夗); আর কাঁধ (肩)-এর উপরে দরজা (戸) নিচে দেহ (月) আছে।"
  },
  {
    id: "namida_eki_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "চোখের জল ও তরল",
    chars: ["涙", "液"],
    tipBn: "দুটোতেই বামে পানি (氵)। 涙 (চোখের জল)-এর ডানে প্রধান-অংশ (戾), আর তরল (液)-এর ডানে রাত (夜) আছে।"
  },
  {
    id: "jun_seki_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "বিশুদ্ধ ও কৃতিত্ব",
    chars: ["純", "績"],
    tipBn: "দুটোতেই বামে সুতা (糸)। 純 (বিশুদ্ধ)-এর ডানে জমা (屯), আর কৃতিত্ব (績)-এর ডানে দায়িত্ব (責) আছে।"
  },
  {
    id: "hada_fu_i_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "চামড়া, ত্বক ও পাকস্থলী",
    chars: ["肌", "膚", "胃"],
    tipBn: "肌 (চামড়া)-এর বামে দেহ (月) ডানে টেবিল (几); ত্বক (膚)-এর উপরে ঘাস-আবরণ (虖-অংশ) নিচে দেহ (胃); আর পাকস্থলী (胃)-এর উপরে ক্ষেত (田) নিচে দেহ (月) আছে।"
  },
  {
    id: "koshi_zou_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "কোমর ও অঙ্গ-প্রত্যঙ্গ",
    chars: ["腰", "臓"],
    tipBn: "দুটোতেই বামে দেহ (月)। 腰 (কোমর)-এর ডানে কোমরবন্ধ (要), আর অঙ্গ (臓)-এর ডানে ভাণ্ডার (蔵) আছে।"
  },
  {
    id: "kan_ase_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "শুকানো ও ঘাম",
    chars: ["干", "汗"],
    tipBn: "干 (শুকানো) হলো দুই তলা সোজা দণ্ড; আর ঘাম (汗)-এর বামে অতিরিক্ত পানি (氵) যোগ হয়েছে।"
  },
  {
    id: "koori_ei_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "বরফ ও চিরন্তন",
    chars: ["氷", "永"],
    tipBn: "氷 (বরফ)-এর উপরে ফোঁটা (丶) এবং পানির (水) মতো আকৃতি; আর চিরন্তন (永)-এর উপরে বিন্দু নেই, শুধু মোচড়ানো স্রোত।"
  },
  {
    id: "on_shitsuke_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "উষ্ণ ও আর্দ্র",
    chars: ["温", "湿"],
    tipBn: "দুটোতেই বামে পানি (氵)। 温 (উষ্ণ)-এর ডানে হাঁড়ির ঢাকনা (昷), আর আর্দ্র (湿)-এর ডানে সুতা+পাতা (㬎-অংশ) আছে।"
  },
  {
    id: "kumo_kumori_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "মেঘ ও মেঘলা",
    chars: ["雲", "曇"],
    tipBn: "দুটোরই উপরে বৃষ্টি (雨)। মেঘ (雲)-এর নিচে হাঁড়ির মুখ (云), আর মেঘলা (曇)-এর নিচে সূর্য (日) আছে।"
  },
  {
    id: "take_tsutsu_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "বাঁশ ও নল",
    chars: ["竹", "筒"],
    tipBn: "竹 (বাঁশ) হলো জোড়া বাঁশ-পাতা; আর নল (筒)-এর বামে সেই বাঁশ (⺮) এবং ডানে সমান (同) আছে।"
  },
  {
    id: "shi_kun_n2",
    level: "N2",
    levels: ["N2"],
    titleBn: "সাময়িকী, শব্দ ও শিক্ষা",
    chars: ["誌", "詞", "訓"],
    tipBn: "দুটোতে বামে কথা (言)। সাময়িকী (誌)-এর ডানে মন (志), শব্দ (詞)-এর ডানে পরিচালক (司); আর শিক্ষা (訓)-এর ডানে নদীর স্রোত (川) আছে।"
  },
  {
    id: "ichi_ni_san_n5",
    level: "N5",
    levels: ["N5"],
    titleBn: "এক, দুই ও তিন",
    chars: ["一", "二", "三"],
    tipBn: "অনুভূমিক দাগের সংখ্যাই সংখ্যা নির্দেশ করে: 一 (এক) এক দাগ, 二 (দুই) দুই দাগ, আর 三 (তিন) তিন দাগ!"
  },
  {
    id: "gatsu_tsuki_nen_n5",
    level: "N5",
    levels: ["N5"],
    titleBn: "মাস, চাঁদ ও বছর",
    chars: ["月", "年"],
    tipBn: "月 (মাস/চাঁদ)-এর ভেতরে দুই দাগ; আর 年 (বছর)-এর তিনটি অনুভূমিক দাগের মাঝে খাড়া দাগ দিয়ে নিচে খাড়া-বাঁক আছে!"
  },
  {
    id: "ki_mori_moku_n5",
    level: "N5",
    levels: ["N5"],
    titleBn: "গাছ ও আগুন",
    chars: ["木", "火"],
    tipBn: "木 (গাছ)-এর নিচের দুই দাগ সোজা বাঁ-ডানে ছড়ায়; আর 火 (আগুন)-এর দুই পাশে ফোঁটা (丶) আছে — স্পার্কই পার্থক্য!"
  },
  {
    id: "sensei_sei_umu_n5",
    level: "N5",
    levels: ["N5"],
    titleBn: "আগে/সামনে ও নাম",
    chars: ["先", "名"],
    tipBn: "先 (আগে)-এর উপরে গরুর শিং (⺧) ও নিচে পা (儿); আর 名 (নাম)-এর উপরে সন্ধ্যা (夕) ও নিচে মুখ (口) আছে!"
  },
  {
    id: "haha_bobo_n5",
    level: "N5",
    levels: ["N5"],
    titleBn: "মা ও নারী/মেয়ে",
    chars: ["母", "女"],
    tipBn: "女 (মেয়ে)-এর ভেতরে খাড়া-বাঁক ক্রস হয়েছে; আর 母 (মা)-এর ভেতরে দুই ফোঁটা (দুধ-বিন্দু) এবং উপর-নিচে দাগ ছাড়িয়ে গেছে!"
  },
  {
    id: "kin_go_n5",
    level: "N5",
    levels: ["N5"],
    titleBn: "সোনা ও দুপুর",
    chars: ["金", "午"],
    tipBn: "金 (সোনা)-এর উপরে ছাদ (人) নিচে দুই ফোঁটা ও মাটির ভিত (土); আর 午 (দুপুর)-এর উপরে ছোট ছাদ (⺈) নিচে দশ (十) আছে!"
  },
  {
    id: "ame_kuki_kin_n5",
    level: "N5",
    levels: ["N5"],
    titleBn: "বৃষ্টি ও দেশ",
    chars: ["雨", "国"],
    tipBn: "雨 (বৃষ্টি)-এর ভেতরে চার ফোঁটা ঝরে পড়ে; আর 国 (দেশ)-এর চারপাশে সীমানা (囗) ও ভেতরে আভা (玉) আছে!"
  },
  {
    id: "ta_you_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "ক্ষেত ও ব্যবহার",
    chars: ["田", "用"],
    tipBn: "田 (ক্ষেত)-এর ভেতরে ক্রস (十) — চার ভাগ করা জমি; আর 用 (ব্যবহার)-এর উপরে ছোট বাঁক (𠂉) নিচে স্তম্ভ (巾-সদৃশ)!"
  },
  {
    id: "yuu_uta_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "সন্ধ্যা ও অনেক",
    chars: ["夕", "多"],
    tipBn: "夕 (সন্ধ্যা) একটি বাঁকা দাগ ও ফোঁটা; আর 多 (অনেক) হলো সেই 夕 দুইবার পাশাপাশি — সন্ধ্যারে বেশি!"
  },
  {
    id: "ushi_inu_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "গরু ও কুকুর",
    chars: ["牛", "犬"],
    tipBn: "牛 (গরু)-এর উপরে ছোট শিং-এর ছেঁড়া দাগ; আর 犬 (কুকুর)-এর উপরে বড় (大) ডানে একটি ফোঁটা — কুকুরের লেজ!"
  },
  {
    id: "soku_hashiru_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "পা ও দৌড়ানো",
    chars: ["足", "走"],
    tipBn: "足 (পা)-এর উপরে মুখ (口) নিচে হাঁটার পা (龰); আর 走 (দৌড়ানো)-এর উপরে মাটি (土) নিচে একই পা (龰) — মাটিতে পা ছুঁয়ে দৌড়!"
  },
  {
    id: "ane_imouto_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "বড় বোন ও ছোট বোন",
    chars: ["姉", "妹"],
    tipBn: "দুটোতেই বামে মেয়ে (女)। 姉 (বড় বোন)-এর ডানে বাঁকা খাড়া দাগ; আর 妹 (ছোট বোন)-এর ডানে অনির্দিষ্ট (未)!"
  },
  {
    id: "watashi_shiru_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "ব্যক্তিগত ও জানা",
    chars: ["私", "知"],
    tipBn: "দুটোরই বামে ধান (禾) আর ডানে বাঁকা মাথা — প্রায় একই রকম! 私 (ব্যক্তিগত)-এর ডানে গোপন (厶); আর 知 (জানা)-এর ডানে মুখ (口)।"
  },
  {
    id: "tsukuru_tsukau_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "বানানো ও ব্যবহার",
    chars: ["作", "使"],
    tipBn: "দুটোরই বামে মানুষ (亻)। 作 (বানানো)-এর ডানে ছোট (乍); আর 使 (ব্যবহার)-এর ডানে অধিকারী (吏) — এক দাগ বেশি!"
  },
  {
    id: "i_omoi_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "ইচ্ছা ও ভাবনা",
    chars: ["意", "思"],
    tipBn: "দুটোরই নিচে মন (心)। 意 (ইচ্ছা)-এর উপরে শব্দ (音); আর 思 (ভাবনা)-এর উপরে ক্ষেত (田) — মাঠের উপর মন ছড়ায়!"
  },
  {
    id: "akarui_kisha_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "উজ্জ্বল/আলো ও কাগজ",
    chars: ["明", "紙"],
    tipBn: "উজ্জ্বল (明)-এ দিন (日) পাশে চাঁদ (月) — দিন-রাত মিলে আলো; আর সংবাদপত্র (紙)-এর বামে সুতা (糸) ডানে চাকতি (氏) — কাগজ তৈরির উপকরণ!"
  },
  {
    id: "tabi_zoku_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "ভ্রমণ ও জাতি",
    chars: ["旅", "族"],
    tipBn: "দুটোরই বামে পতাকা (方)। ভ্রমণ (旅)-এর ডানে বিশ (𠂉+氏-সদৃশ); আর জাতি (族)-এর ডানে তীর (矢) — পতাকার নিচে ধনুক-তীর বহনকারীরা!"
  },
  {
    id: "shitsu_kashi_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "গুণমান ও ধার দেওয়া",
    chars: ["質", "貸"],
    tipBn: "দুটোরই নিচে শামুক (貝)। মান (質)-এর উপরে কুঠার (斤+貝-অংশ); আর ঋণ (貸)-এর উপরে প্রধান (代) — মানুষ (亻) ও ছিপ (弋-অংশ)!"
  },
  {
    id: "umi_you_chuu_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "সমুদ্র, মহাসাগর ও ঢালা",
    chars: ["海", "洋", "注"],
    tipBn: "তিনটিতেই বামে পানি (氵)। 海 (সমুদ্র)-এর ডানে প্রতিটি (毎); মহাসাগর (洋)-এর ডানে ভেড়া (羊); আর ঢালা (注)-এর ডানে প্রধান (主) — মাথায় ফোঁটা নিয়ে!"
  },
  {
    id: "shin_atarashii_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "অভিভাবক ও নতুন",
    chars: ["親", "新"],
    tipBn: "দুটোরই বামে তেরছুলি (亲)। অভিভাবক (親)-এর ডানে চোখ (見); আর নতুন (新)-এর ডানে কুঠার (斤) — কুঠার দিয়ে নতুন কাঠ কাটা!"
  },
  {
    id: "yasu_ji_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "সস্তা ও অক্ষর",
    chars: ["安", "字"],
    tipBn: "দুটোরই উপরে ছাদ (宀)। সস্তা (安)-এর নিচে মেয়ে (女); আর অক্ষর (字)-এর নিচে শিশু (子) — ছাদের নিচে মেয়ে থাকলে শান্ত, শিশু থাকলে অক্ষর!"
  },
  {
    id: "shitsu_okuya_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "ঘর ও কক্ষ",
    chars: ["室", "屋"],
    tipBn: "দুটোরই নিচে পর্যন্ত (至)। ঘর (室)-এর উপরে গম্বুজ-ছাদ (宀); আর কক্ষ (屋)-এর উপরে শব-ছাদ (尸) — ছাদ বদলালেই অর্থ বদল!"
  },
  {
    id: "hajimari_dai_n4",
    level: "N4",
    levels: ["N4"],
    titleBn: "শুরু ও মঞ্চ/স্ট্যান্ড",
    chars: ["始", "台"],
    tipBn: "দুটোরই ডানে মঞ্চ (台)। শুরু (始)-এর বামে মেয়ে (女); আর ভিত্তি (台) একাই দাঁড়িয়ে — উপরে হাতুড়ি (ム-সদৃশ) নিচে মুখ (口)!"
  },
  {
    id: "nemuri_yume_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "ঘুম ও স্বপ্ন",
    chars: ["眠", "夢"],
    tipBn: "眠 (ঘুম)-এর বামে চোখ (目) ডানে জনগণ (民); আর 夢 (স্বপ্ন)-এর উপরে ঘাস (艹) মাঝে চোখ (目) নিচে সন্ধ্যা (夕) — রাতে চোখে স্বপ্ন!"
  },
  {
    id: "umi_beach_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "বন্দর ও সাঁতার",
    chars: ["港", "泳"],
    tipBn: "দুটোতেই বামে পানি (氵)। 港 (বন্দর)-এর ডানে ছোট (巷); আর 泳 (সাঁতার)-এর ডানে চিরস্থায়ী (永) — পানিতে চিরকাল!"
  },
  {
    id: "shizuka_omou_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "শান্ত ও ভাবনা",
    chars: ["静", "想"],
    tipBn: "静 (শান্ত)-এর বামে নীল (青) ডানে দ্বন্দ্ব (争); আর 想 (ভাবনা)-এর উপরে কথা-চিত্র (相) নিচে হৃদয় (心) — হৃদয়ে ছবি উঠলেই ভাবনা!"
  },
  {
    id: "shiki_kyu_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "আচার ও বল",
    chars: ["式", "球"],
    tipBn: "式 (আচার)-এর বামে কাঠামো (弋) ডানে কারিগরি (工); আর 球 (বল)-এর বামে রাজা (王) ডানে চাহিদা (求) — রাজার চাওয়া বল!"
  },
  {
    id: "chichi_toshi_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "শহর ও রাজধানী",
    chars: ["都", "市"],
    tipBn: "都 (রাজধানী)-এর বামে ব্যবস্থা (者) ডানে শহরের পাহাড় (阝); আর 市 (শহর)-এর উপরে ছাদ (亠) নিচে ঝুল (巾) — বড়টার সাথে পাহাড়-আংশ (阝)!"
  },
  {
    id: "atama_kao_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "মাথা ও মুখ",
    chars: ["首", "顔"],
    tipBn: "首 (মাথা)-এর উপরে দুই শিং (丷) নিচে মুখ (自); আর 顔 (মুখ)-এর বামে মাথা-দাগ (彦-অংশ) ডানে পাতা (頁) — মাথার পাতাই মুখ!"
  },
  {
    id: "yuki_kaze_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "তুষার ও ঠান্ডা রোদ",
    chars: ["雪", "晴"],
    tipBn: "雪 (তুষার)-এর উপরে বৃষ্টি (雨) নিচে হাত (ヨ-সদৃশ); আর 晴 (রোদ)-এর বামে সূর্য (日) ডানে নীল (青) — সূর্যের নীল আকাশ!"
  },
  {
    id: "gensho_genjitsu_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "ঘটনা ও বাস্তব",
    chars: ["現", "実"],
    tipBn: "現 (উপস্থিত)-এর বামে রাজা (王) ডানে দেখা (見); আর 実 (বাস্তব)-এর উপরে ছাদ (宀) নিচে মাথা (頭-অংশ) — ছাদের নিচেই বাস্তব!"
  },
  {
    id: "machibiki_bangou_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "সুর/তদন্ত ও নম্বর",
    chars: ["調", "号"],
    tipBn: "調 (খোঁজা)-এর বামে বলা (言) ডানে সপ্তাহ (周); আর 号 (নম্বর)-এর উপরে মুখ (口) নিচে শব (丂) — মুখের শব্দই নম্বর!"
  },
  {
    id: "hou_houshiki_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "আইন/পদ্ধতি ও অবস্থা/চিঠি",
    chars: ["法", "状"],
    tipBn: "法 (আইন)-এর বামে পানি (氵) ডানে যাওয়া (去); আর 状 (অবস্থা)-এর বামে কুঠার (丬) ডানে ঘোড়া-দাগ (犬-সদৃশ) — অবস্থার কুঠার!"
  },
  {
    id: "doryoku_rourei_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "পরিশ্রম ও শ্রম",
    chars: ["労", "努"],
    tipBn: "労 (শ্রম)-এর উপরে ঘাস (艹) মাঝে ছাদ (冖) নিচে শক্তি (力); আর 努 (পরিশ্রম)-এর উপরে মেয়ে (女) নিচে সেই শক্তি (力) — শক্তি উপরে না নিচে, সেটাই পার্থক্য!"
  },
  {
    id: "kaze_kaze_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "সূর্য/আলো ও জাহাজ/নৌকা",
    chars: ["陽", "船"],
    tipBn: "陽 (সূর্যের দিক)-এর বামে পাহাড়-আংশ (阝) ডানে সূর্য (日); আর 船 (নৌকা)-এর বামে নৌকা (舟) ডানে মুখ (口) ও পাল (几) — নৌকার পাল!"
  },
  {
    id: "osoi_enchou_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "দেরি ও দূরত্ব",
    chars: ["遅", "遠"],
    tipBn: "দুটোতেই নিচে চলা (⻌)। 遅 (দেরি)-এর ভেতরে ভেড়া (犀-অংশ); আর 遠 (দূর)-এর ভেতরে প্রত্যাখ্যান (袁) — পথ দীর্ঘ হলেই দূর!"
  },
  {
    id: "naru_otosu_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "শব্দ করা ও ভাঁজ করা",
    chars: ["鳴", "折"],
    tipBn: "鳴 (শব্দ করা)-এর বামে পাখি (鳥) ডানে মুখ (口) — পাখির মুখে শব্দ; আর 折 (ভাঁজ)-এর বামে হাত (扌) ডানে কুঠার (斤) — কুঠারে ভাঁজ!"
  },
  {
    id: "bangou_kumiai_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "সংখ্যা ও দল",
    chars: ["番", "組"],
    tipBn: "番 (সংখ্যা)-এর উপরে শিং (釆-অংশ) নিচে শক্তি (田+ス-সদৃশ); আর 組 (দল)-এর বামে সুতা (糸) ডানে এবং (且) — সুতায় বাঁধা দল!"
  },
  {
    id: "kyoku_mawari_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "গান/সুর ও আসন",
    chars: ["曲", "席"],
    tipBn: "曲 (গান/বাঁক)-এর ভেতরে দুই খাড়া দাগ এক বাক্সে; আর সেকশন (席)-এর উপরে ছাদ (广) নিচে খড়কুটো (廿+巾) — বাঁকা মাঠের আসন!"
  },
  {
    id: "noriru_oriru_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "ওঠা ও নামা",
    chars: ["乗", "降"],
    tipBn: "乗 (ওঠা)-এর উপরে গাছ (禾-সদৃশ) নিচে গাড়ি (車); আর 降 (নামা)-এর বামে পাহাড়-আংশ (阝) ডানে পা (夂) ও মিত্র (𡗗-অংশ) — পাহাড় থেকে নামা!"
  },
  {
    id: "suwaru_tai_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "বসা ও অবস্থান",
    chars: ["座", "席"],
    tipBn: "দুটোতেই ছাদ (广)। বসা (座)-এর নিচে দুই মানুষের মাটি (土); আর আসন (席)-এর নিচে খড়কুটো (廿+巾) — ছাদের নিচে বসার জায়গা!"
  },
  {
    id: "jisho_tazuneru_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "ছেড়ে দেওয়া/শব্দ ও অন্যান্য",
    chars: ["辞", "他"],
    tipBn: "辞 (অভিধান)-এর বামে শাস্তি (舌) ডানে শব্দ (辛); আর 他 (অন্য)-এর বামে মানুষ (亻) ডানে শয্যা (也) — মানুষ ছাড়া অন্য!"
  },
  {
    id: "kemuri_en_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "ধোঁয়া ও অন্যান্য",
    chars: ["煙", "他"],
    tipBn: "煙 (ধোঁয়া)-এর বামে আগুন (火) ডানে পশ্চিম (西) ও মাটি (土) — আগুনের ধোঁয়া; আর 他 (অন্য)-এ কোনো আগুন নেই!"
  },
  {
    id: "hikari_tsuki_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "আলো/উজ্জ্বলতা ও সূর্য",
    chars: ["光", "陽"],
    tipBn: "光 (আলো)-এর উপরে ছোট (⺌) নিচে মানুষ-পা (儿); আর 陽 (সূর্য)-এর বামে পাহাড়-আংশ (阝) ডানে দিন (日) — পাহাড়ের ওপারে দিন!"
  },
  {
    id: "tomodachi_hanashi_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "পৌঁছানো/দক্ষ ও ভিতরে ঢোকা",
    chars: ["達", "込"],
    tipBn: "達 (পৌঁছানো)-এর নিচে চলা (⻌) ভেতরে বড় পথ (幸-অংশ); আর 込 (ঢোকা)-এর বামে চলা (⻌) ডানে ঢোকার মুখ (入) — পথে ঢোকা!"
  },
  {
    id: "tsuzuku_saigo_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "চলতে থাকা ও শেষ",
    chars: ["続", "末"],
    tipBn: "続 (চলা)-এর বামে সুতা (糸) ডানে বেচা-রূপ (売-অংশ); আর 末 (শেষ)-এর উপরে লম্বা খাড়া দাগ — গাছের ডগা হলে শেষ!"
  },
  {
    id: "modoru_tasu_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "ফিরে আসা ও পড়ে যাওয়া/উল্টানো",
    chars: ["戻", "倒"],
    tipBn: "戻 (ফেরা)-এর উপরে ছাদ (戸) নিচে বড় (大); আর 倒 (ফেলা)-এর বামে মানুষ (亻) ডানে পৌঁছানো (到) — মানুষ ফেলে গেলেই হারানো!"
  },
  {
    id: "uchi_soto_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "ভিতরে ও অন্যান্য",
    chars: ["内", "他"],
    tipBn: "内 (ভেতরে)-এর উপরে ছাদ (冂) নিচে মানুষ (人); আর 他 (অন্য/বাইরে)-এর বামে মানুষ (亻) — ছাদের নিচেই ভেতর!"
  },
  {
    id: "wakai_oi_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "তরুণ ও বৃদ্ধ",
    chars: ["若", "老"],
    tipBn: "若 (তরুণ)-এর উপরে ঘাস (艹) নিচে ডান-হাত (右-সদৃশ); আর 老 (বৃদ্ধ)-এর উপরে কাঠ (老-শির) নিচে ঝুল-পা (匕) — ঘাস থাকলে সবুজ, ঝুল থাকলে বুড়ো!"
  },
  {
    id: "kinou_kyou_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "গতকাল ও শেষ",
    chars: ["昨", "末"],
    tipBn: "昨 (গতকাল)-এর বামে দিন (日) ডানে ভুল (乍-সদৃশ); আর 末 (শেষ)-এর উপরে লম্বা খাড়া দাগ নিচে গাছ (木) — দিন গেলেই গতকাল!"
  },
  {
    id: "koukai_hanashi_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "অন্যান্য ও পৌঁছানো/দক্ষ",
    chars: ["他", "達"],
    tipBn: "他 (অন্য)-এর বামে মানুষ (亻) ডানে শয্যা (也); আর 達 (পৌঁছানো)-এর নিচে চলা (⻌) — অন্যের পৌঁছানোর পথ!"
  },
  {
    id: "joukyou_genjou_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "পরিস্থিতি ও স্বাভাবিক",
    chars: ["状", "然"],
    tipBn: "状 (অবস্থা)-এর বামে কুঠার-অংশ (丬) ডানে ঘোড়া-দাগ (犬-সদৃশ); আর 然 (স্বাভাবিক)-এর নিচে আগুনের ফোঁটা (灬) — নিচে আগুন থাকলেই স্বাভাবিক অবস্থা!"
  },
  {
    id: "yutaka_binbou_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "সমৃদ্ধ ও দরিদ্র",
    chars: ["富", "貧"],
    tipBn: "富 (সমৃদ্ধ)-এর উপরে ছাদ (宀) নিচে শামুকের প্রলেপ (畐); আর 貧 (দরিদ্র)-এর উপরে ভাগ (分) নিচে শামুক (貝) — শামুক ভাগ হলেই দরিদ্র!"
  },
  {
    id: "taku_hako_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "বাড়ি ও দপ্তর/ব্যুরো",
    chars: ["宅", "局"],
    tipBn: "宅 (বাড়ি)-এর উপরে ছাদ (宀) নিচে হাতে-ছিপ (乇); আর ডাকঘর (局)-এর উপরে শব-ছাদ (尸) নিচে মুখ (口) — ছাদ বদলালেই অর্থ বদল!"
  },
  {
    id: "shinrai_tashikameru_n3",
    level: "N3",
    levels: ["N3"],
    titleBn: "বিশ্বাস ও নিশ্চিত",
    chars: ["信", "確"],
    tipBn: "信 (বিশ্বাস)-এর বামে মানুষ (亻) ডানে বলা (言); আর 確 (নিশ্চিত)-এর বামে পাথর (石) ডানে শিং (角) — পাথরের মতো শক্ত বিশ্বাস!"
  },
  {
    id: "gi_ki_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "অনুকরণ ও প্রতারণা",
    chars: ["擬", "欺"],
    tipBn: "দুটোরই বামে হাত (扌)। 擬 (অনুকরণ)-এর ডানে সঠিক (疑); আর 欺 (প্রতারণা)-এর ডানে একবার (其) — হাতের ছলে সন্দেহ বা ছলনা!"
  },
  {
    id: "shi_ji_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "খাওয়ানো ও চুম্বক",
    chars: ["飼", "磁"],
    tipBn: "飼 (খাওয়ানো)-এর বামে ঘোড়া (馬) ডানে মুখ (司); আর 磁 (চুম্বক)-এর বামে পাথর (石) ডানে সেই মুখ (司) — একই 司, ঘোড়া না পাথর বদলালেই অর্থ বদল!"
  },
  {
    id: "ji_ji_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "দয়া ও সমৃদ্ধি",
    chars: ["慈", "滋"],
    tipBn: "দুটোরই উপরে দুই বার (兹)। 慈 (দয়া)-এর নিচে হৃদয় (心); আর 滋 (সমৃদ্ধ)-এর নিচে পানি (氵) — হৃদয়ে দয়া, পানিতে উর্বরতা!"
  },
  {
    id: "shuu_byou_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "সুন্দর ও বর্ণনা",
    chars: ["秀", "描"],
    tipBn: "秀 (সুন্দর)-এর উপরে ধান (禾) নিচে মা-শিশু (乃); আর 描 (বর্ণনা)-এর বামে হাত (扌) ডানে ঘাস-মা (苗) — হাতে এঁকে বর্ণনা!"
  },
  {
    id: "hai_gai_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "পরিত্যাগ ও ধারণা",
    chars: ["廃", "概"],
    tipBn: "廃 (পরিত্যাগ)-এর উপরে খোলা-সিঁড়ি (発-অংশ) নিচে প্রসারিত (廾); আর 概 (ধারণা)-এর বামে কাঠ (木) ডানে হতাশ (既) — কাঠের উপরের হতাশাই ধারণা!"
  },
  {
    id: "gai_kou_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "অনুতাপ ও বিস্ময়",
    chars: ["慨", "慌"],
    tipBn: "慨 (হতাশা)-এর বামে হৃদয় (忄) ডানে ইতিমধ্যে (既); আর 慌 (আবেগ)-এর বামে হৃদয় (忄) ডানে ভুল (荒) — হৃদয়ে ইতিমধ্যে বা ভুল!"
  },
  {
    id: "gen_kou_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "মায়া ও হতবুদ্ধি",
    chars: ["幻", "慌"],
    tipBn: "幻 (মায়া)-এর বামে সুতার ছোপ (幺) ডানে খোপ (⺊-সদৃশ); আর 慌 (হতবুদ্ধি)-এর বামে হৃদয় (忄) — সুতার মায়া না হৃদয়ের ঘাবড়!"
  },
  {
    id: "san_po_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "ফ্রেম ও দোকান",
    chars: ["桟", "舗"],
    tipBn: "桟 (পালকি)-এর বামে কাঠ (木) ডানে ভাগ (戔); আর 舗 (দোকান)-এর বামে হাত (扌) ডানে ছাদ-ফু (甫+甫-অংশ) — কাঠের সাঁটো না হাতের দোকান!"
  },
  {
    id: "oka_gou_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "টিলা ও শক্ত",
    chars: ["岡", "剛"],
    tipBn: "岡 (টিলা)-এর ভেতরে জাল-মুখ (⺆+山); আর 剛 (শক্ত)-এর বামে সেই টিলা ডানে কুঠার (刂) — টিলায় কুঠার পড়লেই শক্ত!"
  },
  {
    id: "kou_mou_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "দড়ি ও জাল",
    chars: ["綱", "網"],
    tipBn: "দুটোরই বামে সুতা (糸)。 綱 (দড়ি)-এর ডানে পাহাড় (罡-অংশ); আর 網 (জাল)-এর উপরে জাল (罒) নিচে বিধ্বংস (亡+丩-অংশ) — সুতা লম্বা হলে দড়ি, জালে বাঁধলে মাছ ধরা!"
  },
  {
    id: "yoku_kyou_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "ডানা ও প্রতিধ্বনি",
    chars: ["翼", "響"],
    tipBn: "翼 (ডানা)-এর উপরে ছোট-শিং (羽+田-অংশ) নিচে দুই মানুষ (共-অংশ); আর 響 (প্রতিধ্বনি)-এর বামে গ্রামের আওয়াজ (郷) ডানে ধ্বনি (音) — গ্রামের শব্দই প্রতিধ্বনি!"
  },
  {
    id: "baku_shuku_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "বাঁধা ও সংকুচিত",
    chars: ["縛", "縮"],
    tipBn: "দুটোরই বামে সুতা (糸)。 縛 (বাঁধা)-এর ডানে দল (尃-অংশ); আর 縮 (সংকুচিত)-এর ডানে ছাদ-হয় (宿-অংশ) — সুতায় বাঁধলে আটকে যায়!"
  },
  {
    id: "sei_da_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "জেগে ওঠা ও লালা",
    chars: ["醒", "唾"],
    tipBn: "醒 (জেগে ওঠা)-এর বামে অ্যালকোহল (酉) ডানে তারকা (星); আর 唾 (লালা)-এর বামে মুখ (口) ডানে লম্বা (垂) — মদ থেকে জাগা, মুখে লালা!"
  },
  {
    id: "nin_shin_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "গর্ভ ও গর্ভধারণ",
    chars: ["妊", "娠"],
    tipBn: "দুটোরই বামে মেয়ে (女)। 妊 (গর্ভ)-এর ডানে মানুষ (壬-অংশ); আর 娠 (গর্ভধারণ)-এর ডানে প্রাচীন (辰) — মেয়ের সাথে প্রাচীন দাগই গর্ভ!"
  },
  {
    id: "ken_ken_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "মুষ্টি ও তলোয়ার",
    chars: ["拳", "剣"],
    tipBn: "拳 (মুষ্টি)-এর উপরে জোড়া-হাত (龹-অংশ) নিচে হাত (手); আর 剣 (তলোয়ার)-এর বামে ছাঁকা (僉-অংশ) ডানে কুঠার (刂) — হাতের মুঠো না ধারালো ব্লেড!"
  },
  {
    id: "ki_ken_n1",
    level: "N1",
    levels: ["N1"],
    titleBn: "দুর্লভ ও অপছন্দ",
    chars: ["貴", "嫌"],
    tipBn: "貴 (দুর্লভ)-এর উপরে মাঝ-হাত (中+一) নিচে শামুক (貝); আর 嫌 (অপছন্দ)-এর বামে মেয়ে (女) ডানে হতাশ (兼) — একই 兼, শামুকে মূল্য, মেয়েতে অপছন্দ!"
  },
  {
    id: "nomu_meshi_kan",
    level: "N4",
    levels: ["N4"],
    titleBn: "পান করা, ভাত/খাবার ও ভবন",
    chars: ["飲", "飯", "館"],
    tipBn: "সবগুলোর বামে খাবার (食): ডানে হাঁ করে হাই তোলা (欠) থাকলে 飲 (পান করা); ডানে উল্টানো হাত (反) থাকলে 飯 (ভাত/খাবার); আর ডানে সরকারি ঘর (官) থাকলে 館 (ভবন/হল)!"
  },
  {
    id: "toki_matsu_motsu_toku",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "সময়, অপেক্ষা, ধরা ও বিশেষ (মন্দির 寺 পরিবার)",
    chars: ["時", "待", "持", "特"],
    tipBn: "ডানে মন্দির (寺) একই: বামে সূর্য (日) হলে 時 (সময়); বামে রাস্তা/পা (彳) হলে 待 (অপেক্ষা করা); বামে হাত (扌) হলে 持 (হাতে ধরা); আর বামে গরু (牜) হলে 特 (বিশেষ)!"
  },
  {
    id: "michi_tooru_susumu",
    level: "N4",
    levels: ["N4", "N3"],
    titleBn: "রাস্তা, যাতায়াত, এগিয়ে যাওয়া, পাঠানো ও বহন",
    chars: ["道", "通", "進", "送", "運"],
    tipBn: "সবগুলোতে চলার চিহ্ন (辶) আছে: ভেতরে মাথা (首) হলে 道 (রাস্তা); ভেতরে পেরেক/পাইপ (甬) হলে 通 (যাতায়াত); ভেতরে পাখি (隹) হলে 進 (এগিয়ে যাওয়া); আর ভেতরে গাড়ি (軍) হলে 運 (বহন/ভাগ্য)!"
  },
  {
    id: "haha_mai_umi",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "মা, প্রতিদিন ও সমুদ্র",
    chars: ["母", "毎", "海"],
    tipBn: "母 (মা — হাহা)-তে ২টি ফোঁটা আছে; উপরে টুপি (𠂉) পরালে 毎 (প্রতি — মাই); আর তার বামে পানি (氵) যোগ করলে 海 (সমুদ্র — উমি)!"
  },
  {
    id: "tori_shima",
    level: "N4",
    levels: ["N4", "N2"],
    titleBn: "পাখি বনাম দ্বীপ",
    chars: ["鳥", "島"],
    tipBn: "鳥 (পাখি — তোরি)-এর নিচে ৪টি ছোট ফোঁটা (পাখির পা ও লেজ) আছে; আর 島 (দ্বীপ — শিমা)-এর নিচে পাহাড় (山 — সমুদ্রের বুকে উঁচু পাহাড়) আছে!"
  },
  {
    id: "ugoku_hataraku_omoi",
    level: "N4",
    levels: ["N4", "N3"],
    titleBn: "ভারী, নড়াচড়া ও কাজ করা",
    chars: ["重", "動", "働"],
    tipBn: "重 মানে ভারী; ভারী (重) জিনিসে শক্তি (力) লাগালে 動 (নড়াচড়া করা); আর মানুষ (亻) যখন নড়াচড়া (動) করে শক্তি খাটায় তখন 働 (কাজ/চাকরি করা)!"
  },
  {
    id: "kariru_kasu",
    level: "N4",
    levels: ["N4"],
    titleBn: "ধার নেওয়া বনাম ধার দেওয়া",
    chars: ["借", "貸"],
    tipBn: "借 (কারিরু — ধার নেওয়া)-এর বামে মানুষ (亻); আর 貸 (কাসু — ধার দেওয়া)-এর নিচে কড়ি/টাকা (貝) আছে!"
  },
  {
    id: "hajimeru_owaru",
    level: "N4",
    levels: ["N4"],
    titleBn: "শুরু বনাম শেষ",
    chars: ["始", "終"],
    tipBn: "始 (শুরু — হাজিমেরু)-এর বামে নারী (女) ও ডানে গর্ভ (台); আর 終 (শেষ — ওয়ারু)-এর বামে সুতো (糸) ও ডানে শীতকাল (冬 — বছরের শেষ ঋতু)!"
  },
  {
    id: "oshieru_kangaeru",
    level: "N4",
    levels: ["N4"],
    titleBn: "শেখানো বনাম চিন্তা করা",
    chars: ["教", "考"],
    tipBn: "考 (চিন্তা করা — কাঙ্গায়েরু)-এ শুধু বৃদ্ধ (耂) ও নিচে বাঁকানো অংশ; আর 教 (শেখানো — ওশিয়েরু)-এ বামে সন্তান (孝) ও ডানে শিক্ষকের হাতের ছড়ি (攵) আছে!"
  },
  {
    id: "shiru_mijikai",
    level: "N4",
    levels: ["N4", "N2"],
    titleBn: "জানা বনাম খাটো/ছোট",
    chars: ["知", "短"],
    tipBn: "দুটিতেই তীর (矢) আছে: ডানে মুখ (口) থাকলে 知 (জানা — মুখ দিয়ে জ্ঞান বলা); আর ডানে মটরশুঁটি (豆) থাকলে 短 (খাটো/সংক্ষিপ্ত)!"
  },
  {
    id: "kau_uru_yomu",
    level: "N5",
    levels: ["N5", "N4"],
    titleBn: "কেনা, বিক্রি করা ও পড়া",
    chars: ["買", "売", "読"],
    tipBn: "買 (কেনা — কাউ)-এর উপরে জাল (罒) ও নিচে টাকা (貝); 売 (বিক্রি করা — উরু)-এর উপরে士 ও নিচে পা (儿); আর তার বামে কথা (言) লাগালে 読 (পড়া)!"
  },
  {
    id: "sei_totonoeru",
    level: "N4",
    levels: ["N4", "N3", "N1"],
    titleBn: "রাজনীতি, ব্যবস্থাপনা ও সঠিক",
    chars: ["政", "整", "正"],
    tipBn: "正 মানে সঠিক; ডানে শাসন (攵) লাগালে 政 (রাজনীতি/প্রশাসন); আর উপরে আঁটি (束) ও নিচে সঠিক (正) দিলে 整 (গুছিয়ে সাজানো)!"
  },
  {
    id: "kei_karui",
    level: "N3",
    levels: ["N3", "N2"],
    titleBn: "অর্থনীতি/অতিক্রম বনাম হালকা",
    chars: ["経", "軽"],
    tipBn: "ডান পাশ (圣) একই: বামে সুতো (糸) থাকলে 経 (অর্থনীতি/সময় পার হওয়া); আর বামে গাড়ি (車) থাকলে 軽 (হালকা — হালকা গাড়ি)!"
  },
  {
    id: "jou_sei_hareru_shizuka",
    level: "N4",
    levels: ["N4", "N3", "N2"],
    titleBn: "নীল (青) পরিবারের ৫ রত্ন: নীল, রৌদ্রোজ্জ্বল, পরিষ্কার, শান্ত ও অনুভূতি",
    chars: ["青", "晴", "清", "静", "情"],
    tipBn: "সবগুলোতে নীল (青): বামে সূর্য (日) হলে 晴 (রৌদ্রোজ্জ্বল আকাশ); বামে পানি (氵) হলে 清 (পরিষ্কার পানি); ডানে বিবাদ থামা (争) হলে 静 (শান্ত); আর বামে হৃদয় (忄) হলে 情 (অনুভূতি/ভালোবাসা)!"
  },
  {
    id: "kan_heru",
    level: "N3",
    levels: ["N3", "N2"],
    titleBn: "অনুভূতি বনাম কমে যাওয়া",
    chars: ["感", "減"],
    tipBn: "感 (অনুভূতি — কান)-এর নিচে হৃদয় (心) আছে; আর 減 (কমে যাওয়া — হেরু)-এর বামে পানি (氵 — পানি শুকিয়ে কমে যাওয়া) আছে!"
  },
  {
    id: "zou_katachi",
    level: "N2",
    levels: ["N2"],
    titleBn: "হাতি/ঘটনা বনাম মূর্তি/প্রতিকৃতি",
    chars: ["象", "像"],
    tipBn: "象 হলো হাতি বা প্রাকৃতিক ঘটনা (現象); আর তার বামে মানুষ (亻) যোগ করলেই 像 (মানুষের তৈরি মূর্তি বা ছবি)!"
  },
];

let confusableLevel = "all";
let confusableQuery = "";

function getConfusableGroupForChar(char) {
  return CONFUSABLE_GROUPS.find((g) => g.chars.includes(char)) || null;
}

function groupLevelLabel(g) {
  const lvls = Array.isArray(g.levels) && g.levels.length ? g.levels : [g.level];
  if (lvls.length <= 1) return g.level;
  const rank = { N5: 1, N4: 2, N3: 3, N2: 4, N1: 5 };
  const sorted = [...lvls].sort((a, b) => (rank[a] || 9) - (rank[b] || 9));
  return `${sorted[0]}–${sorted[sorted.length - 1]}`;
}

function getLookAlikeCharsForKanji(k) {
  if (!k) return [];
  const group = getConfusableGroupForChar(k.char);
  /* বর্তমান কাঞ্জি ইতিমধ্যে «বর্তমান» কার্ডে দেখানো হয় — তুলনা তালিকায় আবার দেখানো যাবে না */
  const rawList = [];
  if (group) {
    for (const c of group.chars) {
      if (c !== k.char && byChar[c] && !rawList.includes(c)) rawList.push(c);
    }
  }
  if (typeof CONFUSABLE_KANJI !== "undefined" && CONFUSABLE_KANJI[k.char]) {
    for (const c of CONFUSABLE_KANJI[k.char]) {
      if (c !== k.char && byChar[c] && !rawList.includes(c)) rawList.push(c);
    }
  }
  return rawList.slice(0, 5);
}

function renderConfusable() {
  const q = confusableQuery.trim().toLowerCase();
  const filtered = CONFUSABLE_GROUPS.filter((g) => {
    const inLevel = Array.isArray(g.levels) ? g.levels.includes(confusableLevel) : g.level === confusableLevel;
    if (confusableLevel !== "all" && !inLevel) return false;
    if (!q) return true;
    const kanjiBlobs = g.chars.map((c) => {
      const k = byChar[c];
      return k ? `${c} ${primaryMeaning(k)} ${secondaryMeaning(k)} ${(k.on || []).join(" ")} ${(k.kun || []).join(" ")}` : c;
    }).join(" ").toLowerCase();
    return (
      g.titleBn.toLowerCase().includes(q) ||
      g.tipBn.toLowerCase().includes(q) ||
      kanjiBlobs.includes(q)
    );
  });

  const allLookAlikeChars = [...new Set(CONFUSABLE_GROUPS.flatMap((g) => g.chars))].filter((c) => byChar[c]);

  return `
    <button class="back-link" data-action="open-browse">${icon("arrowLeft", 15)} Kanji library</button>

    <div class="view-head">
      <span class="eyebrow">Look-Alike Kanji Studio · যমজ কাঞ্জির তুলনা</span>
      <h2>Confusing Kanji (類似漢字)</h2>
      <p>JLPT পরীক্ষায় সবচেয়ে বেশি ভুল হওয়া দেখতে একই রকম কাঞ্জিগুলোর পাশাপাশি তুলনা, চেনার গোপন কৌশল এবং বিশেষ কুইজ।</p>
    </div>

    <div class="confusable-hero-banner">
      <div class="chb-copy">
        <strong>🔍 ${CONFUSABLE_GROUPS.length}টি যমজ কাঞ্জি গ্রুপ (${allLookAlikeChars.length}টি কাঞ্জি)</strong>
        <span>যে কাঞ্জিগুলোতে পরীক্ষায় বারবার ভুল হয়, সেগুলো পাশাপাশি দেখে পার্থক্য ঝালাই করে নিন।</span>
      </div>
      <button type="button" class="btn primary small" data-action="confusable-quiz" data-chars="${allLookAlikeChars.join(",")}">
        ⚡ সব যমজ কাঞ্জির কুইজ খেলুন
      </button>
    </div>

    <div class="search-field" style="margin-bottom:var(--space-3)">
      ${icon("search", 20)}
      <input id="confusable-search" type="search" value="${escapeHtml(confusableQuery)}" placeholder="যমজ কাঞ্জি, বাংলা অর্থ বা উচ্চারণ দিয়ে খুঁজুন…" autocomplete="off" spellcheck="false" aria-label="Search look-alike kanji" />
      <button class="search-clear ${confusableQuery ? "" : "hidden"}" data-action="clear-confusable-search" aria-label="Clear search">${icon("x", 16)}</button>
    </div>

    <div class="chips soft-chips" role="group" aria-label="Filter look-alike groups by level" style="margin-bottom:var(--space-4)">
      <button class="chip ${confusableLevel === "all" ? "active" : ""}" data-action="confusable-level" data-level="all">সব লেভেল (${CONFUSABLE_GROUPS.length})</button>
      ${["N5", "N4", "N3", "N2", "N1"].map((lvl) => {
        const cnt = CONFUSABLE_GROUPS.filter((g) => Array.isArray(g.levels) ? g.levels.includes(lvl) : g.level === lvl).length;
        if (cnt === 0) return "";
        return `<button class="chip ${confusableLevel === lvl ? "active" : ""}" data-action="confusable-level" data-level="${lvl}">${lvl} (${cnt})</button>`;
      }).join("")}
    </div>

    <div class="confusable-group-list">
      ${filtered.length ? filtered.map((g, idx) => {
        const validChars = g.chars.filter((c) => byChar[c]);
        return `
          <article class="confusable-group-card">
            <div class="cgc-head">
              <div class="cgc-title-wrap">
                <span class="level-badge ${g.level}">JLPT ${escapeHtml(groupLevelLabel(g))}</span>
                <h3>#${idx + 1} · ${escapeHtml(g.titleBn)}</h3>
              </div>
              <button type="button" class="stage-pill-btn primary" data-action="confusable-quiz" data-chars="${validChars.join(",")}" title="শুধু এই গ্রুপের কাঞ্জিগুলো দিয়ে কুইজ খেলুন">
                ⚡ কুইজ খেলুন
              </button>
            </div>

            <div class="cgc-compare-grid">
              ${validChars.map((ch) => {
                const k = byChar[ch];
                if (!k) return "";
                const onStr = (k.on && k.on[0]) || "—";
                const kunArr = (typeof getEffectiveKunList === "function") ? getEffectiveKunList(k) : (k.kun || []);
                const kunStr = kunArr[0] || "—";
                const tts = cleanReadingForTts(kunArr[0] || (k.on && k.on[0]) || k.char);
                return `
                  <div class="cgc-kanji-item">
                    <div class="cgc-item-top">
                      <span class="level-dot ${k.level}" title="JLPT ${k.level}"></span>
                      <span class="cgc-strokes">${k.strokes} দাগ</span>
                      <button type="button" class="speak-btn" data-action="speak" data-text="${escapeHtml(tts)}" title="উচ্চারণ শুনুন" aria-label="Speak ${k.char}">${icon("volume", 13)}</button>
                    </div>
                    <button type="button" class="cgc-char-btn" data-action="open-kanji" data-char="${k.char}">
                      <span class="cgc-char" lang="ja">${k.char}</span>
                      <strong class="cgc-meaning">${escapeHtml(primaryMeaning(k))}</strong>
                      ${secondaryMeaning(k) ? `<span class="cgc-en">${escapeHtml(secondaryMeaning(k))}</span>` : ""}
                    </button>
                    <div class="cgc-readings" lang="ja">
                      <span><small>音:</small> ${escapeHtml(onStr)}</span>
                      <span><small>訓:</small> ${escapeHtml(kunStr)}</span>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>

            <div class="cgc-tip-box">
              <span class="cgc-tip-icon">💡</span>
              <p><strong>মনে রাখার কৌশল:</strong> ${escapeHtml(g.tipBn)}</p>
            </div>
          </article>
        `;
      }).join("") : `
        <div class="empty">
          <strong>কোনো যমজ কাঞ্জি পাওয়া যায়নি</strong>
          <p>অন্য কোনো শব্দ বা লেভেল দিয়ে খুঁজে দেখুন।</p>
        </div>
      `}
    </div>
  `;
}

/* ---------- Hiragana & Katakana Studio (হিরাগানা ও কাতাকানা চার্ট ও লেখার বোর্ড) ---------- */

const KANA_DATA = [
  // Basic 46 Gojūon
  { hira: "あ", kata: "ア", romaji: "a", bn: "আ", group: "basic" },
  { hira: "い", kata: "イ", romaji: "i", bn: "ই", group: "basic" },
  { hira: "う", kata: "ウ", romaji: "u", bn: "উ", group: "basic" },
  { hira: "え", kata: "エ", romaji: "e", bn: "এ", group: "basic" },
  { hira: "お", kata: "オ", romaji: "o", bn: "ও", group: "basic" },

  { hira: "か", kata: "カ", romaji: "ka", bn: "কা", group: "basic" },
  { hira: "き", kata: "キ", romaji: "ki", bn: "কি", group: "basic" },
  { hira: "く", kata: "ク", romaji: "ku", bn: "কু", group: "basic" },
  { hira: "け", kata: "ケ", romaji: "ke", bn: "কে", group: "basic" },
  { hira: "こ", kata: "コ", romaji: "ko", bn: "কো", group: "basic" },

  { hira: "さ", kata: "サ", romaji: "sa", bn: "সা", group: "basic" },
  { hira: "し", kata: "シ", romaji: "shi", bn: "শি", group: "basic" },
  { hira: "す", kata: "ス", romaji: "su", bn: "সু", group: "basic" },
  { hira: "せ", kata: "セ", romaji: "se", bn: "সে", group: "basic" },
  { hira: "そ", kata: "ソ", romaji: "so", bn: "সো", group: "basic" },

  { hira: "た", kata: "タ", romaji: "ta", bn: "তা", group: "basic" },
  { hira: "ち", kata: "チ", romaji: "chi", bn: "চি", group: "basic" },
  { hira: "つ", kata: "ツ", romaji: "tsu", bn: "ত্সু", group: "basic" },
  { hira: "て", kata: "テ", romaji: "te", bn: "তে", group: "basic" },
  { hira: "と", kata: "ト", romaji: "to", bn: "তো", group: "basic" },

  { hira: "な", kata: "ナ", romaji: "na", bn: "না", group: "basic" },
  { hira: "に", kata: "ニ", romaji: "ni", bn: "নি", group: "basic" },
  { hira: "ぬ", kata: "ヌ", romaji: "nu", bn: "নু", group: "basic" },
  { hira: "ね", kata: "ネ", romaji: "ne", bn: "নে", group: "basic" },
  { hira: "の", kata: "ノ", romaji: "no", bn: "নো", group: "basic" },

  { hira: "は", kata: "ハ", romaji: "ha", bn: "হা", group: "basic" },
  { hira: "ひ", kata: "ヒ", romaji: "hi", bn: "হি", group: "basic" },
  { hira: "ふ", kata: "フ", romaji: "fu", bn: "ফু", group: "basic" },
  { hira: "へ", kata: "ヘ", romaji: "he", bn: "হে", group: "basic" },
  { hira: "ほ", kata: "ホ", romaji: "ho", bn: "হো", group: "basic" },

  { hira: "ま", kata: "マ", romaji: "ma", bn: "মা", group: "basic" },
  { hira: "み", kata: "ミ", romaji: "mi", bn: "মি", group: "basic" },
  { hira: "む", kata: "ム", romaji: "mu", bn: "মু", group: "basic" },
  { hira: "め", kata: "メ", romaji: "me", bn: "মে", group: "basic" },
  { hira: "も", kata: "モ", romaji: "mo", bn: "মো", group: "basic" },

  { hira: "や", kata: "ヤ", romaji: "ya", bn: "ইয়া", group: "basic" },
  { hira: "ゆ", kata: "ユ", romaji: "yu", bn: "ইউ", group: "basic" },
  { hira: "よ", kata: "ヨ", romaji: "yo", bn: "ইয়ো", group: "basic" },

  { hira: "ら", kata: "ラ", romaji: "ra", bn: "রা", group: "basic" },
  { hira: "り", kata: "リ", romaji: "ri", bn: "রি", group: "basic" },
  { hira: "る", kata: "ル", romaji: "ru", bn: "রু", group: "basic" },
  { hira: "れ", kata: "レ", romaji: "re", bn: "রে", group: "basic" },
  { hira: "ろ", kata: "ロ", romaji: "ro", bn: "রো", group: "basic" },

  { hira: "わ", kata: "ワ", romaji: "wa", bn: "ওয়া", group: "basic" },
  { hira: "を", kata: "ヲ", romaji: "wo", bn: "ও (wo)", group: "basic" },
  { hira: "ん", kata: "ン", romaji: "n", bn: "ন / এন", group: "basic" },

  // Dakuten & Handakuten (25)
  { hira: "が", kata: "ガ", romaji: "ga", bn: "গা", group: "dakuten" },
  { hira: "ぎ", kata: "ギ", romaji: "gi", bn: "গি", group: "dakuten" },
  { hira: "ぐ", kata: "グ", romaji: "gu", bn: "গু", group: "dakuten" },
  { hira: "げ", kata: "ゲ", romaji: "ge", bn: "গে", group: "dakuten" },
  { hira: "ご", kata: "ゴ", romaji: "go", bn: "গো", group: "dakuten" },

  { hira: "ざ", kata: "ザ", romaji: "za", bn: "জা", group: "dakuten" },
  { hira: "じ", kata: "ジ", romaji: "ji", bn: "জি", group: "dakuten" },
  { hira: "ず", kata: "ズ", romaji: "zu", bn: "জু", group: "dakuten" },
  { hira: "ぜ", kata: "ゼ", romaji: "ze", bn: "জে", group: "dakuten" },
  { hira: "ぞ", kata: "ゾ", romaji: "zo", bn: "জো", group: "dakuten" },

  { hira: "だ", kata: "ダ", romaji: "da", bn: "দা", group: "dakuten" },
  { hira: "ぢ", kata: "ヂ", romaji: "ji (di)", bn: "জি (দি)", group: "dakuten" },
  { hira: "づ", kata: "ヅ", romaji: "zu (du)", bn: "জু (দু)", group: "dakuten" },
  { hira: "で", kata: "デ", romaji: "de", bn: "দে", group: "dakuten" },
  { hira: "ど", kata: "ド", romaji: "do", bn: "দো", group: "dakuten" },

  { hira: "ば", kata: "バ", romaji: "ba", bn: "বা", group: "dakuten" },
  { hira: "び", kata: "ビ", romaji: "bi", bn: "বি", group: "dakuten" },
  { hira: "ぶ", kata: "ブ", romaji: "bu", bn: "বু", group: "dakuten" },
  { hira: "べ", kata: "ベ", romaji: "be", bn: "বে", group: "dakuten" },
  { hira: "ぼ", kata: "ボ", romaji: "bo", bn: "বো", group: "dakuten" },

  { hira: "ぱ", kata: "パ", romaji: "pa", bn: "পা", group: "dakuten" },
  { hira: "ぴ", kata: "ピ", romaji: "pi", bn: "পি", group: "dakuten" },
  { hira: "ぷ", kata: "プ", romaji: "pu", bn: "পু", group: "dakuten" },
  { hira: "ぺ", kata: "ペ", romaji: "pe", bn: "পে", group: "dakuten" },
  { hira: "ぽ", kata: "ポ", romaji: "po", bn: "পো", group: "dakuten" },

  // Yōon (33 combinations)
  { hira: "きゃ", kata: "キャ", romaji: "kya", bn: "কিয়া", group: "yoon" },
  { hira: "きゅ", kata: "キュ", romaji: "kyu", bn: "কিউ", group: "yoon" },
  { hira: "きょ", kata: "キョ", romaji: "kyo", bn: "কিয়ো", group: "yoon" },
  { hira: "しゃ", kata: "シャ", romaji: "sha", bn: "শা", group: "yoon" },
  { hira: "しゅ", kata: "シュ", romaji: "shu", bn: "শু", group: "yoon" },
  { hira: "しょ", kata: "ショ", romaji: "sho", bn: "শো", group: "yoon" },
  { hira: "ちゃ", kata: "チャ", romaji: "cha", bn: "চা", group: "yoon" },
  { hira: "ちゅ", kata: "チュ", romaji: "chu", bn: "চু", group: "yoon" },
  { hira: "ちょ", kata: "チョ", romaji: "cho", bn: "চো", group: "yoon" },
  { hira: "にゃ", kata: "ニャ", romaji: "nya", bn: "নিয়া", group: "yoon" },
  { hira: "にゅ", kata: "ニュ", romaji: "nyu", bn: "নিউ", group: "yoon" },
  { hira: "にょ", kata: "ニョ", romaji: "nyo", bn: "নিয়ো", group: "yoon" },
  { hira: "ひゃ", kata: "ヒャ", romaji: "hya", bn: "হিয়া", group: "yoon" },
  { hira: "ひゅ", kata: "ヒュ", romaji: "hyu", bn: "হিউ", group: "yoon" },
  { hira: "ひょ", kata: "ヒョ", romaji: "hyo", bn: "হিয়ো", group: "yoon" },
  { hira: "みゃ", kata: "ミャ", romaji: "mya", bn: "মিয়া", group: "yoon" },
  { hira: "みゅ", kata: "ミュ", romaji: "myu", bn: "মিউ", group: "yoon" },
  { hira: "みょ", kata: "ミョ", romaji: "myo", bn: "মিয়ো", group: "yoon" },
  { hira: "りゃ", kata: "リャ", romaji: "rya", bn: "রিয়া", group: "yoon" },
  { hira: "りゅ", kata: "リュ", romaji: "ryu", bn: "রিউ", group: "yoon" },
  { hira: "りょ", kata: "リョ", romaji: "ryo", bn: "রিয়ো", group: "yoon" },
  { hira: "ぎゃ", kata: "ギャ", romaji: "gya", bn: "গিয়া", group: "yoon" },
  { hira: "ぎゅ", kata: "ギュ", romaji: "gyu", bn: "গিউ", group: "yoon" },
  { hira: "ぎょ", kata: "ギョ", romaji: "gyo", bn: "গিয়ো", group: "yoon" },
  { hira: "じゃ", kata: "ジャ", romaji: "ja", bn: "জা", group: "yoon" },
  { hira: "じゅ", kata: "ジュ", romaji: "ju", bn: "জু", group: "yoon" },
  { hira: "じょ", kata: "ジョ", romaji: "jo", bn: "জো", group: "yoon" },
  { hira: "びゃ", kata: "ビャ", romaji: "bya", bn: "বিয়া", group: "yoon" },
  { hira: "びゅ", kata: "ビュ", romaji: "byu", bn: "বিউ", group: "yoon" },
  { hira: "びょ", kata: "ビョ", romaji: "byo", bn: "বিয়ো", group: "yoon" },
  { hira: "ぴゃ", kata: "ピャ", romaji: "pya", bn: "পিয়া", group: "yoon" },
  { hira: "ぴゅ", kata: "ピュ", romaji: "pyu", bn: "পিউ", group: "yoon" },
  { hira: "ぴょ", kata: "ピョ", romaji: "pyo", bn: "পিয়ো", group: "yoon" },
];

let kanaScript = "both"; // "hira" | "kata" | "both"
let kanaGroup = "all";   // "all" | "basic" | "dakuten" | "yoon"
let kanaSelectedIdx = 0;

function renderKana() {
  const activeItem = KANA_DATA[kanaSelectedIdx] || KANA_DATA[0];
  const filtered = KANA_DATA.map((item, idx) => ({ ...item, idx })).filter((item) => {
    if (kanaGroup !== "all" && item.group !== kanaGroup) return false;
    return true;
  });

  const displayChar = kanaScript === "kata" ? activeItem.kata : activeItem.hira;

  return `
    <button class="back-link" data-action="open-browse">${icon("arrowLeft", 15)} Kanji library</button>

    <div class="view-head">
      <span class="eyebrow">Hiragana &amp; Katakana Studio · বর্ণমালা স্টুডিও</span>
      <h2>Kana Chart &amp; Writing (ひらがな・カタカナ)</h2>
      <p>জাপানি ভাষার মূল ৪৬টি বর্ণ, ২৫টি দাকুতেন এবং ৩৩টি যুক্তবর্ণের বাংলা উচ্চারণ, ভয়েস ও বড় বোর্ডে হাতের লেখা অনুশীলন।</p>
    </div>

    <!-- Interactive Kana Practice & Voice Studio -->
    <section class="kana-studio-card" id="kana-practice-stage">
      <div class="ksc-info-col">
        <div class="ksc-badges">
          <span class="level-badge N5">Kana #${kanaSelectedIdx + 1}/${KANA_DATA.length}</span>
          <span class="chip-pill">${activeItem.group === "basic" ? "মূল বর্ণ (Gojūon)" : activeItem.group === "dakuten" ? "দাকুতেন (Dakuten)" : "যুক্তবর্ণ (Yōon)"}</span>
        </div>

        <div class="ksc-glyph-pair">
          <div class="ksc-glyph-box ${kanaScript !== "kata" ? "active" : ""}">
            <small>হিরাগানা (Hiragana)</small>
            <strong lang="ja">${activeItem.hira}</strong>
          </div>
          <div class="ksc-glyph-box ${kanaScript === "kata" ? "active" : ""}">
            <small>কাতাকানা (Katakana)</small>
            <strong lang="ja">${activeItem.kata}</strong>
          </div>
        </div>

        <div class="ksc-pronounce-box">
          <div>
            <span class="ksc-bn">${escapeHtml(activeItem.bn)}</span>
            <span class="ksc-romaji">${escapeHtml(activeItem.romaji)}</span>
          </div>
          <button type="button" class="btn primary small" data-action="speak" data-text="${escapeHtml(activeItem.hira)}">
            ${icon("volume", 16)} উচ্চারণ শুনুন
          </button>
        </div>

        <div class="ksc-nav-btns">
          <button type="button" class="btn tonal small" data-action="kana-prev">◀ আগের বর্ণ</button>
          <button type="button" class="btn tonal small" data-action="kana-next">পরের বর্ণ ▶</button>
          <button type="button" class="btn secondary small" data-action="start-kana-quiz">🎯 কানা কুইজ খেলুন</button>
        </div>
      </div>

      <div class="ksc-board-col">
        <div class="ksc-board-head">
          <span>✍️ বড় বোর্ডে <strong>「${displayChar}」(${activeItem.bn})</strong> লিখে অনুশীলন করুন:</span>
        </div>
        <div class="kanji-stage kana-draw-stage" id="kana-draw-stage">
          <svg class="stage-grid-bg" viewBox="0 0 109 109" aria-hidden="true">
            <line x1="0" y1="0" x2="109" y2="109" stroke="rgba(var(--white-rgb), 0.04)" stroke-dasharray="2,4" />
            <line x1="109" y1="0" x2="0" y2="109" stroke="rgba(var(--white-rgb), 0.04)" stroke-dasharray="2,4" />
            <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="rgba(var(--white-rgb), 0.11)" stroke-dasharray="3,3" />
            <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="rgba(var(--white-rgb), 0.11)" stroke-dasharray="3,3" />
            <rect x="0.5" y="0.5" width="108" height="108" fill="none" stroke="rgba(var(--white-rgb), 0.1)" rx="8" />
          </svg>
          <div class="stage-static-char guide-watermark" id="kana-guide-watermark" lang="ja">${displayChar}</div>
          <canvas class="practice-canvas" id="kana-practice-canvas" style="display:block"></canvas>
        </div>
        <div class="stage-action-bar">
          <button type="button" class="stage-pill-btn" data-action="kana-canvas-undo">↩ আগের দাগ</button>
          <button type="button" class="stage-pill-btn danger" data-action="kana-canvas-clear">${icon("trash", 13)} সব মুছুন</button>
          <button type="button" class="stage-pill-btn active" data-action="kana-canvas-guide" id="kana-guide-btn">${icon("eye", 13)} গাইড</button>
          <button type="button" class="stage-pill-btn" data-action="kana-script-toggle">
            ${kanaScript === "kata" ? "হিরাগানা লিখুন (あ)" : "কাতাকানা লিখুন (ア)"}
          </button>
        </div>
      </div>
    </section>

    <!-- Script & Group Filters -->
    <div class="kana-filter-bar">
      <div class="chips" role="tablist" aria-label="Kana script selector">
        <button class="chip ${kanaScript === "both" ? "active" : ""}" data-action="kana-script" data-script="both">দুটিই (あ · ア)</button>
        <button class="chip ${kanaScript === "hira" ? "active" : ""}" data-action="kana-script" data-script="hira">হিরাগানা (ひらがな)</button>
        <button class="chip ${kanaScript === "kata" ? "active" : ""}" data-action="kana-script" data-script="kata">কাতাকানা (カタカナ)</button>
      </div>

      <div class="chips soft-chips" role="group" aria-label="Kana category filter">
        <button class="chip ${kanaGroup === "all" ? "active" : ""}" data-action="kana-group" data-group="all">সব বর্ণ (${KANA_DATA.length})</button>
        <button class="chip ${kanaGroup === "basic" ? "active" : ""}" data-action="kana-group" data-group="basic">মূল ৪৬টি (Gojūon)</button>
        <button class="chip ${kanaGroup === "dakuten" ? "active" : ""}" data-action="kana-group" data-group="dakuten">দাকুতেন ২৫টি (が・ぱ)</button>
        <button class="chip ${kanaGroup === "yoon" ? "active" : ""}" data-action="kana-group" data-group="yoon">যুক্তবর্ণ ৩৩টি (きゃ・しゃ)</button>
      </div>
    </div>

    <div class="results-meta">
      <span>${filtered.length}টি বর্ণ দেখানো হচ্ছে</span>
      <span>যেকোনো বর্ণে ট্যাপ করলে উচ্চারণ শোনাবে ও লেখার বোর্ডে আসবে 🔊✍️</span>
    </div>

    <div class="kana-grid">
      ${filtered.map((item) => {
        const isSel = item.idx === kanaSelectedIdx;
        return `
          <button type="button" class="kana-card ${isSel ? "selected" : ""}" data-action="select-kana" data-idx="${item.idx}">
            <span class="kana-card-chars" lang="ja">
              ${kanaScript === "hira"
                ? `<span class="kc-main">${item.hira}</span>`
                : kanaScript === "kata"
                  ? `<span class="kc-main">${item.kata}</span>`
                  : `<span class="kc-main">${item.hira}</span><span class="kc-sub">${item.kata}</span>`
              }
            </span>
            <strong class="kana-card-bn">${escapeHtml(item.bn)}</strong>
            <span class="kana-card-romaji">${escapeHtml(item.romaji)}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function renderQuizSetup() {
  const deckSize = typeof quizDeckSize === "number" ? quizDeckSize : 10;
  const frontMode = typeof flashcardFrontMode === "string" ? flashcardFrontMode : "kanji";
  const listenSub = typeof listeningSubMode === "string" ? listeningSubMode : "meaning";
  const readingSub = typeof readingSubMode === "string" ? readingSubMode : "all";
  const reverseSub = typeof reverseSubMode === "string" ? reverseSubMode : "auto";

  return `
    <div class="view-head">
      <span class="eyebrow">Practice · অনুশীলন</span>
      <h2>Quiz &amp; Flashcards</h2>
      <p>কাঞ্জি অর্থ, রিডিং, অডিও লিসেনিং কুইজ, ফ্ল্যাশকার্ড ড্রিল অথবা ২৫ মিনিটের JLPT মক টেস্ট দিন।</p>
    </div>

    <div class="quiz-card">
      <span class="eyebrow">1. Choose a level</span>
      <div class="quiz-levels">
        ${["N5", "N4", "N3", "N2", "N1"].map((level) => {
          const s = levelStats(level);
          const selected = quizLevel === level;
          return `
            <button class="quiz-level ${selected ? "selected" : ""}" data-action="quiz-level" data-level="${level}" aria-pressed="${selected}">
              <span class="level-badge ${level}">${level}</span>
              <span class="quiz-level-copy"><strong>${LEVEL_NAMES[level]}</strong><span>${s.total} kanji in deck</span></span>
              <span class="check">${selected ? icon("check", 14) : ""}</span>
            </button>`;
        }).join("")}
      </div>

      <span class="eyebrow" style="margin-top:var(--space-4);display:block">2. Choose quiz mode</span>
      <div class="quiz-mode-grid">
        ${QUIZ_MODES.map((mode) => {
          const selected = quizMode === mode.id;
          return `
            <button class="quiz-mode-card ${selected ? "selected" : ""}" data-action="quiz-mode" data-mode="${mode.id}">
              <span class="quiz-mode-icon">${icon(mode.icon, 16)}</span>
              <span class="quiz-mode-copy">
                <strong>${mode.label}</strong>
                <span>${mode.hint}</span>
              </span>
            </button>`;
        }).join("")}
      </div>

      ${quizMode !== "mock" ? `
        <div class="quiz-suboptions-box">
          <span class="eyebrow">⚙️ কুইজ সেটিংস (Quiz Options)</span>
          <div class="qso-row">
            <span class="qso-label">প্রশ্ন সংখ্যা:</span>
            <div class="chips soft-chips">
              ${[10, 20, 35, 50].map((n) => `
                <button type="button" class="chip ${deckSize === n ? "active" : ""}" data-action="quiz-deck-size" data-size="${n}">${n}টি প্রশ্ন</button>
              `).join("")}
            </div>
          </div>
                    ${quizMode === "flashcard" ? `
          <div class="qso-row">
            <span class="qso-label">কার্ডের সামনে কী থাকবে:</span>
            <div class="chips soft-chips">
              <button type="button" class="chip ${frontMode === "kanji" ? "active" : ""}" data-action="flashcard-front-mode" data-front="kanji">漢 কাঞ্জি সামনে (Kanji ➔ অর্থ)</button>
              <button type="button" class="chip ${frontMode === "meaning" ? "active" : ""}" data-action="flashcard-front-mode" data-front="meaning">অ বাংলা অর্থ সামনে (অর্থ ➔ Kanji)</button>
            </div>
          </div>
            ` : ""}
        </div>
      ` : ""}

      ${quizMode === "listening" ? `
        <div class="quiz-suboptions-box">
          <span class="eyebrow">🎧 অডিও লিসেনিং সেটিংস (Listening Mode)</span>
          <div class="qso-row">
            <span class="qso-label">উচ্চারণ শুনে কী খুঁজে বের করবেন:</span>
            <div class="chips soft-chips">
              <button type="button" class="chip ${listenSub === "meaning" ? "active" : ""}" data-action="listening-sub-mode" data-sub="meaning">🔊 উচ্চারণ ➔ সঠিক বাংলা অর্থ</button>
              <button type="button" class="chip ${listenSub === "kanji" ? "active" : ""}" data-action="listening-sub-mode" data-sub="kanji">🔊 উচ্চারণ ➔ সঠিক কাঞ্জি (漢字)</button>
            </div>
          </div>
        </div>
      ` : ""}

      ${quizMode === "reading" ? `
        <div class="quiz-suboptions-box">
          <span class="eyebrow">📖 রিডিং কুইজ সেটিংস (Reading Type)</span>
          <div class="qso-row">
            <span class="qso-label">উচ্চারণ পরীক্ষা পদ্ধতি:</span>
            <div class="chips soft-chips">
              <button type="button" class="chip ${readingSub === "all" ? "active" : ""}" data-action="reading-sub-mode" data-sub="all">🎯 সব রিডিং (JLPT বাক্য ও রিডিং)</button>
              <button type="button" class="chip ${readingSub === "on" ? "active" : ""}" data-action="reading-sub-mode" data-sub="on">🇨🇳 On'yomi (音読み · কাতাকানা)</button>
              <button type="button" class="chip ${readingSub === "kun" ? "active" : ""}" data-action="reading-sub-mode" data-sub="kun">🇯🇵 Kun'yomi (訓読み · হিরাগানা)</button>
            </div>
          </div>
        </div>
      ` : ""}

      ${quizMode === "reverse" ? `
        <div class="quiz-suboptions-box">
          <span class="eyebrow">🔄 রিভার্স কাঞ্জি বাছাই সেটিংস (Reverse Mode)</span>
          <div class="qso-row">
            <span class="qso-label">প্রশ্ন হিসেবে কী দেখে কাঞ্জি বাছাই করবেন:</span>
            <div class="chips soft-chips">
              <button type="button" class="chip ${reverseSub === "auto" ? "active" : ""}" data-action="reverse-sub-mode" data-sub="auto">📝 JLPT বাক্য ও রিডিং (Auto)</button>
              <button type="button" class="chip ${reverseSub === "hiragana" ? "active" : ""}" data-action="reverse-sub-mode" data-sub="hiragana">あ হিরাগানা ➔ কাঞ্জি (Hiragana)</button>
              <button type="button" class="chip ${reverseSub === "katakana" ? "active" : ""}" data-action="reverse-sub-mode" data-sub="katakana">ア কাতাকানা ➔ কাঞ্জি (Katakana · On)</button>
              <button type="button" class="chip ${reverseSub === "meaning" ? "active" : ""}" data-action="reverse-sub-mode" data-sub="meaning">অ বাংলা অর্থ ➔ কাঞ্জি (Meaning)</button>
            </div>
          </div>
        </div>
      ` : ""}

      <span class="eyebrow" style="margin-top:var(--space-4);display:block">3. Topic / Category (ঐচ্ছিক)</span>
      <div class="quiz-category-scroll">
        <button class="chip ${quizCategory === "all" ? "active" : ""}" data-action="quiz-category" data-category="all">সব বিষয় (All)</button>
        ${KANJI_CATEGORIES.map((cat) => `
          <button class="chip ${quizCategory === cat.id ? "active" : ""}" data-action="quiz-category" data-category="${cat.id}">${escapeHtml(cat.bn)}</button>
        `).join("")}
      </div>

      <div class="quiz-info">
        ${icon("target", 16)}<span>${quizMode === "mock" ? "25 questions (25 mins)" : `${quizMode === "flashcard" ? deckSize : 10} questions`}</span><span class="dot-sep"></span><span>${quizMode === "flashcard" ? "Flip & Rate" : "Multiple choice"}</span>
      </div>
      <button class="btn primary wide" data-action="start-quiz" style="margin-top:var(--space-5)">
        ${icon("play", 17)} Start ${quizMode === "flashcard" ? "Flashcards · ফ্ল্যাশকার্ড শুরু করুন" : quizMode === "listening" ? "Listening Quiz · লিসেনিং কুইজ শুরু করুন" : "quiz · কুইজ শুরু করুন"}
      </button>
    </div>

    <div class="stat-row" style="margin-top:var(--space-3)">
      <div class="stat"><span class="stat-value">${state.quiz.total}</span><span class="stat-label">Answered</span></div>
      <div class="stat"><span class="stat-value">${accuracy()}%</span><span class="stat-label">Accuracy</span></div>
      <div class="stat"><span class="stat-value">${state.best}/${10}</span><span class="stat-label">Best score</span></div>
    </div>

    <p class="quiz-tip">${icon("sparkles", 16)}<span>A wrong answer is useful — it shows exactly which kanji need another look.</span></p>
  `;
}

function formatMockTime(sec) {
  if (sec == null || isNaN(sec)) return "25:00";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function renderQuizActive() {
  const q = quiz.questions[quiz.index];
  const total = quiz.questions.length;
  const answered = quiz.selected !== null;
  const isRight = answered && (quiz.selected === q.answer || (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.includes(quiz.selected)));
  const progress = Math.round(((quiz.index + 1) / total) * 100);

  if (quiz.mode === "flashcard") {
    const revealed = !!quiz.revealed;
    const kind = q.reviewKind || "meaning";
    const kindLabel = kind === "reading" ? "পাঠ" : kind === "writing" ? "লেখা" : kind === "sentence" ? "বাক্য" : "অর্থ";
    const k = byChar[q.char] || q;
    const ex0 = (k.examples || [])[0] || null;
    const readingPrompt = (getEffectiveKunList && getEffectiveKunList(k)[0]) || (k.kun && k.kun[0]) || (k.on && k.on[0]) || "";
    const sentenceFront = ex0 && ex0.japanese && ex0.japanese.includes(k.char)
      ? ex0.japanese.replace(k.char, "＿＿")
      : "";
    const previews = (typeof srsPreviewForChar === "function")
      ? srsPreviewForChar(q.char)
      : { again: "—", hard: "—", good: "—", easy: "—" };
    const frontIsMeaning = (typeof flashcardFrontMode !== "undefined" && flashcardFrontMode === "meaning");
    const onArr = k.on || [];
    const kunArr = (typeof getEffectiveKunList === "function") ? getEffectiveKunList(k) : (k.kun || []);
    const cardTts = cleanReadingForTts(kunArr[0] || onArr[0] || k.char);

    return `
      <div class="quiz-head">
        <button class="icon-btn" data-action="quit-quiz" aria-label="Quit quiz">${icon("x", 18)}</button>
        <div class="quiz-track"><span style="width:${progress}%"></span></div>
        <span class="quiz-step">${quiz.index + 1}/${total}</span>
      </div>

      <div class="quiz-body">
        <div class="flashcard-box ${revealed ? "revealed" : ""}">
          <div class="flashcard-top-bar">
            <span class="level-badge ${q.level}">JLPT ${q.level}${q.strokes ? ` · ${strokesText(q.strokes)}` : ""}</span>
            ${q.reviewKind ? `<span class="chip-pill">${kindLabel}</span>` : ""}
            ${revealed ? `
              <button type="button" class="stage-pill-btn" data-action="speak" data-text="${escapeHtml(cardTts)}" title="উচ্চারণ শুনুন (S)">
                ${icon("volume", 13)} শুনুন
              </button>
            ` : ""}
          </div>

          ${kind === "writing" ? `
            <div class="flashcard-meaning-front">
              <div class="flashcard-meaning">${escapeHtml(primaryMeaning(k))}</div>
              ${readingPrompt ? `<div class="flashcard-meaning-en" lang="ja">${escapeHtml(kataToHiraStr(cleanReading(readingPrompt.split(".")[0])))}</div>` : ""}
              <div class="flashcard-hint" style="margin-top:var(--space-2)">এই অর্থ ও পাঠের কাঞ্জিটি মনে করে লিখুন</div>
            </div>
          ` : kind === "sentence" && sentenceFront ? `
            <div class="flashcard-meaning-front" lang="ja">
              <div class="flashcard-meaning" style="font-size: var(--font-heading)">${escapeHtml(sentenceFront)}</div>
              <div class="flashcard-hint" style="margin-top:var(--space-2)">ফাঁকা জায়গায় কোন কাঞ্জি বসবে?</div>
            </div>
          ` : frontIsMeaning ? `
            <div class="flashcard-meaning-front">
              <div class="flashcard-meaning">${escapeHtml(primaryMeaning(k))}</div>
              <div class="flashcard-hint" style="margin-top:var(--space-2)">এই অর্থের কাঞ্জি ও উচ্চারণ মনে করুন</div>
            </div>
          ` : `
            <div class="flashcard-char" lang="ja">${q.char}</div>
          `}

          ${!revealed ? `
            <div class="flashcard-hint">
              ${icon("sparkles", 15)} প্রথমে নিজে মনে করুন (${frontIsMeaning ? "কাঞ্জি" : kindLabel}), তারপর উত্তর দেখুন
            </div>
            <button type="button" class="btn primary wide" data-action="flashcard-reveal" style="margin-top:var(--space-3)">
              ${icon("eye", 16)} মনে করে উত্তর দেখাও
            </button>
          ` : `
            <div class="flashcard-back-content">
              ${frontIsMeaning ? `<div class="flashcard-char" lang="ja" style="margin-bottom:var(--space-2)">${escapeHtml(q.char)}</div>` : ""}
              <div class="flashcard-meaning">${escapeHtml(primaryMeaning(k))}</div>
              ${secondaryMeaning(k) ? `<div class="flashcard-meaning-en">${escapeHtml(secondaryMeaning(k))}</div>` : ""}

              <div class="flashcard-readings">
                <div><small style="color:var(--muted)">On: </small><span lang="ja" style="font-weight: var(--fw-bold)">${onArr.join(" · ") || "—"}</span></div>
                <div><small style="color:var(--muted)">Kun: </small><span lang="ja" style="font-weight: var(--fw-bold)">${kunArr.join(" · ") || "—"}</span></div>
              </div>

              ${k.example ? `
                <div style="font-size: var(--font-small);color:var(--text-2);margin-top:var(--space-2)">
                  <span lang="ja" style="font-weight: var(--fw-bold);color:var(--text)">${escapeHtml(k.example.word)}</span> (${escapeHtml(k.example.reading)}): ${escapeHtml(k.example.meaning_bn || k.example.meaning)}
                  ${k.example.tts ? `<button class="speak-btn" data-action="speak" data-text="${escapeHtml(k.example.tts)}" aria-label="Pronounce" style="display:inline-flex;vertical-align:middle;margin-left:var(--space-1)">${icon("volume", 13)}</button>` : ""}
                </div>
              ` : ""}

              ${(() => {
                const ownNote = (state.notes && state.notes[k.char]) || "";
                const appStory = k.storyBn || "";
                const show = !!(quiz.showStory || (quiz.storyForChars && quiz.storyForChars[q.char]));
                return `
                  <div class="recall-story-wrap" data-recall-story="${show ? "visible" : "hidden"}">
                    <button type="button" class="stage-pill-btn" data-action="toggle-recall-story">
                      📖 ${show ? "গল্প লুকান" : "গল্প দেখুন"}
                    </button>
                    ${show ? `
                      <div class="recall-story-box">
                        ${ownNote ? `<div class="recall-own-note"><strong>আপনার নোট:</strong> ${escapeHtml(ownNote)}</div>` : ""}
                        ${appStory ? `<div class="recall-app-story"><strong>মনে রাখার গল্প:</strong> ${escapeHtml(appStory)}</div>` : ""}
                        ${!ownNote && !appStory ? `<div class="muted">এই কাঞ্জির নোট বা গল্প নেই।</div>` : ""}
                      </div>
                    ` : ""}
                  </div>
                `;
              })()}

              <div style="margin-top:var(--space-3)">
                <button type="button" class="stage-pill-btn" data-action="open-kanji" data-char="${escapeHtml(k.char)}">
                  ✍️ বড় বোর্ডে লিখে অনুশীলন ও বিস্তারিত দেখুন
                </button>
              </div>
            </div>
          `}
        </div>

        ${revealed ? `
          <div class="flashcard-rate-row">
            <button class="btn danger" data-action="flashcard-rate" data-rating="again">
              <span>ভুল (1)</span>
              <small>${previews.again}</small>
            </button>
            <button class="btn tonal" data-action="flashcard-rate" data-rating="hard">
              <span>কষ্ট (2)</span>
              <small>${previews.hard}</small>
            </button>
            <button class="btn primary" data-action="flashcard-rate" data-rating="good">
              <span>মনে আছে (3)</span>
              <small>${previews.good}</small>
            </button>
            <button class="btn tonal" data-action="flashcard-rate" data-rating="easy">
              <span>সহজ (4)</span>
              <small>${previews.easy}</small>
            </button>
            <button type="button" class="srs-info-btn" data-action="toggle-srs-info" aria-label="রিভিশন অ্যালগরিদম সম্পর্কে জানুন" title="রিভিশন অ্যালগরিদম">ℹ️</button>
          </div>
          <div class="srs-info-box" id="srs-info-box" hidden>
            <p><strong>FSRS-6 অ্যালগরিদম</strong> — প্রতিটি কাঞ্জির স্মৃতি-শক্তি (stability) আর কাঠিন্য (difficulty) হিসাব হয় ২১টি প্যারামিটার দিয়ে। স্মৃতি মজবুত না থাকলে ভুলে যাওয়ার সম্ভাবনা (retrievability) সময়ের সাথে কমতে থাকে। প্রতিটি রিভিশনের পরপর পরের ব্যবধান এমন নির্ধারিত হয় যাতে রিভিশনের সময় মনে থাকার সম্ভাবনা ৯০%; সর্বোচ্চ ব্যবধান ৭৩০ দিন। একই দিনে দ্বিতীয়বার রিভিশন দিলে short-term stability ব্যবহৃত হয়। "ভুলে গেছি" দিলে কাঞ্জিটি আজকের সেশনে আবার আসবে, আর পরের রিভিশন হবে আগামীকাল। সব হিসাব আপনার ডিভাইসেই হয়, ইন্টারনেট লাগে না।</p>
            <button type="button" class="srs-info-close" data-action="toggle-srs-info">বন্ধ করুন ✕</button>
          </div>
        ` : `
          <p class="quiz-foot">স্মৃতি থেকে কাঞ্জিটির অর্থ ও উচ্চারণ মনে করুন, তারপর কার্ডে ট্যাপ করুন।</p>
        `}
      </div>`;
  }

  const isReverse = quiz.mode === "reverse";
  const isListening = quiz.mode === "listening";
  const isReading = quiz.mode === "reading";
  const isMock = quiz.mode === "mock";

  let questionHtml = "";
  if (isListening) {
    questionHtml = `
      <span class="quiz-mondai-badge">${q.mondaiType || "聴解 · Listening"}</span>
      <div class="listening-stage-controls">
        <button type="button" class="quiz-listen-play" data-action="speak" data-text="${escapeHtml(q.tts)}" aria-label="Listen normal speed" title="স্বাভাবিক গতিতে শুনুন">
          ${icon("volume", 34)}
        </button>
        <div class="listening-sub-btns">
          <button type="button" class="stage-pill-btn primary" data-action="speak" data-text="${escapeHtml(q.tts)}">
            🔊 আবার শুনুন
          </button>
          <button type="button" class="stage-pill-btn" data-action="speak-slow" data-text="${escapeHtml(q.tts)}">
            🐢 ধীরগতি (0.55x)
          </button>
          ${q.wordTts ? `
            <button type="button" class="stage-pill-btn" data-action="speak" data-text="${escapeHtml(q.wordTts)}">
              🗣️ উদাহরণ শব্দ শুনুন
            </button>
          ` : ""}
        </div>
      </div>
      ${answered ? `
        <div class="listening-reveal-pill" lang="ja">
          <strong>${escapeHtml(q.char)}</strong> · <span>${escapeHtml(q.tts)}</span> · <span>${escapeHtml(q.meaning)}</span>
        </div>
      ` : ""}
      <div class="quiz-meta">${q.listeningTarget === "kanji" ? "উচ্চারণ শুনে সঠিক কাঞ্জি (漢字) বাছাই করুন" : "উচ্চারণ শুনে সঠিক বাংলা অর্থ বাছাই করুন"}</div>`;
  } else if (isReverse || (isMock && q.mondaiType && q.mondaiType.includes("表記"))) {
    const isJpPrompt = /[\u3040-\u30ff\u4e00-\u9faf]/.test(q.promptText || "");
    questionHtml = `
      <span class="quiz-mondai-badge">${q.mondaiType || "問題２ · 表記"}</span>
      ${q.sentencePrompt ? `
        <div class="quiz-sentence" lang="ja">${q.sentencePrompt}</div>
        ${answered && q.sentenceBn ? `<div class="quiz-sentence-sub">${escapeHtml(q.sentenceBn)}</div>` : ""}
        <div class="quiz-meta">JLPT ${q.level} · দাগ দেওয়া শব্দের সঠিক কাঞ্জি রূপ বাছাই করুন</div>
      ` : `
        <div class="quiz-char" ${isJpPrompt ? 'lang="ja" style="font-family:var(--font-jp);font-size:46px;font-weight: var(--fw-bold);margin:var(--space-4) 0 var(--space-2)"' : 'style="font-size: var(--font-title);line-height:1.3;margin:var(--space-5) 0 var(--space-3)"'}>${escapeHtml(q.promptText)}</div>
        ${q.tts ? `
          <div style="margin-bottom:var(--space-2)">
            <button type="button" class="stage-pill-btn" data-action="speak" data-text="${escapeHtml(q.tts)}" title="উচ্চারণ শুনুন">
              ${icon("volume", 13)} শুনুন
            </button>
          </div>
        ` : ""}
        <div class="quiz-meta">JLPT ${q.level}${q.strokes ? ` · ${strokesText(q.strokes)}` : ""} · সঠিক কাঞ্জি রূপ বাছাই করুন</div>
      `}`;
  } else if (isReading || (isMock && q.mondaiType && q.mondaiType.includes("漢字読み"))) {
    questionHtml = `
      <span class="quiz-mondai-badge">${q.mondaiType || "問題１ · 漢字読み"}</span>
      ${q.sentencePrompt ? `
        <div class="quiz-sentence" lang="ja">${q.sentencePrompt}</div>
        ${answered && q.sentenceBn ? `<div class="quiz-sentence-sub">${escapeHtml(q.sentenceBn)}</div>` : ""}
        <div class="quiz-meta">JLPT ${q.level} · দাগ দেওয়া কাঞ্জিটির সঠিক রিডিং বাছাই করুন</div>
      ` : `
        <div class="quiz-char" lang="ja">${q.char}</div>
        <div class="quiz-meta">JLPT ${q.level} · ${strokesText(q.strokes)} · ${q.readingTarget === 'on' ? "সঠিক On'yomi (কাতাকানা) বাছাই করুন" : q.readingTarget === 'kun' ? "সঠিক Kun'yomi (হিরাগানা) বাছাই করুন" : "সঠিক হিরাগানা উচ্চারণ বাছাই করুন"}</div>
      `}`;
  } else {
    // meaning
    questionHtml = `
      <span class="quiz-mondai-badge">${q.mondaiType || "কাঞ্জির অর্থ"}</span>
      ${q.sentencePrompt ? `
        <div class="quiz-sentence" lang="ja">${q.sentencePrompt}</div>
        ${answered && q.sentenceBn ? `<div class="quiz-sentence-sub">${escapeHtml(q.sentenceBn)}</div>` : ""}
        <div class="quiz-meta">JLPT ${q.level} · দাগ দেওয়া কাঞ্জিটির সঠিক অর্থ বাছাই করুন</div>
      ` : `
        <div class="quiz-char" lang="ja">${q.char}</div>
        <div class="quiz-meta">JLPT ${q.level} · ${strokesText(q.strokes)} · সঠিক অর্থ বাছাই করুন</div>
      `}`;
  }

  const optionIsJp = isReverse || isReading || (isListening && q.listeningTarget === "kanji") || (isMock && q.mondaiType && (q.mondaiType.includes("表記") || q.mondaiType.includes("漢字読み")));

  return `
    <div class="quiz-head">
      <button class="icon-btn" data-action="quit-quiz" aria-label="Quit quiz">${icon("x", 18)}</button>
      <div class="quiz-track"><span style="width:${progress}%"></span></div>
      ${isMock ? `<span class="mock-timer" id="mock-timer-display" style="font-family:monospace;font-size: var(--font-label);font-weight: var(--fw-bold);color:var(--amber);background:rgba(var(--accent-rgb), 0.12);padding:var(--space-1) var(--space-2);border-radius:var(--radius-chip);border:1px solid rgba(var(--accent-rgb), 0.3)">⏱ ${formatMockTime(quiz.timeLeft)}</span>` : ""}
      <span class="quiz-step">${quiz.index + 1}/${total}</span>
    </div>

    <div class="quiz-body">
      <div class="quiz-question">
        ${questionHtml}
      </div>

      <div class="options">
        ${q.options.map((opt, i) => {
          let cls = "";
          let mark = "";
          if (answered && opt === q.answer) {
            cls = "correct";
            mark = `<span class="option-icon">${icon("check", 18)}</span>`;
          } else if (answered && opt === quiz.selected) {
            cls = "wrong";
            mark = `<span class="option-icon">${icon("x", 18)}</span>`;
          }
          return `
            <button class="option ${cls}" data-action="answer" data-answer="${escapeHtml(opt)}" ${answered ? "disabled" : ""}>
              <span class="option-key">${i + 1}</span>
              <span class="option-text" ${optionIsJp ? 'lang="ja" style="font-family:var(--font-jp);font-size: var(--font-heading);font-weight: var(--fw-bold)"' : ""}>${escapeHtml(opt)}</span>
              ${mark}
            </button>`;
        }).join("")}
      </div>

      <p class="quiz-foot">${answered
        ? (isRight
            ? `দারুণ! সঠিক হয়েছে — <strong>${escapeHtml(q.char)}</strong> (${escapeHtml(q.answer)}): ${escapeHtml(q.meaning)}`
            : `ভুল হয়েছে! সঠিক উত্তর: “<strong>${escapeHtml(q.answer)}</strong>” (${escapeHtml(q.meaning)}).`)
        : "সঠিক উত্তরটি বাছাই করতে ট্যাপ করুন বা কিবোর্ডে 1–4 চাপুন।"}</p>
      ${answered && q.twinTipBn ? (() => {
        const parts = (q.twinChars || []).map((ch) => {
          const t = byChar[ch];
          if (!t) return ch;
          const rd = ((t.kun && t.kun[0]) || (t.on && t.on[0]) || "").split(".")[0];
          return `${ch} (${primaryMeaning(t)} · ${rd})`;
        }).join("; ");
        return `<div class="twin-diff-feedback" style="margin-top:var(--space-2);padding:var(--space-2) var(--space-3);border-radius:var(--radius-sm);background:rgba(var(--accent-rgb), 0.08);font-size: var(--font-small);line-height:1.5;text-align:left">💡 <strong>পার্থক্য:</strong> ${escapeHtml(q.twinTipBn)} — ${escapeHtml(parts)}</div>`;
      })() : ""}

      ${answered ? `
        <div style="text-align:center;margin-top:var(--space-4)">
          <button class="stage-pill-btn primary" data-action="quiz-next">
            ${quiz.index + 1 >= total ? "ফলাফল দেখুন" : "পরবর্তী"} ${icon("chevron", 14)}
          </button>
        </div>
      ` : ""}
      ${isMock ? `
        <div style="text-align:center;margin-top:var(--space-4)">
          <button class="btn ghost small" data-action="mock-submit" style="color:var(--muted);font-size: var(--font-label)">
            পরীক্ষা সমাপ্ত ও ফলাফল দেখুন (Submit Exam)
          </button>
        </div>
      ` : ""}
    </div>
  `;
}

// Mock exam sections — ordered the way the questions are distributed in startQuiz().
const MOCK_SECTIONS = [
  { key: "reading", label: "問題１ · 漢字読み", sub: "Reading (Kanji reading)", match: (t) => t.includes("漢字読み") || t.includes("On'yomi") || t.includes("Kun'yomi") },
  { key: "reverse", label: "問題２ · 表記", sub: "Orthography (Kanji form)", match: (t) => t.includes("表記") || t.includes("কাঞ্জি") },
  { key: "meaning", label: "意味 · Meaning", sub: "Meaning", match: (t) => t.includes("意味") || t.includes("Listening") || t.includes("聴解") },
];

function mockSectionKey(mondaiType) {
  const t = String(mondaiType || "");
  for (const s of MOCK_SECTIONS) {
    if (s.match(t)) return s.key;
  }
  return "meaning";
}

function renderQuizResults() {
  const isMock = quiz.mode === "mock";
  const total = quiz.questions.length;
  const pct = total ? Math.round((quiz.score / total) * 100) : 0;

  const message = isMock
    ? (pct === 100 ? "নিখুঁত! সবগুলো সঠিক" : pct >= 80 ? "দারুণ প্রস্তুতি!" : pct >= 50 ? "ভালো, আরেকটু অনুশীলন" : "আরেকটু অনুশীলন দরকার")
    : (pct === 100 ? "Perfect score!" : pct >= 80 ? "Great work!" : pct >= 50 ? "Getting there" : "Keep practicing");

  // Mock: real breakdown by section, computed from the answers actually given.
  let mockBreakdown = "";
  if (isMock) {
    const buckets = new Map();
    for (const s of MOCK_SECTIONS) buckets.set(s.key, { ...s, total: 0, correct: 0 });
    for (const a of quiz.answers) {
      const key = mockSectionKey(a.mondaiType);
      const b = buckets.get(key) || buckets.get("meaning");
      b.total += 1;
      if (a.correct) b.correct += 1;
    }
    const rows = Array.from(buckets.values()).filter((b) => b.total > 0);
    const weak = rows.filter((b) => b.total > 0 && b.correct / b.total < 0.6).sort((x, y) => (x.correct / x.total) - (y.correct / y.total));
    const answered = quiz.answers.length;
    const unanswered = Math.max(0, total - answered);

    mockBreakdown = `
      <div class="mock-result-card">
        <div class="mock-result-title">আপনার ফলাফল · Your result</div>
        <div class="mock-result-score">
          <strong>${quiz.score}/${total}</strong>
          <span>সঠিক · ${pct}%</span>
        </div>
        <div class="mock-result-meta">
          উত্তর দেওয়া হয়েছে ${answered}/${total}${unanswered ? ` · বাকি ${unanswered}টি (উত্তর দেওয়া হয়নি)` : ""} · প্রতিটি সঠিক উত্তরে ১ নম্বর
        </div>
        <div class="mock-section-list">
          ${rows.map((b) => {
            const sp = Math.round((b.correct / b.total) * 100);
            const isWeak = sp < 60;
            return `
              <div class="mock-section-row ${isWeak ? "weak" : "ok"}">
                <div class="mock-section-head">
                  <span class="mock-section-name">${escapeHtml(b.label)}<small>${escapeHtml(b.sub)}</small></span>
                  <span class="mock-section-score">${b.correct}/${b.total} · ${sp}%</span>
                </div>
                <div class="mock-section-bar"><span style="width:${sp}%"></span></div>
              </div>`;
          }).join("")}
        </div>
        ${weak.length ? `
          <div class="mock-weak-note">
            <strong>দুর্বল অংশ (৬০%-এর নিচে):</strong> ${weak.map((b) => `${escapeHtml(b.label)} (${b.correct}/${b.total})`).join(", ")} — এই অংশগুলো আগে আবার অনুশীলন করুন।
          </div>
        ` : `
          <div class="mock-weak-note ok">
            <strong>কোনো অংশ ৬০%-এর নিচে নয়।</strong> সব বিভাগেই স্থির পারফরম্যান্স — কঠিন লেভেল বা বেশি প্রশ্ন দিয়ে পরীক্ষা করুন।
          </div>
        `}
        <div class="mock-disclaimer">
          ⚠️ এটি শুধু অনুশীলনের ফলাফল — মোট নম্বর ও শতাংশ আপনার এই সেশনের সঠিক উত্তর থেকে হিসাব করা। <strong>এটি আসল JLPT-র পাস/ফেলের মানদণ্ড নয়</strong> — আসল JLPT-তে প্রতি সেকশনে আলাদা scaled score (০–৬০) ও সেকশনভিত্তিক ন্যূনতম নম্বর থাকে, যা এখানে হিসাব করা হয় না। তাই এই ফলাফল দেখে পাস/ফেল ধরে নেবেন না।
        </div>
      </div>`;
  }

  return `
    <div class="results">
      <div class="ring" style="--p:${pct}">
        <div class="ring-inner">
          <strong>${quiz.score}/${total}</strong>
          <span>${pct}% correct</span>
        </div>
      </div>
      <span class="eyebrow">${quiz.level} ${isMock ? "JLPT Mock Exam" : "Quiz"} complete</span>
      <h2>${message}</h2>

      ${isMock ? mockBreakdown : `
        <p>${pct === 100
          ? "Flawless — every kanji landed. Try a harder level next."
          : pct >= 80
            ? "Strong recall. Review the tricky ones and go again."
            : "Every attempt sharpens your memory. Review below, then retry."}</p>
      `}

      <div class="results-actions">
        <button class="btn tonal" data-action="quiz-again">${icon("refresh", 17)} Retry</button>
        ${quiz.answers.some((a) => !a.correct) ? `<button class="btn tonal" data-action="quiz-redo-wrong">${icon("refresh", 17)} ভুলগুলো আবার দাও</button>` : ""}
        <button class="btn primary" data-action="back-home">${icon("home", 17)} Home</button>
      </div>
    </div>

    <div class="review-list">
      ${quiz.answers.map((a) => `
        <div class="review-row ${a.correct ? "ok" : "bad"}">
          <span class="review-char">${a.char}</span>
          <span class="review-main">
            <strong>${a.meaning}</strong>
            <small>${a.meaningEn ? `${a.meaningEn} · ` : ""}${a.correct ? `Correct (${escapeHtml(a.answer || a.selected)})` : `Correct: “${escapeHtml(a.answer || "")}” · You chose “${escapeHtml(a.selected)}”`}</small>
          </span>
          <span class="review-badge">${icon(a.correct ? "check" : "x", 15)}</span>
        </div>`).join("")}
    </div>
  `;
}

function renderQuiz() {
  if (quiz && quiz.active) return renderQuizActive();
  if (quiz && quiz.done) return renderQuizResults();
  return renderQuizSetup();
}

function renderProfile() {
  const learned = learnedList();
  const learnedCount = learned.length;
  const streakCount = streak();
  const acc = accuracy();
  const favCount = state.favorites.filter((c) => KANJI.some((k) => k.char === c)).length;
  const rank = currentRank(learnedCount);
  const fb = window.firebaseSync;
  const user = fb ? fb.currentUser : null;
  const status = fb ? fb.syncStatus : "idle";

  let statusText = "সব ডিভাইসে সিঙ্ক সক্রিয়";
  let statusClass = "synced";
  if (status === "syncing") {
    statusText = "ক্লাউডে সিঙ্ক হচ্ছে...";
    statusClass = "syncing";
  } else if (status === "error") {
    statusText = "সিঙ্ক ত্রুটি (অফলাইন মোড)";
    statusClass = "error";
  }

  const badges = [
    { name: "প্রথম পদক্ষেপ", desc: "১টি কাঞ্জি শেখা", iconName: "sparkles", ok: learnedCount >= 1 },
    { name: "দশটি সম্পন্ন", desc: "১০টি কাঞ্জি শেখা", iconName: "book", ok: learnedCount >= 10 },
    { name: "অর্ধপথ", desc: `${Math.ceil(KANJI.length / 2)}টি কাঞ্জি শেখা`, iconName: "target", ok: learnedCount >= Math.ceil(KANJI.length / 2) },
    { name: "কাঞ্জি মাস্টার", desc: `সব ${KANJI.length}টি কাঞ্জি শেখা`, iconName: "trophy", ok: learnedCount >= KANJI.length },
    { name: "কুইজ বিশারদ", desc: "৮০% সঠিকতা", iconName: "quiz", ok: state.quiz.total >= 10 && acc >= 80 },
    { name: "ধারাবাহিকতা", desc: "৩ দিনের স্ট্রিক", iconName: "flame", ok: streakCount >= 3 },
  ];
  const unlocked = badges.filter((b) => b.ok).length;

  return `
    <div class="view-head">
      <span class="eyebrow">প্রোফাইল</span>
      <h2>আপনার অগ্রগতি</h2>
    </div>

    <section class="profile-card unified-profile-card ${user ? "is-logged-in" : "not-logged-in"}">
      <div class="profile-main-row">
        <div class="profile-avatar ${user && user.photoURL ? "has-photo" : ""}">
          ${user && user.photoURL
            ? `<img src="${escapeHtml(user.photoURL)}" alt="প্রোফাইল ছবি" class="avatar-img" referrerpolicy="no-referrer" />`
            : (user ? escapeHtml(user.displayName ? user.displayName[0] : "学") : (state.userName ? escapeHtml(state.userName[0].toUpperCase()) : "学"))}
        </div>
        <div class="profile-copy">
          <h3>${user ? escapeHtml(user.displayName || "কাঞ্জি শিক্ষার্থী") : escapeHtml(state.userName || "কাঞ্জি শিক্ষার্থী")}</h3>
          <p>${learnedCount} / ${KANJI.length} কাঞ্জি শেখা হয়েছে${user && user.email ? ` · ${escapeHtml(user.email)}` : ""}</p>
          <div class="profile-badges-row">
            <span class="level-badge N5" title="কাঞ্জি শেখার বর্তমান ধাপ">${rank}</span>
            ${user ? `
              <span class="cloud-status-badge ${statusClass}">
                <span class="cloud-dot"></span> ${statusText}
              </span>
            ` : ""}
          </div>
        </div>
      </div>

      <div class="profile-actions-row">
        <button class="btn tonal profile-action-btn" data-action="export-progress" title="সব অগ্রগতি JSON ফাইলে ডাউনলোড করুন">
          ${icon("download", 15)} ব্যাকআপ ডাউনলোড
        </button>
        <button class="btn tonal profile-action-btn" data-action="import-progress" title="JSON ব্যাকআপ ফাইল থেকে অগ্রগতি ফিরিয়ে আনুন">
          ${icon("upload", 15)} ব্যাকআপ ইমপোর্ট
        </button>
        <input type="file" id="import-progress-file" accept=".json,application/json" hidden />
        ${user ? `
          <button class="btn tonal profile-action-btn" data-action="manual-sync" title="এখনই ক্লাউডের সাথে রিফ্রেশ করুন">
            ${icon("refresh", 15)} সিঙ্ক রিফ্রেশ
          </button>
          <button class="btn ghost profile-action-btn" data-action="signout">
            ${icon("logOut", 15)} সাইন আউট
          </button>
        ` : `
          <div class="profile-signin-prompt">
            <span>সব ডিভাইসে কাঞ্জি ও SRS প্রগ্রেস অটো-সিঙ্ক করতে Google কানেক্ট করুন</span>
            <button class="btn google-btn" data-action="google-signin">
              ${icon("google", 18)} গুগল দিয়ে চালিয়ে যান
            </button>
          </div>
        `}
      </div>
    </section>

    <div class="stat-grid">
      <div class="stat-tile">
        <span class="stat-icon">${icon("book", 18)}</span>
        <span><span class="stat-value">${learnedCount}</span><span class="stat-label">শেখা</span></span>
      </div>
      <div class="stat-tile">
        <span class="stat-icon amber">${icon("flame", 18)}</span>
        <span><span class="stat-value">${streakCount}</span><span class="stat-label">দিনের ধারাবাহিকতা</span></span>
      </div>
      <div class="stat-tile">
        <span class="stat-icon lav">${icon("target", 18)}</span>
        <span><span class="stat-value">${acc}%</span><span class="stat-label">কুইজ সঠিকতা</span></span>
      </div>
      <div class="stat-tile">
        <span class="stat-icon coral">${icon("starFilled", 18)}</span>
        <span><span class="stat-value">${favCount}</span><span class="stat-label">সংরক্ষিত কাঞ্জি</span></span>
      </div>
    </div>

    <section class="section jlpt-section">
      <div class="section-head">
        <h3>JLPT অগ্রগতি</h3>
        <span class="small muted">${learnedCount}/${KANJI.length}</span>
      </div>
      <div class="level-list">${levelRows()}</div>
    </section>

    <section class="section milestones-section">
      <div class="section-head">
        <h3>মাইলফলক</h3>
        <span class="small muted">${unlocked}/${badges.length}</span>
      </div>
      <div class="badges">
        ${badges.map((b) => `
          <div class="badge-item ${b.ok ? "unlocked" : ""}">
            <span class="badge-icon">${icon(b.iconName, 15)}</span>
            <span class="badge-copy"><strong>${b.name}</strong><span>${b.desc}</span></span>
          </div>`).join("")}
      </div>
    </section>

    <section class="section settings-section">
      <div class="section-head"><h3>সেটিংস</h3></div>
      <div class="settings-list">
        <button class="setting-row" data-action="open-settings">
          <span class="setting-icon">${icon("settings", 16)}</span>
          <span class="setting-copy">
            <strong>পাঠ ও প্রদর্শন</strong>
            <span>${prefSummary()}</span>
          </span>
          <span class="chev">${icon("chevron", 17)}</span>
        </button>
        <button class="setting-row" data-action="open-shortcuts">
          <span class="setting-icon">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="2.5" />
              <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M18 12h.01M8 16h8" />
            </svg>
          </span>
          <span class="setting-copy">
            <strong>কিবোর্ড শর্টকাট</strong>
            <span>কিবোর্ড দিয়ে দ্রুত ব্যবহারের সকল শর্টকাট (?)</span>
          </span>
          <span class="chev">${icon("chevron", 17)}</span>
        </button>
        ${(typeof isAppInstalled === "function" && isAppInstalled()) ? `
          <div class="setting-row is-installed-row" aria-label="অ্যাপটি ইনস্টল করা আছে">
            <span class="setting-icon" style="color:var(--primary)">${icon("check", 17)}</span>
            <span class="setting-copy">
              <strong>অ্যাপটি ইনস্টল করা আছে</strong>
              <span>আপনি এখন ডাউনলোড করা অফলাইন অ্যাপ মোডে আছেন</span>
            </span>
          </div>
        ` : `
          <button class="setting-row" data-action="prompt-install">
            <span class="setting-icon" style="color:var(--primary)">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2.5"/><path d="M8 21h8M12 17v4M12 7v5M9 9.5l3 3 3-3"/>
              </svg>
            </span>
            <span class="setting-copy">
              <strong>অফলাইনে ইনস্টল করুন</strong>
              <span>পিসি বা মোবাইলে সফটওয়্যার হিসেবে ব্যবহার করুন</span>
            </span>
            <span class="chev">${icon("chevron", 17)}</span>
          </button>
        `}
        <button class="setting-row" data-action="show-about">
          <span class="setting-icon">${icon("info", 16)}</span>
          <span>পরিচিতি</span>
          <span class="chev">${icon("chevron", 17)}</span>
        </button>
        <button class="setting-row danger" data-action="confirm-reset-all">
          <span class="setting-icon">${icon("trash", 16)}</span>
          <span>সব অগ্রগতি মুছুন</span>
          <span class="chev">${icon("chevron", 17)}</span>
        </button>
      </div>
    </section>

    <p class="app-footer">友 · কাঞ্জি প্রশিক্ষক · ${KANJI.length}টি কাঞ্জি · JLPT N5–N1</p>

    <dialog class="confirm" id="reset-confirm-dialog" aria-label="অগ্রগতি মুছুন">
      <div class="dialog-content">
        <h3>সব অগ্রগতি মুছে ফেলবেন?</h3>
        <p>এতে আপনার সব অগ্রগতি, শেখা কাঞ্জি ও সেটিংস মুছে যাবে। এটি ফিরানো যাবে না।</p>
      </div>
      <div class="dialog-actions">
        <button class="btn ghost" data-action="close-dialog">বাতিল</button>
        <button class="btn danger" data-action="confirm-reset">মুছুন</button>
      </div>
    </dialog>

  `;
}

function prefSummary() {
  const prefs = displayPrefs();
  return DISPLAY_PREFS.map((pref) => `${pref.short} ${prefs[pref.key] ? "on" : "off"}`).join(" · ");
}

function renderSettings() {
  const prefs = displayPrefs();
  const anyOff = DISPLAY_PREFS.some((pref) => !prefs[pref.key]);
  const sampleKanji = byChar["日"] || KANJI[0];
  const sample = (sampleKanji && sampleKanji.examples && sampleKanji.examples[0]) || {
    japanese: "毎日日本語を勉強します。",
    ruby: "<ruby>毎日<rt>まいにち</rt></ruby><ruby>日本語<rt>にほんご</rt></ruby>を<ruby>勉強<rt>べんきょう</rt></ruby>します。",
    reading: "まいにち にほんご を べんきょう します。",
    meaning_bn: "আমি প্রতিদিন জাপানি ভাষা পড়ি।",
    tts: "まいにちにほんごをべんきょうします",
  };

  return `
    <div class="settings-head">
      <button class="icon-btn" data-action="open-profile" aria-label="Back to profile">${icon("arrowLeft", 19)}</button>
      <div class="settings-head-copy">
        <span class="eyebrow">Preferences</span>
        <h2>Settings</h2>
      </div>
    </div>

    <section class="section">
      <div class="section-head">
        <h3>Target JLPT Levels · আপনার লক্ষ্য</h3>
        <span class="small muted">Multi-select</span>
      </div>
      <div class="settings-goal-box">
        <p class="settings-note" style="margin:0 0 var(--space-3)">এক বা একাধিক লেভেল সিলেক্ট করে রাখুন — হোম পেজের Today's Kanji, প্রগ্রেস কার্ড ও সাজেশন শুধুমাত্র এই লেভেলগুলো থেকেই আসবে:</p>
        ${studyLevelSelectorMarkup(false)}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h3>Reading display</h3>
        ${anyOff
          ? `<button class="text-link" data-action="reset-prefs">Reset all</button>`
          : `<span class="small muted">Everything on</span>`}
      </div>
      <div class="settings-list">${DISPLAY_PREFS.map((pref) => prefSwitch(pref)).join("")}</div>
      <p class="settings-note">Applies across the whole app — detail sheets, vocabulary and every example sentence. Saved on this device.</p>
    </section>

    <section class="section">
      <div class="section-head">
        <h3>Kanji &amp; Font Size · কাঞ্জি সাইজ</h3>
        <span class="small muted">${displayPrefs().kanjiSize === "xl" ? "খুব বড় (XL)" : displayPrefs().kanjiSize === "normal" ? "স্বাভাবিক" : "বড় (Large)"}</span>
      </div>
      <div class="settings-goal-box">
        <p class="settings-note" style="margin:0 0 var(--space-3)">মোবাইলে কাঞ্জি হরফ ও ফুরিগানা স্পষ্ট ও সহজে পড়ার জন্য সাইজ নির্বাচন করুন:</p>
        <div class="size-choice-row">
          <button type="button" class="btn tonal size-btn ${displayPrefs().kanjiSize === "large" || !displayPrefs().kanjiSize ? "active" : ""}" data-action="set-kanji-size" data-size="large">
            <strong>বড় (Large)</strong>
            <small>মোবাইল ফ্রেন্ডলি</small>
          </button>
          <button type="button" class="btn tonal size-btn ${displayPrefs().kanjiSize === "xl" ? "active" : ""}" data-action="set-kanji-size" data-size="xl">
            <strong>খুব বড় (XL)</strong>
            <small>বিশাল কাঞ্জি</small>
          </button>
          <button type="button" class="btn tonal size-btn ${displayPrefs().kanjiSize === "normal" ? "active" : ""}" data-action="set-kanji-size" data-size="normal">
            <strong>স্বাভাবিক</strong>
            <small>কমপ্যাক্ট</small>
          </button>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h3>Tools &amp; Manuals · শর্টকাট ও ইনস্টলেশন</h3>
      </div>
      <div class="settings-list">
        <button class="setting-row" data-action="open-shortcuts">
          <span class="setting-icon">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="2.5" />
              <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M18 12h.01M8 16h8" />
            </svg>
          </span>
          <span class="setting-copy">
            <strong>Keyboard shortcuts · কিবোর্ড শর্টকাট গাইড</strong>
            <span>ল্যাপটপ বা পিসির কিবোর্ড দিয়ে ব্যবহারের ম্যানুয়াল (?)</span>
          </span>
          <span class="chev">${icon("chevron", 17)}</span>
        </button>
        ${(typeof isAppInstalled === "function" && isAppInstalled()) ? `
          <div class="setting-row is-installed-row" aria-label="অ্যাপটি ইনস্টল করা আছে">
            <span class="setting-icon" style="color:var(--primary)">${icon("check", 17)}</span>
            <span class="setting-copy">
              <strong>অ্যাপটি ইনস্টল করা আছে · Installed</strong>
              <span>আপনি এখন ডাউনলোড করা অফলাইন অ্যাপ মোডে আছেন</span>
            </span>
          </div>
        ` : `
          <button class="setting-row" data-action="prompt-install">
            <span class="setting-icon" style="color:var(--primary)">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2.5"/><path d="M8 21h8M12 17v4M12 7v5M9 9.5l3 3 3-3"/>
              </svg>
            </span>
            <span class="setting-copy">
              <strong>Install offline app · অফলাইনে ইনস্টল করুন</strong>
              <span>পিসি বা মোবাইলে সফটওয়্যার হিসেবে ব্যবহার করুন</span>
            </span>
            <span class="chev">${icon("chevron", 17)}</span>
          </button>
        `}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h3>Preview</h3>
        <span class="small muted">Live</span>
      </div>
      <div class="setting-preview">
        <span class="eyebrow">Example sentence</span>
        <div class="sentence-list">${sentenceMarkup(sample)}</div>
      </div>
    </section>
  `;
}

function vocabRowMarkup(v, k) {
  return `
    <div class="vocab-row">
      <div class="vocab-row-main">
        <span class="vocab-jp" lang="ja">
          ${pitchAccentMarkup(v)}
          <span class="vocab-word" lang="ja">${v.ruby || escapeHtml(v.word)}</span>
          ${v.reading ? `<span class="vocab-reading" lang="ja">${escapeHtml(v.reading)}</span>` : ""}
        </span>
        <span class="vocab-meaning">
          ${(v.meaning_bn || v.meaning) ? `<span class="vocab-meaning-bn">${escapeHtml(v.meaning_bn || v.meaning)}</span>` : ""}
          ${v.meaningEn ? `<small class="vocab-meaning-en">${escapeHtml(v.meaningEn)}</small>` : ""}
        </span>
        ${(() => { const tts = v.tts || v.reading || v.word || ""; return tts ? `<button class="speak-btn" data-action="speak" data-text="${escapeHtml(tts)}" aria-label="Speak ${escapeHtml(v.word)}">${icon("volume", 15)}</button>` : ""; })()}
      </div>
      ${renderJukugoEquationMarkup(v.word, k.char)}
    </div>`;
}

function sheetMarkup(k, desktopMode = false) {
  const fav = state.favorites.includes(k.char);
  const learned = state.learned.includes(k.char);
  const activeTab = (typeof sheetTab !== "undefined" && ["main", "learn", "info"].includes(sheetTab)) ? sheetTab : "main";
  const idx = KANJI.findIndex((x) => x.char === k.char);
  const prev = KANJI[(idx - 1 + KANJI.length) % KANJI.length];
  const next = KANJI[(idx + 1) % KANJI.length];
  const vocab = vocabEntries(k);
  const examples = k.examples || [];
  const strokePaths = k.strokeOrder?.paths || [];
  const radical = radicalEntryFor(k);
  const family = radicalSiblings(k);
  const onList = Array.isArray(k.on) ? k.on.filter(Boolean) : [];
  const kunList = (typeof getEffectiveKunList === "function") ? getEffectiveKunList(k) : (k.kun || []);
  const primary = k.primaryReading || null;
  const allOnTts = onList.map((r) => cleanReadingForTts(r)).filter(Boolean).join("、");
  const allKunTts = kunList.map((r) => cleanReadingForTts(r)).filter(Boolean).join("、");
  const primaryWord = vocab.find((v) => v.is_primary) || vocab[0] || null;
  const primaryExample = examples[0] || null;
  const otherVocab = vocab.filter((v) => v !== primaryWord);
  const otherExamples = examples.slice(1);
  const renderedWordKeys = new Set(vocab.map((v) => String(v.word || "") + "|" + String(v.reading || "")).filter((s) => !s.startsWith("|")));

  const historyList = (typeof sheetHistory !== "undefined" && Array.isArray(sheetHistory))
    ? sheetHistory
    : (typeof globalThis !== "undefined" && Array.isArray(globalThis.sheetHistory))
      ? globalThis.sheetHistory
      : (typeof window !== "undefined" && Array.isArray(window.sheetHistory))
        ? window.sheetHistory
        : [];
  const prevHistoryChar = historyList.length ? historyList[historyList.length - 1] : null;

  const primaryCatKey = (Array.isArray(k.categories) && k.categories.length) ? k.categories[0] : "";
  const catNameBn = (typeof TAXONOMY !== "undefined" && TAXONOMY.kanjiCategories && primaryCatKey && TAXONOMY.kanjiCategories[primaryCatKey])
    ? TAXONOMY.kanjiCategories[primaryCatKey]
    : "";
  const originView = (typeof sheetOriginView !== "undefined")
    ? sheetOriginView
    : (typeof globalThis !== "undefined" && globalThis.sheetOriginView ? globalThis.sheetOriginView : "home");
  const originNameBn = (typeof viewDisplayName === "function") ? viewDisplayName(originView) : "তালিকায়";

  const sheetLoadingBanner = (typeof dataLoadingBanner === "function")
    ? dataLoadingBanner([KanjiDataLoader, VocabDataLoader], "বিস্তারিত তথ্য ও শব্দ")
    : "";

  return `
    <div class="sheet-handle" aria-hidden="true"></div>
    ${sheetLoadingBanner}
    <div class="sheet-top">
      ${prevHistoryChar ? `
        <div class="sheet-top-nav-group">
          <button type="button" class="icon-btn sheet-nav-back-btn" data-action="sheet-back" aria-label="Go back to ${prevHistoryChar}" title="আগের কাঞ্জিতে ফিরে যান (${prevHistoryChar})">
            ${icon("arrowLeft", 17)}
            <span class="sheet-back-text">
              <span class="sheet-back-hint">আগে:</span>
              <strong class="sheet-back-char" lang="ja">${prevHistoryChar}</strong>
            </span>
          </button>
          <button type="button" class="icon-btn sheet-close-btn" data-action="close-sheet" aria-label="Close sheet" title="সব বন্ধ করুন (Esc)">${icon("x", 17)}</button>
        </div>
      ` : `
        <div class="sheet-top-nav-group">
          <button type="button" class="icon-btn sheet-nav-back-btn first-level-back" data-action="sheet-back" aria-label="Go back to ${originNameBn}" title="${originNameBn}-এ ফিরে যান">
            ${icon("arrowLeft", 17)}
            <span class="sheet-back-text">
              <span class="sheet-back-hint">ফিরে যান:</span>
              <strong class="sheet-back-origin">${originNameBn}</strong>
            </span>
          </button>
          <button type="button" class="icon-btn sheet-close-btn" data-action="close-sheet" aria-label="Close details" title="বন্ধ করুন (Esc)">${icon("x", 17)}</button>
        </div>
      `}
      <span class="level-badge ${k.level}">JLPT ${k.level}</span>
      <button class="icon-btn ${fav ? "active" : ""}" data-action="fav" data-char="${k.char}" aria-label="${fav ? "Remove from favorites" : "Add to favorites"}" title="প্রিয় কাঞ্জি (F)">
        ${icon(fav ? "starFilled" : "star", 19)}
      </button>
    </div>

    <!-- Category Hierarchy Breadcrumb Bar: JLPT Level > Category/Group > Kanji -->
    <nav class="kanji-hierarchy-bar" aria-label="Kanji category hierarchy">
      <div class="khb-hierarchy-chain">
        <button type="button" class="khb-crumb khb-crumb-level" data-action="nav-hierarchy-level" data-level="${k.level}" title="JLPT ${k.level} ব্রাউজ তালিকায় যান">
          <span class="khb-tag-pill ${k.level}">JLPT ${k.level}</span>
        </button>
        <span class="khb-divider" aria-hidden="true">›</span>

        ${catNameBn ? `
          <button type="button" class="khb-crumb khb-crumb-cat" data-action="nav-hierarchy-cat" data-level="${k.level}" data-category="${primaryCatKey}" title="${catNameBn} ক্যাটাগরির তালিকায় যান">
            <span class="khb-crumb-icon">📂</span>
            <span class="khb-crumb-label">${catNameBn}</span>
          </button>
          <span class="khb-divider" aria-hidden="true">›</span>
        ` : (radical && radical.character ? `
          <button type="button" class="khb-crumb khb-crumb-radical" data-action="nav-hierarchy-radical" data-radical="${radical.character}" title="র‍্যাডিক্যাল ${radical.character} (${radical.nameBn || ""}) তালিকায় যান">
            <span class="khb-crumb-icon">部</span>
            <span class="khb-crumb-label">${radical.character} ${radical.nameBn || ""}</span>
          </button>
          <span class="khb-divider" aria-hidden="true">›</span>
        ` : "")}

        <span class="khb-crumb khb-crumb-current" aria-current="page" title="বর্তমান কাঞ্জি: ${k.char}">
          <span class="khb-crumb-char" lang="ja">${k.char}</span>
        </span>
      </div>
    </nav>

    ${historyList.length > 0 ? `
      <div class="sheet-breadcrumb-bar">
        <span class="sbb-label">স্টাডি ট্রেইল:</span>
        <div class="sbb-trail-chips">
          ${historyList.map((ch) => `
            <button type="button" class="sbb-chip" data-action="open-kanji" data-char="${ch}" title="${ch} কাঞ্জিতে ফিরে যান">
              <span lang="ja">${ch}</span>
            </button>
            <span class="sbb-sep">➔</span>
          `).join("")}
          <span class="sbb-current" lang="ja" title="বর্তমান কাঞ্জি">${k.char}</span>
        </div>
      </div>
    ` : ""}

    <!-- Japanese-First Hero Header (desktop reading mode: sticky left column) -->
    <div class="sheet-aside">
    <div class="sheet-hero-header">
      <div class="shh-jp-hero">
        <h1 class="shh-kanji-char" lang="ja">${k.char}</h1>
        <div class="shh-reading-flow" lang="ja">
          ${primary ? `
            <div class="shh-primary-reading-row">
              <span class="shh-primary-tag">প্রধান পাঠ</span>
              <span class="shh-primary-reading">${escapeHtml(primary.display)}</span>
              <button type="button" class="shh-primary-speak" data-action="speak" data-text="${escapeHtml(cleanReadingForTts(primary.display))}" title="উচ্চারণ শুনতে ট্যাপ করুন: ${escapeHtml(primary.display)}" aria-label="Speak primary reading ${escapeHtml(primary.display)}">${icon("volume", 13)}</button>
              ${primary.romaji ? `<span class="shh-primary-romaji">${escapeHtml(primary.romaji)}</span>` : ""}
            </div>
          ` : ""}
          ${readingLine(k) ? `<div class="shh-kana-line${primary ? " secondary" : ""}">${readingLine(k)}</div>` : ""}
          ${(k.onRomaji || k.kunRomaji) ? `
            <div class="shh-romaji romaji-line">
              ${k.onRomaji ? `<span class="romaji-tag on" title="On'yomi Romaji">ON: ${escapeHtml(k.onRomaji)}</span>` : ""}
              ${k.kunRomaji ? `<span class="romaji-tag kun" title="Kun'yomi Romaji">KUN: ${escapeHtml(k.kunRomaji)}</span>` : ""}
            </div>
          ` : ""}
        </div>
      </div>
      <div class="shh-meaning-block">
        <h2 class="shh-bn-meaning meaning-bn-line">${escapeHtml(primaryMeaning(k))}</h2>
        ${secondaryMeaning(k) ? `<p class="shh-en-meaning meaning-en-line">${escapeHtml(secondaryMeaning(k))}</p>` : ""}
        <div class="shh-meta-tags">
          <span class="shh-tag level-tag ${k.level}">JLPT ${k.level}</span>
          <span class="shh-tag stroke-tag">${strokesText(k.strokes)}</span>
          ${k.radical ? `<span class="shh-tag rad-tag" title="Radical">মূল: ${escapeHtml(k.radical)}</span>` : ""}
        </div>
      </div>
    </div>

    <!-- LEFT COLUMN EXTRAS: SRS + Radical Family (Step 56 balance) -->
    <div class="aside-extras">
      <!-- SRS Card -->
      ${(() => {
        const srs = (typeof srsInfoForChar === "function") ? srsInfoForChar(k.char) : { isLearned: learned, stage: learned ? 1 : 0 };
        if (!srs.isLearned) {
          return `
            <div class="detail-panel srs-detail-card aside-srs">
              <div class="srs-card-top">
                <span class="srs-status-tag muted"><span class="srs-dot"></span> নতুন কাঞ্জি</span>
                <span class="srs-countdown-tag">${icon("sparkles", 13)} FSRS মেমোরি শুরু করুন</span>
              </div>
              <p class="srs-explanation">
                বৈজ্ঞানিক <strong>Free Spaced Repetition Scheduler (FSRS)</strong> এর মাধ্যমে কাঞ্জিটি শিখুন। এটি নির্দিষ্ট বিরতিতে রিভিশন মনে করিয়ে দিয়ে দীর্ঘমেয়াদি স্মৃতিতে গেঁথে ফেলে।
              </p>
              <div class="srs-action-buttons">
                <button class="btn primary wide" data-action="srs-start" data-char="${k.char}">
                  ${icon("plus", 17)} বৈজ্ঞানিক FSRS-এ যুক্ত করুন
                </button>
              </div>
            </div>`;
        }
        return `
          <div class="detail-panel srs-detail-card active aside-srs">
            <div class="srs-card-top">
              <span class="srs-status-tag ${srs.color || "teal"}"><span class="srs-dot"></span> ${srs.nameBn || srs.name} (ধাপ ${srs.stage}/6)</span>
              <span class="srs-countdown-tag ${srs.isDue ? "due" : ""}">${icon(srs.isDue ? "refresh" : "target", 13)} ${srs.dueText}</span>
            </div>
            <div class="srs-stepper">
              ${[1, 2, 3, 4, 5, 6].map((s) => `
                <div class="srs-step ${s <= srs.stage ? "filled" : ""} ${s === srs.stage ? "current" : ""}"></div>
              `).join("")}
            </div>
            <div class="srs-step-labels">
              <span>শিক্ষানবিস (১–২ দিন)</span>
              <span>গুরু (৫ দিন)</span>
              <span>স্থায়ী (৩০+ দিন)</span>
            </div>
            ${(() => {
              const d = Number(srs.difficulty) || 0;
              const st = Number(srs.stability) || 0;
              if (!st) return "";
              const dPct = Math.round(((d - 1) / 9) * 100);
              const memoryPct = Math.min(100, Math.round((st / 30) * 100));
              return `
                <div class="srs-fsrs-stats">
                  <div class="srs-fsrs-stat">
                    <div class="srs-fsrs-stat-head"><span>স্মৃতি শক্তি</span><span>${memoryPct}%</span></div>
                    <div class="srs-fsrs-bar"><span style="width:${memoryPct}%"></span></div>
                    <small>Stability ${st.toFixed(1)} দিন</small>
                  </div>
                  <div class="srs-fsrs-stat">
                    <div class="srs-fsrs-stat-head"><span>কাঠিন্য</span><span>${dPct}%</span></div>
                    <div class="srs-fsrs-bar warn"><span style="width:${dPct}%"></span></div>
                    <small>Difficulty ${d.toFixed(1)}/১০ ${d >= 7 ? "· কঠিন কাঞ্জি, ঘন ঘন রিভিশন হবে" : ""}</small>
                  </div>
                </div>`;
            })()}
            <p class="srs-explanation">
              <strong>FSRS অ্যালগরিদম</strong> আপনার প্রতিটি উত্তরের ভিত্তিতে পরবর্তী রিভিশনের সময় হিসাব করে। পরবর্তী ব্যবধান: <strong>${srs.intervalText}</strong>। ${srs.isDue ? "এখনই রিভিশন দেওয়ার উপযুক্ত সময়!" : "নির্দিষ্ট সময়ে কুইজ দিয়ে স্মৃতি আরও মজবুত করুন।"}
            </p>
            <div class="srs-action-buttons">
              <button class="btn ${srs.isDue ? "primary" : "tonal"}" data-action="srs-review-single" data-char="${k.char}">
                ${icon("play", 16)} ${srs.isDue ? "এখনই কুইজ রিভিশন দিন" : "অনুশীলন কুইজ"}
              </button>
              <button class="btn ghost icon-only" data-action="srs-reset" data-char="${k.char}" title="FSRS থেকে রিসেট করুন" aria-label="FSRS রিসেট">
                ${icon("trash", 16)}
              </button>
            </div>
          </div>`;
      })()}

      <!-- Radical Family Panel -->
      ${radical ? (() => {
        const pos = getRadicalPosition(radical);
        return `
        <section class="detail-panel radical-panel aside-radical-family">
          <div class="panel-head">
            <span class="eyebrow">Radical family · 部首</span>
            <span class="small muted">#${String(radical.number).padStart(3, "0")}${radical.strokes ? ` · ${strokesText(radical.strokes)}` : ""}</span>
          </div>
          <div class="radical-head">
            <div class="radical-head-glyph-box">
              <span class="radical-head-char" lang="ja" aria-hidden="true">${radical.char}</span>
              ${radical.variant ? `<span class="radical-head-variant-badge" title="কাঞ্জিতে রূপ">${radical.variant}</span>` : ""}
            </div>
            <div class="radical-head-copy">
              <div style="display:flex;align-items:center;gap:var(--space-2);flex-wrap:wrap">
                <strong>${escapeHtml(radical.meaning_bn)}</strong>
                ${radical.meaning_en ? `<span class="muted" style="font-size: var(--font-label)">${escapeHtml(radical.meaning_en)}</span>` : ""}
                ${radical.variant ? `<span class="variant-tag-chip">রূপ: ${radical.variant}</span>` : ""}
                ${pos ? `<span class="bushu-pos-badge pos-${pos.id}">${pos.shortBn}</span>` : `<span class="bushu-pos-badge pos-single">একক</span>`}
              </div>
              <span>${escapeHtml([radical.reading, radical.romaji].filter(Boolean).join(" · "))}${pos ? ` · ${pos.labelBn}` : ""}</span>
            </div>
            <button class="text-link" data-action="open-radicals">All radicals ${icon("arrowRight", 13)}</button>
          </div>
          ${pos ? `<div class="bushu-sheet-note">💡 <strong>অবস্থান টিপ:</strong> এই র‍্যাডিক্যালটি কাঞ্জির <strong>${pos.shortBn}</strong> থাকে (${pos.descBn})।</div>` : ""}
          ${family.length ? `
            <div class="radical-family">
              ${family.map((item) => `<button class="radical-kanji ${item.level}" lang="ja" data-action="open-kanji" data-char="${item.char}" aria-label="${item.char}, ${escapeHtml(primaryMeaning(item))}, JLPT ${item.level}">${item.char}</button>`).join("")}
            </div>` : `<p class="small muted radical-empty-copy">No other kanji in this deck share this radical.</p>`}
        </section>`;
      })() : ""}
    </div>
    </div>

    <div class="sheet-tabs seg-track" role="tablist" aria-label="কাঞ্জি বিস্তারিত ট্যাব">
      <button type="button" class="sheet-tab-btn ${activeTab === "main" ? "active" : ""}" role="tab" aria-selected="${activeTab === "main"}" data-action="sheet-tab" data-tab="main">মূল</button>
      <button type="button" class="sheet-tab-btn ${activeTab === "learn" ? "active" : ""}" role="tab" aria-selected="${activeTab === "learn"}" data-action="sheet-tab" data-tab="learn">শিখুন</button>
      <button type="button" class="sheet-tab-btn ${activeTab === "info" ? "active" : ""}" role="tab" aria-selected="${activeTab === "info"}" data-action="sheet-tab" data-tab="info">তথ্য</button>
    </div>

    <div class="sheet-panels">
    <div class="sheet-tab-panel" data-sheet-panel="main" ${activeTab === "main" ? "" : "hidden"}>
      ${primaryWord ? `
        <section class="detail-panel main-word-panel">
          <div class="panel-head">
            <span class="eyebrow">প্রধান শব্দ · ১টি</span>
            <span class="small muted">পিচ অ্যাকসেন্ট শব্দের পাশে দেখানো হয়েছে</span>
          </div>
          <div class="vocab-list">${vocabRowMarkup(primaryWord, k)}</div>
        </section>` : (!vocab.length && k.example ? `
        <div class="example-card">
          <span class="eyebrow">Example word</span>
          <div class="example-word" lang="ja">${escapeHtml(k.example.word)}<span>${escapeHtml(k.example.reading)}</span></div>
          <p>${escapeHtml(k.example.meaning_bn || k.example.meaning)}</p>
        </div>` : "")}
      ${primaryExample ? `
        <section class="detail-panel main-sentence-panel">
          <div class="panel-head">
            <span class="eyebrow">উদাহরণ বাক্য · ১টি</span>
            ${otherExamples.length > 0 ? `<span class="small muted">আরও ${otherExamples.length}টি উদাহরণ নিচে</span>` : ""}
          </div>
          <div class="sentence-list">${sentenceMarkup(primaryExample)}</div>
        </section>` : ""}
      ${otherVocab.length ? `
        <section class="detail-panel all-vocab-panel">
          <div class="panel-head">
            <span class="eyebrow">অন্যান্য শব্দ · ${otherVocab.length}টি</span>
            <span class="small muted">প্রধান শব্দটি উপরে আলাদাভাবে দেখানো হয়েছে</span>
          </div>
          <div class="vocab-list">${otherVocab.map((v) => vocabRowMarkup(v, k)).join("")}</div>
        </section>` : ""}
    </div>

    <div class="sheet-tab-panel" data-sheet-panel="learn" ${activeTab === "learn" ? "" : "hidden"}>
    <div class="kanji-stage-container" id="kanji-stage-container">
      <div class="kanji-stage" id="kanji-stage">
        <!-- 8-way Japanese calligraphy dashed practice grid -->
        <svg class="stage-grid-bg" viewBox="0 0 109 109" aria-hidden="true">
          <line x1="0" y1="0" x2="109" y2="109" stroke="rgba(var(--white-rgb), 0.04)" stroke-dasharray="2,4" />
          <line x1="109" y1="0" x2="0" y2="109" stroke="rgba(var(--white-rgb), 0.04)" stroke-dasharray="2,4" />
          <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="rgba(var(--white-rgb), 0.11)" stroke-dasharray="3,3" />
          <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="rgba(var(--white-rgb), 0.11)" stroke-dasharray="3,3" />
          <rect x="0.5" y="0.5" width="108" height="108" fill="none" stroke="rgba(var(--white-rgb), 0.1)" rx="8" />
        </svg>

        <!-- Stroke Animation SVG Layer -->
        ${strokePaths.length ? `
          <svg class="stage-stroke-svg" id="stage-stroke-svg" viewBox="0 0 109 109" role="img" aria-label="Stroke order for ${k.char}">
            ${strokePaths.map((d, i) => `
              <path class="stage-stroke-path is-completed" data-stroke="${i + 1}" d="${d}" />
            `).join("")}
            <g class="stage-num-group" id="stage-num-group" style="${(typeof strokeShowNumbers !== 'undefined' && strokeShowNumbers) ? "" : "display:none"}">
              ${strokePaths.map((d, i) => {
                const m = d.match(/^[Mm]\s*([0-9.]+)[,\s]+([0-9.]+)/);
                if (!m) return "";
                const x = parseFloat(m[1]);
                const y = parseFloat(m[2]);
                return `<g class="stage-num-badge" data-num-stroke="${i + 1}"><circle cx="${x}" cy="${y}" r="4.8" /><text x="${x}" y="${y}">${i + 1}</text></g>`;
              }).join("")}
            </g>
          </svg>
        ` : `
          <div class="stage-static-char" id="stage-static-char" lang="ja">${k.char}</div>
        `}
        <canvas class="practice-canvas" id="practice-canvas" style="display:none"></canvas>
      </div>

      <!-- Tabs: Watch Animation vs Large Practice Studio -->
      <div class="stage-toolbar seg-track">
        ${strokePaths.length ? `
          <button class="stage-tab-btn active" data-action="stage-mode-watch" id="tab-watch-btn">
            ${icon("play", 13)} <span>অ্যানিমেশন (Watch)</span>
          </button>
        ` : ""}
        <button class="stage-tab-btn ${strokePaths.length ? "" : "active"}" data-action="stage-mode-draw" id="tab-draw-btn">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
          <span>বড় বোর্ডে লিখুন (Practice)</span>
        </button>
      </div>

      ${strokePaths.length ? `
        <!-- Controls for Watch Mode -->
        <div class="stage-action-bar" id="watch-controls">
          <button class="stage-pill-btn" data-action="stroke-replay" title="পুনরায় শুরু থেকে অ্যানিমেশন দেখুন">${icon("refresh", 13)} Replay</button>
          <button class="stage-pill-btn" data-action="stroke-prev" title="আগের দাগ">${icon("arrowLeft", 13)}</button>
          <button class="stage-pill-btn primary" data-action="stroke-play" id="stage-play-btn">${icon("play", 13)} <span id="stage-play-text">Play</span></button>
          <button class="stage-pill-btn" data-action="stroke-next" title="পরের দাগ">${icon("arrowRight", 13)}</button>
          <button class="stage-pill-btn ${(typeof strokeShowNumbers !== 'undefined' && strokeShowNumbers) ? "active" : ""}" data-action="stroke-toggle-numbers" title="দাগের নম্বর দেখুন">123</button>
        </div>
      ` : ""}

      <!-- Controls for Large Practice Studio Mode -->
      <div class="practice-studio-panel" id="draw-controls" style="${strokePaths.length ? "display:none" : "display:flex"}">
        <div class="practice-coach-banner" id="practice-coach-bar">
          <span class="coach-dot"></span>
          <span id="practice-coach-text">বড় বোর্ডে আঙুল বা মাউস টেনে কাঞ্জিটি লিখুন (দাগ ১/${strokePaths.length || k.strokes || 1})</span>
        </div>

        <div class="stage-action-bar practice-btn-row">
          <button class="stage-pill-btn" data-action="canvas-undo" id="canvas-undo-btn" title="শেষ দাগটি মুছুন (Undo)">
            ↩ আগের দাগ
          </button>
          <button class="stage-pill-btn danger" data-action="canvas-clear" title="পুরো বোর্ড পরিষ্কার করুন">
            ${icon("trash", 13)} সব মুছুন
          </button>
          <button class="stage-pill-btn primary" data-action="canvas-check-strokes" id="canvas-check-btn" title="লেখা দাগগুলো সঠিক স্ট্রোক অর্ডারের সাথে মিলিয়ে দেখুন">
            ${icon("check", 13)} মিলিয়ে দেখুন
          </button>
          <button class="stage-pill-btn active" data-action="canvas-toggle-guide" id="canvas-guide-btn" title="পেছনের ছায়া গাইড অন/অফ">
            ${icon("eye", 13)} গাইড
          </button>
          <button class="stage-pill-btn" data-action="canvas-memory-test" id="canvas-memory-btn" title="গাইড লুকিয়ে না দেখে স্মৃতি থেকে লেখার পরীক্ষা">
            🧠 না দেখে লিখুন
          </button>
          ${strokePaths.length ? `
            <button class="stage-pill-btn ${(typeof strokeShowNumbers !== 'undefined' && strokeShowNumbers) ? "active" : ""}" data-action="stroke-toggle-numbers" title="কোন দাগ আগে দেবেন তার নম্বর">
              123 নম্বর
            </button>
          ` : ""}
          <button class="stage-pill-btn" data-action="canvas-pen-size" id="canvas-pen-btn" title="কলমের পুরুত্ব পরিবর্তন করুন">
            ✒️ মাঝারি
          </button>
          <button class="stage-pill-btn" data-action="canvas-toggle-xl" id="canvas-xl-btn" title="বোর্ড আরও বড় করুন">
            ⛶ আরও বড়
          </button>
        </div>

        <!-- 3-Box Notebook Repetition Strip -->
        <div class="practice-notebook" id="practice-notebook">
          <div class="pn-head">
            <span class="pn-title">📓 ৩ বার লেখার অনুশীলন খাতা ${(state.practicedCounts && state.practicedCounts[k.char]) ? `<span class="pn-total-badge">মোট ${state.practicedCounts[k.char]} বার লিখেছেন</span>` : ""}</span>
            <span class="pn-count" id="pn-rep-count">০ / ৩ বার সম্পন্ন</span>
          </div>
          <div class="pn-slots-row">
            <div class="pn-slot" id="pn-slot-0" data-slot="0">
              <span class="pn-slot-watermark" lang="ja">${k.char}</span>
              <img class="pn-slot-img hidden" id="pn-img-0" alt="Practice 1" />
              <span class="pn-slot-label">১ম বার</span>
            </div>
            <div class="pn-slot" id="pn-slot-1" data-slot="1">
              <span class="pn-slot-watermark" lang="ja">${k.char}</span>
              <img class="pn-slot-img hidden" id="pn-img-1" alt="Practice 2" />
              <span class="pn-slot-label">২য় বার</span>
            </div>
            <div class="pn-slot" id="pn-slot-2" data-slot="2">
              <span class="pn-slot-watermark" lang="ja">${k.char}</span>
              <img class="pn-slot-img hidden" id="pn-img-2" alt="Practice 3" />
              <span class="pn-slot-label">৩য় বার</span>
            </div>
            <button type="button" class="btn primary pn-save-btn" data-action="canvas-save-rep" id="pn-save-btn">
              ${icon("check", 15)} <span>খাতায় তুলুন</span>
            </button>
          </div>
        </div>
      </div>

      <div class="stage-status-line" id="stage-status-line">
        Stroke: <strong id="stroke-step-count">${strokePaths.length || k.strokes}</strong>/${strokePaths.length || k.strokes}
      </div>
    </div>

    <!-- In-Study Quick Language & Script Switcher Bar (Feature 2) -->
    <div class="quick-lang-pill-bar" role="toolbar" aria-label="Language & Display Switcher">
      <span class="qlp-label">👁️ ভিউ:</span>
      <button type="button" class="qlp-pill qlp-size-pill ${displayPrefs().kanjiSize === "xl" ? "is-xl active" : displayPrefs().kanjiSize === "large" || !displayPrefs().kanjiSize ? "active" : ""}" data-action="cycle-kanji-size" title="কাঞ্জি সাইজ পরিবর্তন (ট্যাপ করে বড়/খুব বড় করুন)">
        🔍 ফন্ট: ${displayPrefs().kanjiSize === "xl" ? "খুব বড় (XL)" : displayPrefs().kanjiSize === "normal" ? "স্বাভাবিক" : "বড় (Large)"}
      </button>
      <button type="button" class="qlp-pill ${displayPrefs().ruby !== false ? "active" : ""}" data-action="toggle-pref" data-pref="ruby" title="ফুরিগানা উচ্চারণ অন/অফ">
        🇯🇵 ফুরিগানা
      </button>
      <button type="button" class="qlp-pill ${displayPrefs().bangla !== false ? "active" : ""}" data-action="toggle-pref" data-pref="bangla" title="বাংলা অর্থ অন/অফ">
        🇧🇩 বাংলা
      </button>
      <button type="button" class="qlp-pill ${displayPrefs().english !== false ? "active" : ""}" data-action="toggle-pref" data-pref="english" title="English meaning on/off">
        🇬🇧 EN
      </button>
      <button type="button" class="qlp-pill ${displayPrefs().romaji ? "active" : ""}" data-action="toggle-pref" data-pref="romaji" title="রোমাজি উচ্চারণ অন/অফ">
        🔤 Ro
      </button>
      <button type="button" class="qlp-pill ${displayPrefs().emojiVisuals !== false ? "active" : ""}" data-action="toggle-pref" data-pref="emojiVisuals" title="ইমোজি ও ভিজ্যুয়াল স্মৃতি সূত্র অন/অফ">
        🎨 ভিজ্যুয়াল
      </button>
    </div>

    <!-- Visual Kanji & Emoji Mnemonic Formula Card (Feature 4) -->
    ${(() => {
      const vf = getKanjiVisualFormula(k);
      if (!vf) return "";
      const hasParts = vf.parts && vf.parts.length > 0;
      return `
        <section class="detail-panel kanji-visual-formula-card" aria-label="Kanji Visual Emoji Formula">
          <div class="panel-head">
            <span class="eyebrow">🎨 ভিজ্যুয়াল মেমোরি সূত্র · Visual Emoji Origin</span>
            <span class="badge visual-badge">স্মৃতি ট্রিক</span>
          </div>
          
          <div class="kvf-equation-box">
            ${hasParts ? `
              <div class="kvf-equation-row">
                ${vf.parts.map((p, idx) => `
                  <div class="kvf-part-pill ${byChar[p.char] ? "is-clickable" : ""}" ${byChar[p.char] ? `data-action="open-kanji" data-char="${p.char}" role="button" tabindex="0" title="${p.char} কাঞ্জি শিট দেখুন"` : ""}>
                    <span class="kvf-part-emoji">${p.emoji}</span>
                    <strong class="kvf-part-char" lang="ja">${escapeHtml(p.char)}</strong>
                    <span class="kvf-part-label">${escapeHtml(p.label)}</span>
                  </div>
                  ${idx < vf.parts.length - 1 ? `<span class="kvf-op">+</span>` : ""}
                `).join("")}
                <span class="kvf-op kvf-arrow">➔</span>
                <div class="kvf-result-pill">
                  <span class="kvf-result-emoji">${vf.emoji}</span>
                  <strong class="kvf-result-char" lang="ja">${k.char}</strong>
                  <span class="kvf-result-meaning">${escapeHtml(vf.bnMeaning || vf.enMeaning)}</span>
                </div>
              </div>
            ` : `
              <div class="kvf-solo-row">
                <span class="kvf-solo-emoji">${vf.emoji}</span>
                <div class="kvf-solo-meta">
                  <span class="kvf-solo-char" lang="ja">${k.char}</span>
                  <span class="kvf-solo-meaning">${escapeHtml(vf.bnMeaning || vf.enMeaning)}</span>
                </div>
              </div>
            `}

            ${vf.originStory ? `
              <div class="kvf-story-box">
                <span class="kvf-story-icon">💡</span>
                <p class="kvf-story-text">${escapeHtml(vf.originStory)}</p>
              </div>
            ` : `
              <div class="kvf-story-box kvf-story-auto">
                <span class="kvf-story-icon">💡</span>
                <p class="kvf-story-text">এই কাঞ্জিটি <strong>${escapeHtml(k.radical || "অংশ")}</strong> থেকে গঠিত। ভিজ্যুয়াল সূত্রটি খেয়াল রাখলে কাঞ্জিটি দ্রুত ও আজীবনের জন্য মনে থাকবে।</p>
              </div>
            `}
          </div>
        </section>
      `;
    })()}

    <div class="sheet-quick-toolbar">
      <button type="button" class="sqt-btn primary" data-action="stage-mode-draw">
        ✍️ হাতে লিখে প্র্যাকটিস করুন
      </button>
      <button type="button" class="sqt-btn ${displayPrefs().advancedKanji !== false ? "active" : ""}" data-action="toggle-pref" data-pref="advancedKanji" title="ধ্বনি-সংকেত ও ওকুরিগানা সহায়িকা দেখান বা লুকান">
        ${icon("eye", 13)} <span>অ্যাডভান্সড সহায়িকা: ${displayPrefs().advancedKanji !== false ? "চালু" : "লুকানো"}</span>
      </button>
    </div>
    </div>

    <div class="sheet-tab-panel" data-sheet-panel="info" ${activeTab === "info" ? "" : "hidden"}>
    <details class="advanced-readings" open>
      <summary>সব উচ্চারণ দেখুন (Show all readings)</summary>
      <div class="reading-grid">
      <div class="reading-card">
        <div class="reading-card-head">
          <div class="reading-card-title-row">
            <span>On'yomi (音読み)</span>
            ${allOnTts ? `
              <button type="button" class="reading-head-speak-btn" data-action="speak" data-text="${escapeHtml(allOnTts)}" title="সব On'yomi উচ্চারণ শুনুন" aria-label="Speak all On'yomi">
                ${icon("volume", 13)} <span>শুনুন</span>
              </button>
            ` : ""}
          </div>
          <span class="reading-hint">কাতাকানা · ট্যাপ করলেই উচ্চারণ শোনা যাবে 🔊</span>
        </div>
        <div class="reading-values" lang="ja">${formatOnReadings(onList)}</div>
      </div>
      <div class="reading-card">
        <div class="reading-card-head">
          <div class="reading-card-title-row">
            <span>Kun'yomi (訓読み)</span>
            ${allKunTts ? `
              <button type="button" class="reading-head-speak-btn" data-action="speak" data-text="${escapeHtml(allKunTts)}" title="সব Kun'yomi উচ্চারণ শুনুন" aria-label="Speak all Kun'yomi">
                ${icon("volume", 13)} <span>শুনুন</span>
              </button>
            ` : ""}
          </div>
          <span class="reading-hint">হিরাগানা · ট্যাপ করলেই উচ্চারণ শোনা যাবে 🔊</span>
        </div>
        <div class="reading-values" lang="ja">${formatKunReadings(kunList)}</div>
      </div>
      </div>
    </details>
    <div class="reading-pedagogy-tip">
      ${icon("info", 14)}
      <span><strong>সহজ নিয়ম:</strong> কাঞ্জি যখন অন্য কাঞ্জির সাথে জোড় বাঁধে (যেমন 休日) তখন সাধারণত <strong>On'yomi</strong> হয়; আর কাঞ্জি একা থাকলে বা সাথে ওকুরিগানা (হিরাগানা লেজ) থাকলে <strong>Kun'yomi</strong> হয়। ডটের পরের অংশটি (যেমন <code>.つ</code>) কাঞ্জির বাইরে ওকুরিগানা হিসেবে বসে।</span>
    </div>
    </div>

    <div class="sheet-tab-panel" data-sheet-panel="learn" ${activeTab === "learn" ? "" : "hidden"}>
    <!-- Personal Note & Mnemonic Box (Feature 3) -->
    ${(() => {
      const savedNote = (state.notes && state.notes[k.char]) ? state.notes[k.char] : "";
      return `
        <section class="detail-panel personal-note-panel">
          <div class="panel-head">
            <span class="eyebrow">📝 আমার ব্যক্তিগত নোট ও শর্টকাট ট্রিক · My Note</span>
            ${savedNote ? `<span class="note-saved-pill">✓ সংরক্ষিত</span>` : `<span class="small muted">নিজের ভাষায় মনে রাখার সূত্র লিখুন</span>`}
          </div>
          <div class="personal-note-box">
            <textarea id="kanji-note-input" class="personal-note-textarea" rows="2" placeholder="যেমন: এই কাঞ্জিটি মনে রাখার আমার নিজের ছন্দ বা বাংলা ক্লু...">${escapeHtml(savedNote)}</textarea>
            <div class="personal-note-actions">
              <button type="button" class="btn primary small-btn" data-action="save-kanji-note" data-char="${k.char}">
                ${icon("check", 14)} <span>নোট সেভ করুন</span>
              </button>
              ${savedNote ? `
                <button type="button" class="btn ghost small-btn" data-action="clear-kanji-note" data-char="${k.char}">
                  ${icon("trash", 14)} <span>মুছুন</span>
                </button>
              ` : ""}
            </div>
          </div>
        </section>
      `;
    })()}

    ${k.radicalInfo?.explanationBn ? `
      <p class="radical-note">${escapeHtml(k.radicalInfo.explanationBn)}</p>` : ""}
    </div>

    <div class="sheet-tab-panel" data-sheet-panel="info" ${activeTab === "info" ? "" : "hidden"}>
    <!-- Phonetic Component / Sound Clues (Feature 2) -->
    ${displayPrefs().advancedKanji !== false ? (() => {
      const soundFam = typeof getSoundFamilyForKanji === "function" ? getSoundFamilyForKanji(k) : null;
      if (!soundFam || !soundFam.items || soundFam.items.length < 2) return "";
      return `
        <details class="detail-panel sound-clue-panel collapsible-detail-panel" open>
          <summary class="panel-summary-head">
            <div class="psh-left">
              <span class="eyebrow">🔔 ধ্বনি-সংকেত ও উচ্চারণ সূত্র · Sound Clues (音符)</span>
              <strong>${soundFam.isPhoneticSeries ? `মূল ধ্বনি অংশ: 「${escapeHtml(soundFam.component)}」 ➔ ${escapeHtml(soundFam.reading)}` : `সম-উচ্চারণ পরিবার: 「${escapeHtml(soundFam.reading)}」`}</strong>
            </div>
            <div class="psh-right">
              ${soundFam.tts ? `
                <button type="button" class="reading-head-speak-btn" data-action="speak" data-text="${escapeHtml(soundFam.tts)}" title="এই পরিবারের On'yomi উচ্চারণ শুনুন">
                  ${icon("volume", 13)} <span>${escapeHtml(soundFam.reading)}</span>
                </button>
              ` : ""}
              <span class="psh-chev">${icon("chevron", 15)}</span>
            </div>
          </summary>
          <div class="sound-clue-body">
            <p class="sound-clue-tip">💡 ${escapeHtml(soundFam.tipBn)}</p>
            <div class="sound-family-grid">
              ${soundFam.items.map((item) => {
                const isCur = item.char === k.char;
                const itemOn = (Array.isArray(item.on) && item.on.length) ? item.on.join("・") : soundFam.reading;
                return `
                  <button type="button" class="sf-card ${isCur ? "current" : ""}" data-action="open-kanji" data-char="${item.char}">
                    <span class="sf-lvl ${item.level}">${item.level}</span>
                    <span class="sf-char" lang="ja">${item.char}</span>
                    <span class="sf-on" lang="ja">${escapeHtml(itemOn)}</span>
                    <strong class="sf-meaning">${escapeHtml(primaryMeaning(item))}</strong>
                  </button>
                `;
              }).join("")}
            </div>
            ${soundFam.exceptions && soundFam.exceptions.length ? `
              <div class="sound-family-exceptions" style="margin-top:var(--space-3);padding-top:var(--space-3);border-top:1px dashed var(--line, rgba(var(--white-rgb), 0.16))">
                <p class="small" style="margin:0 0 var(--space-2);color:var(--amber, var(--accent))"><strong>⚠️ ব্যতিক্রম (দাবি করা ধ্বনি মেলে না):</strong></p>
                <div class="sound-family-grid">
                  ${soundFam.exceptions.map((item) => {
                    const isCur = item.char === k.char;
                    const itemOn = (Array.isArray(item.on) && item.on.length) ? item.on.join("・") : "—";
                    return `
                      <button type="button" class="sf-card exception ${isCur ? "current" : ""}" data-action="open-kanji" data-char="${item.char}">
                        <span class="sf-lvl ${item.level}">${item.level}</span>
                        <span class="sf-char" lang="ja">${item.char}</span>
                        <span class="sf-on" lang="ja">${escapeHtml(itemOn)}</span>
                        <strong class="sf-meaning">${escapeHtml(primaryMeaning(item))}</strong>
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>
            ` : ""}
          </div>
        </details>
      `;
    })() : ""}

    ${(() => {
      const lookAlikes = typeof getLookAlikeCharsForKanji === "function" ? getLookAlikeCharsForKanji(k) : [];
      const curGroup = typeof getConfusableGroupForChar === "function" ? getConfusableGroupForChar(k.char) : null;
      if (!lookAlikes.length && !curGroup) return "";
      const compareItems = [...new Set(lookAlikes.filter((ch) => ch !== k.char))].map((ch) => byChar[ch]).filter(Boolean);
      if (!compareItems.length) return "";
      return `
        <section class="detail-panel sheet-lookalike-panel">
          <div class="panel-head">
            <span class="eyebrow">🔍 দেখতে একই রকম কাঞ্জি · Look-Alike Twins</span>
            <button type="button" class="text-link" data-action="open-confusable">সব যমজ কাঞ্জি ${icon("arrowRight", 13)}</button>
          </div>
          <p class="small muted" style="margin:0 0 var(--space-3)">পরীক্ষায় যে কাঞ্জিগুলোর সাথে <strong>「${k.char}」</strong> গুলিয়ে যায় — ট্যাপ করে তুলনা করুন:</p>
          <div class="sheet-lookalike-grid">
            <div class="slk-card current">
              <span class="slk-tag">বর্তমান</span>
              <span class="slk-char" lang="ja">${k.char}</span>
              <strong class="slk-meaning">${escapeHtml(primaryMeaning(k))}</strong>
              <span class="slk-reading" lang="ja">${escapeHtml(readingLine(k) || "—")}</span>
            </div>
            ${compareItems.map((other) => `
              <button type="button" class="slk-card" data-action="open-kanji" data-char="${other.char}">
                <span class="slk-tag">${other.level}</span>
                <span class="slk-char" lang="ja">${other.char}</span>
                <strong class="slk-meaning">${escapeHtml(primaryMeaning(other))}</strong>
                <span class="slk-reading" lang="ja">${escapeHtml(readingLine(other) || "—")}</span>
              </button>
            `).join("")}
          </div>
          ${curGroup && curGroup.tipBn ? `
            <div class="slk-tip">
              <span>💡 <strong>মনে রাখার কৌশল:</strong> ${escapeHtml(curGroup.tipBn)}</span>
            </div>
          ` : ""}
        </section>
      `;
    })()}

    <!-- Okurigana vs Jukugo Mastery Panel (Feature 4) -->
    ${displayPrefs().advancedKanji !== false ? (() => {
      let { okuriganaWords, jukugoWords } = typeof getOkuriganaVsJukugoForKanji === "function" ? getOkuriganaVsJukugoForKanji(k) : { okuriganaWords: [], jukugoWords: [] };
      if (desktopMode) {
        const used = new Set(renderedWordKeys);
        const pick = (arr) => {
          const out = [];
          for (const v of arr) {
            const key = String(v.word || "") + "|" + String(v.reading || "");
            if (!v.word || used.has(key)) continue;
            used.add(key);
            out.push(v);
            if (out.length >= 2) break;
          }
          return out;
        };
        okuriganaWords = pick(okuriganaWords);
        jukugoWords = pick(jukugoWords);
      }
      if (!desktopMode && !okuriganaWords.length && !jukugoWords.length) return "";
      return `
        <details class="detail-panel okurigana-panel collapsible-detail-panel" open>
          <summary class="panel-summary-head">
            <div class="psh-left">
              <span class="eyebrow">🧩 পড়ার ধরন: একা বনাম জোড়ায়</span>
              <strong>একক/হিরাগানা লেজ (Kun) বনাম যৌগিক শব্দ (On)</strong>
            </div>
            <div class="psh-right">
              <span class="small muted">${okuriganaWords.length + jukugoWords.length} শব্দ</span>
              <span class="psh-chev">${icon("chevron", 15)}</span>
            </div>
          </summary>
          <div class="okurigana-mastery-body">
            <div class="okuri-columns">
              <div class="okuri-col kun-col">
                <div class="okuri-col-head">
                  <span class="okuri-badge kun">📘 ওকুরিগানা ও একক রূপ (Kun)</span>
                  <small>হিরাগানা লেজ (রঙিন অংশ) বদলালে ক্রিয়া/বিশেষণের রূপ বদলায়</small>
                </div>
                ${okuriganaWords.length ? `
                  <div class="okuri-word-list">
                    ${okuriganaWords.map((v) => `
                      <div class="okuri-word-item">
                        <div class="owi-main">
                          ${pitchAccentMarkup(v)}<span class="owi-word" lang="ja">${formatOkuriganaHighlight(v.word, k.char)}</span>
                          ${v.reading ? `<span class="owi-reading" lang="ja">${escapeHtml(v.reading)}</span>` : ""}
                        </div>
                        <span class="owi-meaning">${escapeHtml(v.meaning_bn || v.meaning || v.meaningEn || "")}</span>
                        <button type="button" class="speak-btn" data-action="speak" data-text="${escapeHtml(v.tts || v.reading || v.word)}" aria-label="Speak ${escapeHtml(v.word)}">${icon("volume", 14)}</button>
                      </div>
                    `).join("")}
                  </div>
                ` : `<p class="small muted" style="margin:var(--space-2) 0 0">এই কাঞ্জিটি সাধারণত যৌগিক শব্দে (Jukugo) বেশি ব্যবহৃত হয়।</p>`}
              </div>

              <div class="okuri-col on-col">
                <div class="okuri-col-head">
                  <span class="okuri-badge on">📙 জোড়-কাঞ্জি যৌগিক শব্দ (Jukugo)</span>
                  <small>অন্য কাঞ্জির সাথে জোড় বেঁধে নতুন শব্দ ও On'yomi উচ্চারণ তৈরি করে</small>
                </div>
                ${jukugoWords.length ? `
                  <div class="okuri-word-list">
                    ${jukugoWords.map((v) => `
                      <div class="okuri-word-item" style="flex-direction:column;align-items:stretch;gap:var(--space-1)">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:var(--space-2)">
                          <div class="owi-main">
                            ${pitchAccentMarkup(v)}<span class="owi-word" lang="ja">${formatJukugoHighlight(v.word, k.char)}</span>
                            ${v.reading ? `<span class="owi-reading" lang="ja">${escapeHtml(v.reading)}</span>` : ""}
                          </div>
                          <span class="owi-meaning">${escapeHtml(v.meaning_bn || v.meaning || v.meaningEn || "")}</span>
                          <button type="button" class="speak-btn" data-action="speak" data-text="${escapeHtml(v.tts || v.reading || v.word)}" aria-label="Speak ${escapeHtml(v.word)}">${icon("volume", 14)}</button>
                        </div>
                        ${renderJukugoEquationMarkup(v.word, k.char)}
                      </div>
                    `).join("")}
                  </div>
                ` : `<p class="small muted" style="margin:var(--space-2) 0 0">এই কাঞ্জিটি একক বা ওকুরিগানা রূপে বেশি ব্যবহৃত হয়।</p>`}
              </div>
            </div>
          </div>
        </details>
      `;
    })() : ""}

    </div>

    <div class="sheet-tab-panel" data-sheet-panel="learn" ${activeTab === "learn" ? "" : "hidden"}>
    ${(() => {
      // The story text is already shown in the Visual Emoji Formula card (identical
      // originStory + part pills). Only render this standalone section when no
      // formula card exists, otherwise it is pure duplication.
      const hasVf = typeof getKanjiVisualFormula === "function" && !!getKanjiVisualFormula(k);
      if (!k.storyBn || hasVf) return "";
      return `
      <section class="detail-panel">
        <span class="eyebrow">Memory story</span>
        <p class="panel-text">${escapeHtml(k.storyBn)}</p>
        ${k.components?.length ? `
          <div class="component-chips">
            ${k.components.map((part) => {
              const partKanji = typeof byChar !== "undefined" ? byChar[part.char] : null;
              if (partKanji) {
                return `
                  <button type="button" class="component-chip-btn" data-action="open-kanji" data-char="${part.char}" title="${escapeHtml(part.roleBn || '')} (ট্যাপ করে কাঞ্জি দেখুন)">
                    <span class="ccb-char" lang="ja">${escapeHtml(part.char)}</span>
                    <span class="ccb-meaning">${escapeHtml(part.meaning_bn || primaryMeaning(partKanji))}</span>
                    <span class="ccb-lvl ${partKanji.level}">${partKanji.level}</span>
                  </button>
                `;
              }
              return `
                <span class="component-chip-static" title="${escapeHtml(part.roleBn || '')}">
                  <span class="ccb-char" lang="ja">${escapeHtml(part.char)}</span>
                  ${part.meaning_bn ? `<span class="ccb-meaning">${escapeHtml(part.meaning_bn)}</span>` : ""}
                </span>
              `;
            }).join("")}
          </div>` : ""}
      </section>
      `;
    })()}

    ${(() => {
      const derived = typeof getDerivedKanjiForChar === "function" ? getDerivedKanjiForChar(k.char) : [];
      if (!derived || !derived.length) return "";
      const showOpen = derived.length <= 6;
      return `
        <details class="detail-panel derived-family-panel collapsible-detail-panel" ${desktopMode || showOpen ? "open" : ""}>
          <summary class="panel-summary-head">
            <div class="psh-left">
              <span class="eyebrow">🌱 এই কাঞ্জি দিয়ে গঠিত পরিবার · Building Blocks</span>
              <strong>「${k.char}」উপাদান দিয়ে গঠিত আরও ${derived.length}টি কাঞ্জি</strong>
            </div>
            <div class="psh-right">
              <span class="small muted">${derived.length} কাঞ্জি</span>
              <span class="psh-chev">${icon("chevron", 15)}</span>
            </div>
          </summary>
          <div class="derived-family-body">
            <p class="derived-family-tip">
              💡 <strong>মাস্টারি ট্রিক:</strong> <strong>「${k.char}」</strong> উপাদানটি যুক্ত হয়ে নিচের কাঞ্জিগুলো তৈরি হয়েছে — ট্যাপ করে বিস্তারিত দেখুন:
            </p>
            <div class="derived-family-grid">
              ${derived.slice(0, 18).map((item) => `
                <button type="button" class="derived-kanji-card" data-action="open-kanji" data-char="${item.char}" title="${item.char}: ${escapeHtml(primaryMeaning(item))} (JLPT ${item.level})">
                  <span class="dkc-lvl ${item.level}">${item.level}</span>
                  <span class="dkc-char" lang="ja">${item.char}</span>
                  <strong class="dkc-meaning">${escapeHtml(primaryMeaning(item))}</strong>
                </button>
              `).join("")}
            </div>
            ${derived.length > 18 ? `
              <div class="derived-more-row">
                <span class="small muted">...আরও ${derived.length - 18}টি কাঞ্জি এই উপাদান দিয়ে গঠিত</span>
              </div>
            ` : ""}
          </div>
        </details>
      `;
    })()}
    </div>

    <div class="sheet-tab-panel" data-sheet-panel="info" ${activeTab === "info" ? "" : "hidden"}>
    ${otherExamples.length ? `
      <section class="detail-panel">
        <div class="panel-head">
          <span class="eyebrow">অন্যান্য উদাহরণ বাক্য · ${otherExamples.length}টি</span>
          <span class="small muted">প্রধান উদাহরণটি মূল ট্যাবে দেখানো হয়েছে</span>
        </div>
        <div class="sentence-list">${otherExamples.map((ex) => sentenceMarkup(ex)).join("")}</div>
        ${k.usageBn ? `<p class="usage-note" style="margin-top: var(--space-4); padding-top: var(--space-3); border-top: 1px solid var(--border);">${escapeHtml(k.usageBn)}</p>` : ""}
      </section>` : (k.usageBn ? `
      <section class="detail-panel">
        <p class="usage-note">${escapeHtml(k.usageBn)}</p>
      </section>` : "")}

    </div>
    </div>

    <div class="sheet-nav">
      <button class="btn ghost" data-action="open-kanji" data-char="${prev.char}" aria-label="Previous kanji ${prev.char}" title="পূর্ববর্তী কাঞ্জি (← বা J)">
        ${icon("arrowLeft", 16)} ${prev.char} <span class="key-hint" aria-hidden="true">←</span>
      </button>
      <button class="btn ghost" data-action="open-kanji" data-char="${next.char}" aria-label="Next kanji ${next.char}" title="পরবর্তী কাঞ্জি (→ বা K)">
        <span class="key-hint" aria-hidden="true">→</span> ${next.char} ${icon("arrowRight", 16)}
      </button>
    </div>
  `;
}

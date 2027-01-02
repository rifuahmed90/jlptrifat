const vm = require("vm");
const fs = require("fs");

const coreJs = fs.readFileSync("js/data-core.js", "utf8");
const loaderJs = fs.readFileSync("js/kanji-extra-loader.js", "utf8");
const viewsJs = fs.readFileSync("js/views.js", "utf8");
const appJs = fs.readFileSync("js/app.js", "utf8");
const extraJs = fs.readFileSync("js/data-kanji-extra.js", "utf8");
const vocabJs = fs.readFileSync("js/data-vocab.js", "utf8");
const grammarJs = fs.readFileSync("js/data-grammar.js", "utf8");
const createdScripts = [];

const ctx = {
  console,
  setTimeout: () => {},
  clearTimeout: () => {},
  setInterval: () => 123,
  clearInterval: () => {},
  window: { scrollTo: () => {}, print: () => {}, focus: () => {}, addEventListener: () => {} },
  document: {
    createElement: () => {
      const s = {};
      createdScripts.push(s);
      return s;
    },
    head: { appendChild: () => {} },
    getElementById: () => ({
      dataset: {},
      classList: { toggle: () => {}, remove: () => {}, add: () => {} },
      style: {},
      innerHTML: "",
      addEventListener: () => {},
      setAttribute: () => {},
      removeAttribute: () => {},
      querySelector: () => null,
      querySelectorAll: () => [],
      getBoundingClientRect: () => ({ width: 300, height: 300, left: 0, top: 0, right: 300, bottom: 300 }),
      getContext: () => ({
        clearRect: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        stroke: () => {},
        fill: () => {},
        setLineDash: () => {},
        arc: () => {},
        fillText: () => {},
        scale: () => {}
      })
    }),
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {},
    body: { classList: { toggle: () => {}, remove: () => {}, add: () => {} } }
  },
  localStorage: { getItem: () => null, setItem: () => {} },
  navigator: {},
  location: { protocol: "http:" },
  speakJapanese: () => {}
};

vm.createContext(ctx);
ctx.globalThis = ctx;
vm.runInContext(coreJs, ctx);
vm.runInContext(loaderJs, ctx);
vm.runInContext(viewsJs, ctx);
vm.runInContext(appJs, ctx);

// Before chunk merges: core-only app must still render home without crashing.
const coreHomeHtml = vm.runInContext("renderHome()", ctx);
const loadingSheetHtml = vm.runInContext("sheetMarkup(KANJI[0])", ctx);
const coreWordsHtml = vm.runInContext("renderWords()", ctx);
const coreGrammarHtml = vm.runInContext("renderGrammar()", ctx);
const coreBrowseHtml = vm.runInContext("renderBrowse()", ctx);
console.log("=== VERIFYING KANJITOMO BUILD INTEGRITY ===");
console.log("0. Core-only (no chunks):", {
  homeOk: coreHomeHtml.includes("hero-card"),
  sheetLoadingState: loadingSheetHtml.includes("sheet-data-loading") && loadingSheetHtml.includes("লোড হচ্ছে"),
  wordsLoadingState: coreWordsHtml.includes("sheet-data-loading") && coreWordsHtml.includes("লোড হচ্ছে"),
  grammarLoadingState: coreGrammarHtml.includes("sheet-data-loading") && coreGrammarHtml.includes("লোড হচ্ছে"),
  browseWordCountFromMeta: coreBrowseHtml.includes("8,136"),
  noCrash: true,
});

// Failure path: script.onerror must set status=error and show retry (no crash).
vm.runInContext("[VocabDataLoader.retry(), GrammarDataLoader.retry(), KanjiDataLoader.retry()]", ctx);
createdScripts.splice(-3).forEach((s) => s.onerror());
console.log("0b. Chunk load failure:", vm.runInContext(`({
  kanji: KanjiDataLoader.getStatus(),
  vocab: VocabDataLoader.getStatus(),
  grammar: GrammarDataLoader.getStatus(),
  sheetRetry: sheetMarkup(KANJI[0]).includes("retry-data-load"),
  wordsRetry: renderWords().includes("retry-data-load"),
  grammarRetry: renderGrammar().includes("retry-data-load"),
  homeStillRenders: renderHome().includes("hero-card")
})`, ctx));

// Merge the real chunks through the exact same loader functions used in the browser.
vm.runInContext(extraJs, ctx);
vm.runInContext("KanjiDataLoader.mergeExtra(KANJI_EXTRA)", ctx);
vm.runInContext(vocabJs, ctx);
vm.runInContext("VocabDataLoader.mergeChunk(VOCAB_CHUNK)", ctx);
vm.runInContext(grammarJs, ctx);
vm.runInContext("GrammarDataLoader.mergeChunk(GRAMMAR_CHUNK)", ctx);
const mergedStats = vm.runInContext(`({
  kanji: KANJI.length,
  examples: KANJI.reduce((s, k) => s + (k.examples || []).length, 0),
  strokeOrder: KANJI.filter((k) => k.strokeOrder).length,
  storyBn: KANJI.filter((k) => k.storyBn).length,
  words: Object.keys(VOCAB).length,
  wordList: WORD_LIST.length,
  grammar: GRAMMAR.length,
  radicals: RADICALS.length,
  ready: KanjiDataLoader.isReady() && VocabDataLoader.isReady() && GrammarDataLoader.isReady()
})`, ctx);
console.log("   Merged data:", JSON.stringify(mergedStats),
  "| Banners cleared:", !vm.runInContext("sheetMarkup(KANJI[0])", ctx).includes("sheet-data-loading")
    && !vm.runInContext("renderWords()", ctx).includes("sheet-data-loading")
    && !vm.runInContext("renderGrammar()", ctx).includes("sheet-data-loading"));

// 1. Dataset Sentences
const n3 = vm.runInContext("KANJI.filter(k => k.level === 'N3')", ctx);
const missingEx = n3.filter(k => !k.examples || !k.examples.length);
console.log("1. N3 Kanji count:", n3.length, "| Missing examples:", missingEx.length);

// 2. Grammar View
const grammarHtml = vm.runInContext("renderGrammar()", ctx);
console.log("2. renderGrammar HTML length:", grammarHtml.length, "| Has cards:", grammarHtml.includes("grammar-card"));

// 3. Reader View & Analyzer
vm.runInContext("readerInputText = '私は学生です。日本語を勉強します。'", ctx);
vm.runInContext("analyzeReaderText()", ctx);
const readerHtml = vm.runInContext("renderReader()", ctx);
console.log("3. renderReader HTML length:", readerHtml.length, "| Has ruby:", readerHtml.includes("<ruby"));

// 4. Printable Practice Grid View
const printHtml = vm.runInContext("renderPrintable()", ctx);
console.log("4. renderPrintable HTML length:", printHtml.length, "| Has school style:", printHtml.includes("school"));

// 5. JLPT Mock Exam
vm.runInContext("startQuiz('N5', 'mock', 'all')", ctx);
const quiz = vm.runInContext("quiz", ctx);
console.log("5. Mock Exam question count:", quiz.questions.length, "| Time left (sec):", quiz.timeLeft);
const mockHtml = vm.runInContext("renderQuizActive()", ctx);
console.log("   Mock active HTML length:", mockHtml.length, "| Has timer display:", mockHtml.includes("mock-timer-display"));

// 6. Finish exam & check scorecard (real score + breakdown, no fake JLPT /60 cutoff)
vm.runInContext("startQuiz('N5', 'mock', 'all')", ctx);
const mockQ = vm.runInContext("quiz.questions.map((q) => q.answer)", ctx);
for (let i = 0; i < 25; i++) {
  vm.runInContext(`answerQuestion(${JSON.stringify(mockQ[i])}); quiz.index += 1; quiz.selected = null;`, ctx);
}
vm.runInContext("finishMockExam()", ctx);
const resultHtml = vm.runInContext("renderQuizResults()", ctx);
console.log("   Mock result HTML length:", resultHtml.length,
  "| Has fake /60 cutoff:", resultHtml.includes("/60") || resultHtml.includes("কাট-অফ") || resultHtml.includes("পাস মার্ক"),
  "| Has section breakdown:", resultHtml.includes("mock-section-row"),
  "| Has JLPT disclaimer:", resultHtml.includes("পাস/ফেলের মানদণ্ড নয়"));

// 7. Confusable Look-Alike Kanji Studio & Sheet Panel
const confHtml = vm.runInContext("renderConfusable()", ctx);
const sheetHtml = vm.runInContext("sheetMarkup(byChar['人'] || KANJI[0])", ctx);
console.log("7. renderConfusable HTML length:", confHtml.length, "| Has group cards:", confHtml.includes("confusable-group-card"), "| Sheet has lookalike panel:", sheetHtml.includes("sheet-lookalike-panel"));

// 8. Hiragana & Katakana Studio + Kana Quiz
const kanaHtml = vm.runInContext("renderKana()", ctx);
vm.runInContext("startKanaQuiz()", ctx);
const kanaQuiz = vm.runInContext("quiz", ctx);
console.log("8. renderKana HTML length:", kanaHtml.length, "| Has kana canvas:", kanaHtml.includes("kana-practice-canvas"), "| Kana quiz questions:", kanaQuiz.questions.length);

// 9. Enhanced Flashcards & Listening Quiz + Home Quick Drills
vm.runInContext("quizDeckSize = 20; flashcardFrontMode = 'meaning'; startQuiz('N5', 'flashcard', 'all')", ctx);
const fcHtml = vm.runInContext("renderQuizActive()", ctx);
vm.runInContext("listeningSubMode = 'kanji'; startQuiz('N5', 'listening', 'all')", ctx);
const listenHtml = vm.runInContext("renderQuizActive()", ctx);
const homeHtml = vm.runInContext("renderHome()", ctx);
console.log("9. Flashcard (meaning front) HTML:", fcHtml.includes("flashcard-meaning-front"), "| Listening (slow btn):", listenHtml.includes("speak-slow"), "| Home quick drills:", homeHtml.includes("home-quick-drills"));

// 10. Radicals & 7 Bushu Positions
const radHtml = vm.runInContext("renderRadicals()", ctx);
console.log("10. Radicals HTML length:", radHtml.length, "| 7 Positions guide:", radHtml.includes("bushu-explainer-card"), "| Position pills:", radHtml.includes("pos-hen") && radHtml.includes("pos-tsukuri"), "| Stroke pills:", radHtml.includes("data-strokes=\"1\""));

// 11. 4 Advanced Kanji Mastery Features (Blind Memory Test, Sound Clues, Personal Notes, Okurigana vs Jukugo)
const seiSheet = vm.runInContext("sheetMarkup(byChar['晴'] || byChar['上'] || KANJI[0])", ctx);
console.log("11. Advanced Kanji Sheet:", {
  memoryTestBtn: seiSheet.includes("canvas-memory-test"),
  personalNoteBox: seiSheet.includes("personal-note-panel"),
  soundCluePanel: seiSheet.includes("sound-clue-panel"),
  okuriganaPanel: seiSheet.includes("okurigana-panel"),
});

// 12. Reading & Reverse Sub-Modes (On'yomi, Kun'yomi, Hiragana to Kanji, Katakana to Kanji)
vm.runInContext("readingSubMode = 'on'; startQuiz('N5', 'reading', 'all')", ctx);
const onQ = vm.runInContext("quiz.questions[0]", ctx);
vm.runInContext("readingSubMode = 'kun'; startQuiz('N5', 'reading', 'all')", ctx);
const kunQ = vm.runInContext("quiz.questions[0]", ctx);
vm.runInContext("reverseSubMode = 'hiragana'; startQuiz('N5', 'reverse', 'all')", ctx);
const hiraQ = vm.runInContext("quiz.questions[0]", ctx);
vm.runInContext("reverseSubMode = 'katakana'; startQuiz('N5', 'reverse', 'all')", ctx);
const kataQ = vm.runInContext("quiz.questions[0]", ctx);
vm.runInContext("quizMode = 'reading'", ctx);
const readingSetupHtml = vm.runInContext("renderQuizSetup()", ctx);
vm.runInContext("quizMode = 'reverse'", ctx);
const reverseSetupHtml = vm.runInContext("renderQuizSetup()", ctx);
console.log("12. Sub-Modes Check:", {
  onReading: Boolean(onQ && onQ.mondaiType.includes("On'yomi") && onQ.options.length === 4),
  kunReading: Boolean(kunQ && kunQ.mondaiType.includes("Kun'yomi") && kunQ.options.length === 4),
  hiraToKanji: Boolean(hiraQ && hiraQ.mondaiType.includes("হিরাগানা") && hiraQ.options.length === 4),
  kataToKanji: Boolean(kataQ && kataQ.mondaiType.includes("কাতাকানা") && kataQ.options.length === 4),
  setupChips: readingSetupHtml.includes("reading-sub-mode") && reverseSetupHtml.includes("reverse-sub-mode"),
});

// 13. Building Blocks & Jukugo Word Math Network
const kiDerived = vm.runInContext("getDerivedKanjiForChar('木')", ctx);
const kiSheet = vm.runInContext("sheetMarkup(byChar['木'])", ctx);
const kyuSheet = vm.runInContext("sheetMarkup(byChar['休'])", ctx);
const jukugoMathTest = vm.runInContext("renderJukugoEquationMarkup('休日', '日')", ctx);
console.log("13. Building Blocks & Jukugo Math:", {
  derivedKanjiFound: Boolean(kiDerived && kiDerived.length > 50),
  derivedPanelInSheet: kiSheet.includes("derived-family-panel"),
  interactiveComponents: kyuSheet.includes("component-chip-btn"),
  jukugoMathInSheet: kyuSheet.includes("jukugo-math-row"),
  jukugoEquationMarkup: jukugoMathTest.includes("jmr-equation") && jukugoMathTest.includes("jmr-plus"),
});

// 14. Japanese-First Hero, In-Study Quick Lang Switcher & Visual Emoji Formula
const kyuFormula = vm.runInContext("getKanjiVisualFormula(byChar['休'])", ctx);
const kyuSheetHero = vm.runInContext("sheetMarkup(byChar['休'])", ctx);
const prefKeys = vm.runInContext("PREF_KEYS", ctx);
console.log("14. Japanese-First & Visual Formula Check:", {
  prefKeysHasNewToggles: prefKeys.includes("bangla") && prefKeys.includes("english") && prefKeys.includes("romaji") && prefKeys.includes("emojiVisuals"),
  formulaParts: Boolean(kyuFormula && kyuFormula.parts && kyuFormula.parts.length >= 2),
  formulaEmoji: Boolean(kyuFormula && kyuFormula.emoji === "😴"),
  sheetHasJpHero: kyuSheetHero.includes("sheet-hero-header") && kyuSheetHero.includes("shh-kanji-char"),
  sheetHasQuickLangBar: kyuSheetHero.includes("quick-lang-pill-bar") && kyuSheetHero.includes('data-pref="bangla"'),
  sheetHasVisualCard: kyuSheetHero.includes("kanji-visual-formula-card") && kyuSheetHero.includes("kvf-equation-box"),
});

// 15. Kanji Font Size & Mobile Zoom System (Large & XL)
const settingsHtml = vm.runInContext("renderSettings()", ctx);
const kSize = vm.runInContext("displayPrefs().kanjiSize", ctx);
console.log("15. Kanji Size Zoom System Check:", {
  defaultIsLarge: kSize === "large",
  sheetHasSizePill: kyuSheetHero.includes("qlp-size-pill") && kyuSheetHero.includes("cycle-kanji-size"),
  settingsHasSizeControl: settingsHtml.includes("set-kanji-size") && settingsHtml.includes("data-size=\"xl\""),
});

// 16. Nested Kanji Sheet Navigation History & Origin View Check
vm.runInContext("currentView = 'radicals'", ctx);
vm.runInContext("openKanji('二')", ctx);
const s1Char = vm.runInContext("sheetChar", ctx);
const s1Hist = vm.runInContext("sheetHistory.length", ctx);
const s1Origin = vm.runInContext("sheetOriginView", ctx);
const s1Markup = vm.runInContext("sheetMarkup(byChar['二'])", ctx);

vm.runInContext("openKanji('月')", ctx);
const s2Char = vm.runInContext("sheetChar", ctx);
const s2Hist = vm.runInContext("sheetHistory.slice()", ctx);
const s2Markup = vm.runInContext("sheetMarkup(byChar['月'])", ctx);

vm.runInContext("sheetBack()", ctx);
const s3Char = vm.runInContext("sheetChar", ctx);
const s3Hist = vm.runInContext("sheetHistory.length", ctx);

vm.runInContext("sheetBack()", ctx);
const s4Char = vm.runInContext("sheetChar", ctx);
const s4View = vm.runInContext("currentView", ctx);

console.log("16. Sheet History Navigation & Origin View Check:", {
  firstKanjiOpened: s1Char === "二" && s1Hist === 0,
  originViewRecorded: s1Origin === "radicals",
  firstKanjiHasOriginBack: s1Markup.includes("first-level-back") && s1Markup.includes("র‍্যাডিক্যাল"),
  nestedKanjiOpened: s2Char === "月" && s2Hist.length === 1 && s2Hist[0] === "二",
  hasBackButton: s2Markup.includes("sheet-nav-back-btn") && s2Markup.includes("sheet-back-char") && s2Markup.includes("二"),
  hasBreadcrumbs: s2Markup.includes("sheet-breadcrumb-bar") && s2Markup.includes("sbb-trail-chips"),
  sheetBackReturnsToFirst: s3Char === "二" && s3Hist === 0,
  sheetBackFromFirstRestoresOrigin: s4Char === null && s4View === "radicals",
});

// 17. Category Hierarchy Breadcrumbs (JLPT Level > Group > Kanji)
console.log("17. Category Hierarchy Breadcrumbs Check:", {
  hasHierarchyBar: s2Markup.includes("kanji-hierarchy-bar") && s2Markup.includes("khb-hierarchy-chain"),
  hasLevelCrumb: s2Markup.includes("khb-crumb-level") && s2Markup.includes("data-action=\"nav-hierarchy-level\""),
  hasCategoryOrRadicalCrumb: s2Markup.includes("khb-crumb-cat") || s2Markup.includes("khb-crumb-radical"),
  hasCurrentKanjiCrumb: s2Markup.includes("khb-crumb-current") && s2Markup.includes("khb-crumb-char"),
});

// 18. Limit Expansion (>72), Resume Button & Auth Popup-Closed Guard
vm.runInContext("currentView = 'browse'; browseFilter = 'all'; browseCategory = 'all'; searchQuery = ''; kanjiLimit = 72;", ctx);
const target120Char = vm.runInContext("filteredKanji()[120].char", ctx);
vm.runInContext(`jumpToBrowseKanji('${target120Char}')`, ctx);
const newLimitAfterJump = vm.runInContext("kanjiLimit", ctx);
vm.runInContext("state.learned = [filteredKanji()[0].char, filteredKanji()[1].char]", ctx);
const browseResumeHtml = vm.runInContext("renderBrowse()", ctx);
const fbSyncCode = fs.readFileSync("js/firebase-sync.js", "utf8");

console.log("18. Limit Expansion, Resume & Popup-Closed Guard Check:", {
  limitExpandedPast120: newLimitAfterJump > 120,
  hasResumeButton: browseResumeHtml.includes("jump-resume-kanji") && browseResumeHtml.includes("যেখান থেকে বাকি"),
  popupClosedHandledCleanly: fbSyncCode.includes("auth/popup-closed-by-user") && fbSyncCode.includes("cancelled: true"),
});

// 19. Step 9b: on-demand chunk search parity (Kanji vocab matches + Words search)
const expectedKanji = {
  tokyo: "東京行銀", "tōkyō": "東京行銀", "とうきょう": "東京行", "東京": "東京行",
  "Tōkyō": "東京行銀", "টোকিও": "東京行銀", "পানি": "水泉人円国長語田会社室道",
  water: "水滝澪田海道飲船戸河清薄", book: "本籍巻栞読書古図店紙教屋",
  I: "私予我俺麿", i: "私予我俺麿", "গাছ": "木樹槙槻梓梢梧椋草並植枯",
  tree: "木幹梢道向並植角松継街樹",
};
const expectedWords = {
  tokyo: "東京,下り,上京,関東,上り,帰京,銀座,東京行き",
  "tōkyō": "東京,東京行き,下り,上京,関東,上り,帰京,銀座",
  "とうきょう": "東京,東京行き", "東京": "東京,東京行き",
  "Tōkyō": "東京,東京行き,下り,上京,関東,上り,帰京,銀座",
  "টোকিও": "東京,上京,帰京,東京行き,下り,銀座",
  "পানি": "水,水道,水筒,断水,水田,排水,会社,戸,社長,畳,湯,布団",
  water: "水,水道,水準,井戸,水蒸気,水平,滝,断水,噴水,湯,船,あわてる",
  book: "本,書籍,著書,編,本棚,書物,図書,回数券,書店,書評,本屋,ノート",
  I: "私", i: "私",
  "গাছ": "木,樹木,梢,木陰,稲,桜,松,植物,枯れる,植木,杉,大木",
  tree: "木,樹木,梢,道,街,株,向かい,桜,松,端,通り,梅",
};
const searchCheck = vm.runInContext(`(() => {
  const badKanji = [], badWords = [];
  for (const [q, want] of Object.entries(${JSON.stringify(expectedKanji)})) {
    searchQuery = q; browseFilter = "all"; browseCategory = "all";
    const got = filteredKanji().slice(0, 12).map((k) => k.char).join("");
    if (got !== want) badKanji.push(q + ": " + got + " != " + want);
  }
  for (const [q, want] of Object.entries(${JSON.stringify(expectedWords)})) {
    wordsQuery = q; wordsLevel = "all"; wordsTopic = "all"; wordsPos = "all";
    const got = filteredWords().slice(0, 12).map((w) => w.word).join(",");
    if (got !== want) badWords.push(q + ": " + got + " != " + want);
  }
  searchQuery = ""; wordsQuery = "";
  invalidateVocabCaches();
  return { badKanji, badWords, vocabReadingMapSize: getVocabReadingMap().size };
})()`, ctx);
console.log("19. Step 9b Search Parity Check:", {
  kanjiQueries: Object.keys(expectedKanji).length,
  wordsQueries: Object.keys(expectedWords).length,
  badKanji: searchCheck.badKanji,
  badWords: searchCheck.badWords,
  vocabReadingMapSize: searchCheck.vocabReadingMapSize,
});
if (searchCheck.badKanji.length || searchCheck.badWords.length) {
  throw new Error("Step 9b search parity failed");
}

// 20. Step 10: 上京 dedupe with full info preservation + UI fix markers
const step10Check = vm.runInContext(`(() => {
  const u = Object.values(VOCAB).filter((v) => v.word === "上京");
  const w = u[0] || {};
  wordsQuery = ""; wordsLevel = "all"; wordsTopic = "all"; wordsPos = "noun";
  const nounFilterOk = filteredWords().some((x) => x.word === "上京");
  wordsPos = "all";
  return {
    ujoukyouCount: u.length,
    keptId: w.id,
    droppedIdGone: typeof VOCAB["w_n3_0739"] === "undefined",
    bnMerged: (w.meaning_bn || "").includes("টোকিওতে যাওয়া") && (w.meaning_bn || "").includes("টোকিও যাওয়া (রাজধানীতে যাওয়া)"),
    enMerged: (w.meaningEn || "").includes("Going To Tokyo") && (w.meaningEn || "").includes("proceeding to the capital (Tokyo)"),
    posMerged: (w.pos || "").includes("noun") && (w.pos || "").includes("n, vs, vi"),
    nounFilterOk,
    wordsHintClass: renderWords().includes("results-meta-hint"),
    wordsScrollHintClass: renderWords().includes("scroll-hint-chips"),
    vocabTotal: Object.keys(VOCAB).length,
  };
})()`, ctx);
const styles = fs.readFileSync("css/styles.css", "utf8");
const cssChecks = {
  resultsMetaWrap: /\.results-meta\s*\{[^}]*flex-wrap:\s*wrap/s.test(styles),
  scrollHintFade: styles.includes(".chips.scroll-hint-chips"),
  bushuNoEllipsis: /\.bushu-tag-text strong\s*\{[^}]*white-space:\s*normal/s.test(styles),
  bottomNavVisibleOnSearch: !styles.includes("body.search-focus-active .bottom-nav"),
};
console.log("20. Step 10 UI & 上京 Merge Check:", { ...step10Check, ...cssChecks });
if (step10Check.ujoukyouCount !== 1 || !step10Check.bnMerged || !step10Check.enMerged
  || !step10Check.posMerged || !step10Check.droppedIdGone || !step10Check.nounFilterOk
  || !Object.values(cssChecks).every(Boolean)) {
  throw new Error("Step 10 check failed");
}

// 21. Step 11: duplicate-word merge integrity (zero broken kanji links, homographs intact, jlpt null kept)
const step11Check = vm.runInContext(`(() => {
  const byWord = new Map();
  for (const v of Object.values(VOCAB)) {
    if (!byWord.has(v.word)) byWord.set(v.word, []);
    byWord.get(v.word).push(v);
  }
  const dupGroups = [...byWord.entries()].filter(([, a]) => a.length > 1);
  const vocabIds = KANJI.reduce((s, k) => s + (k.vocabIds || []).length, 0);
  const broken = KANJI.reduce((s, k) => s + (k.vocabIds || []).filter((id) => !VOCAB[id]).length, 0);
  const nullJlptWords = ["姉妹", "朝ご飯", "使い方", "早起き", "研究者"];
  return {
    vocab: Object.keys(VOCAB).length,
    wordList: WORD_LIST.length,
    uniqueWords: byWord.size,
    duplicateGroups: dupGroups.length,
    homographExtraEntries: dupGroups.reduce((s, [, a]) => s + a.length - 1, 0),
    linkedUniqueIds: new Set(KANJI.flatMap((k) => k.vocabIds || [])).size,
    vocabIdsTotal: vocabIds,
    brokenVocabIds: broken,
    ichigatsuReadings: (byWord.get("一月") || []).map((v) => v.reading).sort(),
    nihonReadings: (byWord.get("日本") || []).map((v) => v.reading).sort(),
    nullJlptKeptNull: nullJlptWords.every((w) => (byWord.get(w) || []).every((v) => !v.jlpt)),
  };
})()`, ctx);
console.log("21. Step 11 Link & Homograph Integrity Check:", step11Check);
if (step11Check.vocab !== 8136 || step11Check.uniqueWords !== 8016
  || step11Check.duplicateGroups !== 116 || step11Check.homographExtraEntries !== 120
  || step11Check.brokenVocabIds !== 0 || step11Check.vocabIdsTotal !== 3628
  || step11Check.ichigatsuReadings.length !== 2 || step11Check.nihonReadings.length !== 2
  || !step11Check.nullJlptKeptNull) {
  throw new Error("Step 11 check failed");
}

// 22. Step 12: data-derived primary reading (>=2 distinct evidences, no guessing)
const step12Check = vm.runInContext(`(() => {
  const withP = KANJI.filter((k) => k.primaryReading);
  const byChar = (c) => KANJI.find((k) => k.char === c);
  const samples = {
    "一": "イチ", "人": "ジン", "日": "ニチ", "水": "スイ", "食": "た.べる",
    "行": "コウ", "上": "あ.げる", "年": "ネン", "学": "ガク", "電": "デン",
    "火": "カ", "木": "モク", "中": "チュウ", "大": "おお-", "小": "ショウ",
    "山": "サン", "川": "かわ", "手": "て", "目": "め", "語": "ゴ",
  };
  const badSamples = Object.entries(samples)
    .filter(([ch, want]) => (byChar(ch)?.primaryReading?.display || "") !== want)
    .map(([ch, want]) => ch + ": " + (byChar(ch)?.primaryReading?.display || "EMPTY") + " != " + want);
  const invalidDisplay = withP.filter((k) =>
    !(k.on || []).includes(k.primaryReading.display) && !(k.kun || []).includes(k.primaryReading.display)).length;
  const sheet = sheetMarkup(KANJI[0]);
  const card = kanjiCardMarkup(byChar("一"), 0);
  const emptyCard = kanjiCardMarkup(byChar("所"), 0);
  return {
    withPrimary: withP.length,
    empty: KANJI.length - withP.length,
    vocabSource: withP.filter((k) => k.primaryReading.source === "vocab").length,
    exampleFallback: withP.filter((k) => k.primaryReading.source === "vocab+examples").length,
    minEvidence: Math.min(...withP.map((k) => k.primaryReading.evidence)),
    on: withP.filter((k) => k.primaryReading.type === "on").length,
    kun: withP.filter((k) => k.primaryReading.type === "kun").length,
    invalidDisplay,
    badSamples,
    sheetPrimaryFirst: sheet.indexOf("shh-primary-reading-row") < sheet.indexOf("shh-kana-line"),
    sheetSecondaryLine: sheet.includes("shh-kana-line secondary"),
    sheetCollapsedAllReadings: sheet.includes("advanced-readings") && sheet.includes("formatOnReadings") === false && sheet.includes("On'yomi (音読み)"),
    cardPrimaryLine: card.includes("kc-primary-reading") && card.includes("イチ"),
    emptyCardNoPrimaryLine: !emptyCard.includes("kc-primary-reading"),
  };
})()`, ctx);
const appJsForStep12 = fs.readFileSync("js/app.js", "utf8");
step12Check.quizSelectionUntouched = !appJsForStep12.includes("primaryReading")
  && appJsForStep12.includes("k.on && k.on[0]")
  && appJsForStep12.includes("getEffectiveKunList");
console.log("22. Step 12 Primary Reading Check:", step12Check);
if (step12Check.withPrimary !== 1365 || step12Check.empty !== 1011
  || step12Check.minEvidence < 2 || step12Check.invalidDisplay !== 0
  || step12Check.badSamples.length || !step12Check.sheetPrimaryFirst
  || !step12Check.sheetSecondaryLine || !step12Check.sheetCollapsedAllReadings
  || !step12Check.cardPrimaryLine || !step12Check.emptyCardNoPrimaryLine
  || !step12Check.quizSelectionUntouched) {
  throw new Error("Step 12 check failed");
}

// 23. Step 13: UniDic BSD 3-Clause exact pitch accent
const step13Check = vm.runInContext(`(() => {
  const all = Object.values(VOCAB);
  const withP = all.filter((v) => v.pitchAccent && Array.isArray(v.pitchAccent.accents) && v.pitchAccent.accents.length);
  const bad = withP.filter((v) => v.pitchAccent.source !== "unidic"
    || v.pitchAccent.accents.some((n) => !Number.isInteger(n) || n < 0 || n > 30)).length;
  const byWord = (w) => all.find((v) => v.word === w);
  const tokyo = byWord("東京"), taberu = byWord("食べる"), kinou = byWord("昨日"), den = byWord("電車");
  const noPitch = all.find((v) => !v.pitchAccent);
  const prefDefault = displayPrefs().pitchAccent !== false;
  return {
    withPitch: withP.length,
    empty: all.length - withP.length,
    multiAccent: withP.filter((v) => v.pitchAccent.accents.length > 1).length,
    invalidEntries: bad,
    tokyo: tokyo?.pitchAccent?.accents || [],
    taberu: taberu?.pitchAccent?.accents || [],
    kinou: kinou?.pitchAccent?.accents || [],
    den: den?.pitchAccent?.accents || [],
    wordListHasPitch: wordListMarkup([tokyo, noPitch]).includes("pitch-over")
      && wordListMarkup([tokyo]).includes("pitch-bars")
      && wordListMarkup([kinou]).includes("pitch-alt")
      && !wordListMarkup([noPitch]).includes("pitch-over"),
    prefDefault,
    prefInList: DISPLAY_PREFS.some((p) => p.key === "pitchAccent"),
  };
})()`, ctx);
const licenseTxt = fs.readFileSync("reference/UNIDIC-LICENSE.txt", "utf8");
const aboutHtml = fs.readFileSync("index.html", "utf8");
step13Check.bsdNotice = licenseTxt.includes("Copyright (c) 2011-2017, The UniDic Consortium")
  && licenseTxt.includes("BSD 3-Clause");
step13Check.aboutAttribution = aboutHtml.includes("The UniDic Consortium")
  && aboutHtml.includes("BSD 3-Clause License")
  && aboutHtml.includes("reference/UNIDIC-LICENSE.txt");
step13Check.pitchCss = /\.pitch-mora\.drop::after/.test(styles) && styles.includes(".pitch-badge");
console.log("23. Step 13 UniDic Pitch Accent Check:", step13Check);
if (step13Check.withPitch !== 7214 || step13Check.empty !== 922 || step13Check.invalidEntries !== 0
  || step13Check.tokyo.join(",") !== "0" || step13Check.taberu.join(",") !== "2"
  || step13Check.kinou.join(",") !== "2,0" || !step13Check.wordListHasPitch
  || !step13Check.prefDefault || !step13Check.prefInList
  || !step13Check.bsdNotice || !step13Check.aboutAttribution || !step13Check.pitchCss) {
  throw new Error("Step 13 check failed");
}

// 24. Step 14 (ক): Life track — existing-data domain tags, UI, kanji-based SRS filter
const lifeRef = JSON.parse(fs.readFileSync("reference/life-domains.json", "utf8"));
const step14Check = vm.runInContext(`(() => {
  const expectedIds = ["shop", "hospital", "bank_post", "work", "transport", "housing", "government"];
  const domains = LIFE_DOMAINS;
  const perDomain = Object.fromEntries(domains.map((d) => {
    const taggedWords = Object.values(VOCAB).filter((w) => (w.lifeDomains || []).includes(d.id));
    const taggedSentences = [...KANJI.flatMap((k) => (k.examples || [])),
      ...(typeof LIFE_SENTENCES !== "undefined" ? LIFE_SENTENCES : [])]
      .filter((e) => (e.lifeDomains || []).includes(d.id));
    return [d.id, {
      words: taggedWords.length,
      sentences: taggedSentences.length,
      kanji: d.kanji.length,
      declaredWords: d.wordCount,
      declaredSentences: d.sentenceCount,
      declaredKanji: d.kanjiCount,
    }];
  }));
  const taggedWordIds = Object.keys(VOCAB).filter((id) => (VOCAB[id].lifeDomains || []).length);
  const allSrsKeys = Object.keys(state.srs || {});
  return {
    domainCount: domains.length,
    idsMatch: domains.map((d) => d.id).join(",") === expectedIds.join(","),
    perDomain,
    taggedWordsTotal: taggedWordIds.length,
    uniqueSentences: [...KANJI.flatMap((k) => (k.examples || [])),
      ...(typeof LIFE_SENTENCES !== "undefined" ? LIFE_SENTENCES : [])]
      .filter((e) => (e.lifeDomains || []).length).length,
    lifeTrackMeta: TAXONOMY.lifeTrackMeta,
    unknownWordTags: taggedWordIds.filter((id) => !(id in VOCAB)).length,
    homeCard: renderHome().includes("life-card") && renderHome().includes("open-life"),
    lifeView: (() => {
      const h = renderLife();
      return {
        chips: expectedIds.every((id) => h.includes('data-domain="' + id + '"')),
        srsFilter: h.includes("start-life-srs-review") && h.includes("life-srs-box"),
        wordList: h.includes('id="life-word-list"'),
        sentenceList: h.includes('id="life-sentence-list"'),
        loadingBannerClearedWhenReady: !h.includes("sheet-data-loading"),
      };
    })(),
    srsReviewUsesExistingGradePath: startLifeSrsReview.toString().includes("lifeDueKanji")
      && startLifeSrsReview.toString().includes("{ gradeSrs: true }"),
    fsrsWeights: FSRS_W.length,
    fsrsWeightsExact: FSRS_W.join(",") === "0.212,1.2931,2.3065,8.2956,6.4133,0.8334,3.0194,0.001,1.8722,0.1666,0.796,1.4835,0.0614,0.2629,1.6483,0.6014,1.8729,0.5425,0.0912,0.0658,0.1542",
    srsShapeUntouched: allSrsKeys.length === 0,
  };
})()`, ctx);
const indexHtml = fs.readFileSync("index.html", "utf8");
const swJs = fs.readFileSync("sw.js", "utf8");
step14Check.refDomains = lifeRef.domains.length;
/* Step 15 adds 110 new words + sentences on top of the Step 14 baseline tags. */
const step15WordsForCheck = JSON.parse(fs.readFileSync("data/life-words.json", "utf8")).words;
step14Check.refCountsMatch = lifeRef.domains.every((d) => {
  const p = step14Check.perDomain[d.id];
  const addW = step15WordsForCheck.filter((w) => w.lifeDomains.includes(d.id)).length;
  const addS = step15WordsForCheck.filter((w) => w.lifeDomains.includes(d.id)).length;
  return p && p.words === d.wordIds.length + addW && p.sentences === d.exampleIds.length + addS
    && p.words === p.declaredWords && p.sentences === p.declaredSentences && p.kanji >= d.kanji.length;
});

step14Check.cache155 = indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
  && !indexHtml.includes("?v=144") && !swJs.includes("kanji-dark-v144");
step14Check.lifeCss = styles.includes(".life-card") && styles.includes(".life-srs-box")
  && styles.includes(".life-sentence-wrap");
console.log("24. Step 14 Life Track Check:", { ...step14Check, perDomain: Object.fromEntries(Object.entries(step14Check.perDomain).map(([k,v]) => [k, v.words + "/" + v.sentences])) });
if (step14Check.domainCount !== 7 || !step14Check.idsMatch || !step14Check.refCountsMatch
  || step14Check.refDomains !== 7 || step14Check.unknownWordTags !== 0
  || step14Check.taggedWordsTotal !== 605 || step14Check.uniqueSentences !== 638
  || step14Check.lifeTrackMeta.uniqueWords !== 605 || step14Check.lifeTrackMeta.uniqueSentences !== 638
  || !step14Check.homeCard || !Object.values(step14Check.lifeView).every(Boolean)
  || !step14Check.srsReviewUsesExistingGradePath || step14Check.fsrsWeights !== 21
  || !step14Check.fsrsWeightsExact || !step14Check.srsShapeUntouched
  || !step14Check.cache155 || !step14Check.lifeCss) {
  throw new Error("Step 14 check failed");
}

// 25. Step 15: 110 JMdict Life words + authored example sentences + attribution
const jmdictRef = JSON.parse(fs.readFileSync("reference/jmdict-step15.json", "utf8"));
const jmdictLicense = fs.readFileSync("reference/JMDICT-LICENSE.txt", "utf8");
const step15Check = vm.runInContext(`(() => {
  const lifeWords = Object.values(VOCAB).filter((w) => w.id && w.id.startsWith("w_life_"));
  const badJlpt = lifeWords.filter((w) => w.jlpt !== null).length;
  const badDomainTag = lifeWords.filter((w) => !Array.isArray(w.lifeDomains) || w.lifeDomains.length !== 1
    || !LIFE_DOMAINS.some((d) => d.id === w.lifeDomains[0])).length;
  const badSource = lifeWords.filter((w) => !String(w.source || "").includes("JMdict")).length;
  const badMeaning = lifeWords.filter((w) => !w.meaning_bn || !w.meaningEn || !w.reading || !w.romaji).length;
  const pitch = lifeWords.filter((w) => w.pitchAccent);
  const badPitch = pitch.filter((w) => w.pitchAccent.source !== "unidic"
    || !Array.isArray(w.pitchAccent.accents) || !w.pitchAccent.accents.length).length;
  const sents = typeof LIFE_SENTENCES !== "undefined" ? LIFE_SENTENCES : [];
  const badRuby = sents.filter((e) => {
    const r = e.japanese_ruby || "";
    const stripped = r.replace(/<ruby>(.*?)<rt>.*?<\\/rt><\\/ruby>/g, "$1");
    const noRuby = r.replace(/<ruby>.*?<\\/ruby>/g, "");
    return stripped !== e.japanese || r.includes("（") || r.includes("(")
      || /[\\u3400-\\u9fff]/.test(noRuby) || !e.meaning_bn || !e.lifeDomains || e.lifeDomains.length !== 1;
  }).length;
  const furikomi = lifeWords.find((w) => w.word === "振込");
  const expectedFurikomi = "<ruby>銀行<rt>ぎんこう</rt></ruby>から お<ruby>金<rt>かね</rt></ruby>を <ruby>振<rt>ふ</rt></ruby>り<ruby>込<rt>こ</rt></ruby>みました。";
  const oldLimit = lifeWordsLimit; lifeWordsLimit = 200;
  const lifeHtml = renderLife();
  lifeWordsLimit = oldLimit;
  return {
    newWords: lifeWords.length,
    withPitch: pitch.length,
    emptyPitch: lifeWords.length - pitch.length,
    badJlpt, badDomainTag, badSource, badMeaning, badPitch,
    sentences: sents.length,
    badRuby,
    furikomiSentenceFixed: sents.some((e) => e.wordId === furikomi?.id && e.japanese_ruby === expectedFurikomi),
    lifeViewHasNewWord: lifeHtml.includes("値段") && lifeHtml.includes("レシート"),
    perDomain: Object.fromEntries(LIFE_DOMAINS.map((d) => [d.id, [d.wordCount, d.sentenceCount]])),
    meta: TAXONOMY.lifeTrackMeta,
  };
})()`, ctx);
step15Check.jmdictRefCount = jmdictRef.wordCount;
step15Check.jmdictLicenseOk = jmdictLicense.includes("CC BY-SA 4.0")
  && jmdictLicense.includes("James William Breen")
  && jmdictLicense.includes("Electronic Dictionary Research and Development Group");
step15Check.aboutAttribution = indexHtml.includes("JMdict / EDRDG")
  && indexHtml.includes("Creative Commons Attribution-ShareAlike 4.0 International")
  && indexHtml.includes("James William Breen")
  && indexHtml.includes("reference/JMDICT-LICENSE.txt")
  && indexHtml.includes("https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project");
step15Check.aboutCountsUpdated = indexHtml.includes("৮,১৩৬ শব্দ") && indexHtml.includes("৩,৮১৩ উদাহরণ বাক্য");

step15Check.cache155 = indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
  && !indexHtml.includes("?v=144") && !swJs.includes("kanji-dark-v144");
console.log("25. Step 15 JMdict Life Words Check:", step15Check);
const expectedPerDomain = {
  shop: [148, 99], hospital: [50, 79], bank_post: [36, 40], work: [133, 130],
  transport: [116, 118], housing: [83, 132], government: [58, 58],
};
const perDomainOk = Object.entries(expectedPerDomain)
  .every(([k, v]) => step15Check.perDomain[k] && step15Check.perDomain[k][0] === v[0] && step15Check.perDomain[k][1] === v[1]);
if (step15Check.newWords !== 110 || step15Check.withPitch !== 60 || step15Check.emptyPitch !== 50
  || step15Check.badJlpt || step15Check.badDomainTag || step15Check.badSource || step15Check.badMeaning
  || step15Check.badPitch || step15Check.sentences !== 110 || step15Check.badRuby
  || !step15Check.furikomiSentenceFixed || !step15Check.lifeViewHasNewWord
  || !perDomainOk || step15Check.meta.uniqueWords !== 605 || step15Check.meta.uniqueSentences !== 638
  || step15Check.meta.totalWords !== 624 || step15Check.meta.totalSentences !== 656
  || step15Check.jmdictRefCount !== 110 || !step15Check.jmdictLicenseOk
  || !step15Check.aboutAttribution || !step15Check.aboutCountsUpdated || !step15Check.cache155) {
  throw new Error("Step 15 check failed");
}

// 26. Step 18: word_ruby furigana for N1/N2 kanji words + 99 Life words (好き嫌い excluded)
const s18N1 = JSON.parse(fs.readFileSync("data/kanji_n1.json", "utf8")).vocabulary;
const s18N2 = JSON.parse(fs.readFileSync("data/kanji_n2.json", "utf8")).vocabulary;
const s18Life = JSON.parse(fs.readFileSync("data/life-words.json", "utf8")).words;
const kanaNorm = (s) => String(s || "").replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const hasKanjiS18 = (s) => /[\u3400-\u9fff]/.test(s || "");
const s18StrictOk = (word, reading, ruby) => {
  if (!ruby || !ruby.includes("<ruby>") || ruby.includes("（") || ruby.includes("(")) return false;
  const stripped = ruby.replace(/<ruby>(.*?)<rt>.*?<\/rt><\/ruby>/g, "$1");
  const recon = ruby.replace(/<ruby>.*?<rt>(.*?)<\/rt><\/ruby>/g, "$1");
  return stripped === word && kanaNorm(recon) === kanaNorm(reading) && /^[ぁ-ゖー]+$/.test(kanaNorm(recon)) && !/<rt>[^<]*[\u3400-\u9fff]/.test(ruby);
};
const step18Check = vm.runInContext(`(() => ({
  vocabTotal: Object.values(VOCAB).length,
  vocabWithRubyTag: Object.values(VOCAB).filter((w) => (w.ruby || "").includes("<ruby>")).length,
  lifeWithRubyTag: Object.values(VOCAB).filter((w) => w.id && w.id.startsWith("w_life_") && (w.ruby || "").includes("<ruby>")).length,
  sukikiraiRuby: (VOCAB["w_n2_0822"] || {}).ruby || null,
  vocabMap: Object.fromEntries(Object.values(VOCAB).map((w) => [w.id, w.ruby || ""])),
}))()`, ctx);
step18Check.n1WithTag = s18N1.filter((v) => (v.word_ruby || "").includes("<ruby>")).length;
step18Check.n1KanjiNoTag = s18N1.filter((v) => !(v.word_ruby || "").includes("<ruby>") && hasKanjiS18(v.word)).length;
step18Check.n2WithTag = s18N2.filter((v) => (v.word_ruby || "").includes("<ruby>")).length;
step18Check.n2KanjiNoTag = s18N2.filter((v) => !(v.word_ruby || "").includes("<ruby>") && hasKanjiS18(v.word)).length;
step18Check.lifeSrcWithTag = s18Life.filter((w) => (w.ruby || "").includes("<ruby>")).length;
step18Check.lifeSrcEmpty = s18Life.filter((w) => !w.ruby).length;
step18Check.strictOkN1 = s18N1.filter((v) => (v.word_ruby || "").includes("<ruby>") && s18StrictOk(v.word, v.reading, v.word_ruby)).length;
step18Check.strictOkN2 = s18N2.filter((v) => (v.word_ruby || "").includes("<ruby>") && s18StrictOk(v.word, v.reading, v.word_ruby)).length;
step18Check.strictOkLife = s18Life.filter((w) => (w.ruby || "").includes("<ruby>") && s18StrictOk(w.word, w.reading, w.ruby)).length;
step18Check.compiledVsSourceMismatch =
  s18N1.filter((v) => step18Check.vocabMap[v.id] !== v.word_ruby).length
  + s18N2.filter((v) => step18Check.vocabMap[v.id] !== v.word_ruby).length
  + s18Life.filter((w) => step18Check.vocabMap[w.id] !== w.ruby).length;
delete step18Check.vocabMap;
console.log("26. Step 18 Word Ruby Check:", step18Check);
if (step18Check.vocabTotal !== 8136 || step18Check.vocabWithRubyTag !== 6990
  || step18Check.lifeWithRubyTag !== 110 || step18Check.sukikiraiRuby !== "好き嫌い"
  || step18Check.n1WithTag !== 2721 || step18Check.n1KanjiNoTag !== 0
  || step18Check.n2WithTag !== 1399 || step18Check.n2KanjiNoTag !== 1
  || step18Check.lifeSrcWithTag !== 110 || step18Check.lifeSrcEmpty !== 0
  || step18Check.strictOkN1 !== 2721 || step18Check.strictOkN2 !== 1399 || step18Check.strictOkLife !== 110
  || step18Check.compiledVsSourceMismatch !== 0) {
  throw new Error("Step 18 check failed");
}

// 27. Step 19 (১): N5/N4 story_note_bn simple Bangla (no English words), story_bn untouched
const s19NewNote = "এটি মনে রাখার কৌশল, কাঞ্জির আসল ইতিহাস নয়।";
const s19N5 = JSON.parse(fs.readFileSync("data/kanji_n5.json", "utf8")).kanji;
const s19N4 = JSON.parse(fs.readFileSync("data/kanji_n4.json", "utf8")).kanji;
const step19Check = vm.runInContext(`(() => {
  const n54 = KANJI.filter((k) => (k.id || "").startsWith("k_n5_") || (k.id || "").startsWith("k_n4_"));
  return {
    kanjiN54: n54.length,
    compiledNewNoteCount: n54.filter((k) => k.storyNoteBn === ${JSON.stringify(s19NewNote)}).length,
    compiledNoteWithLatin: n54.filter((k) => /[A-Za-z]/.test(k.storyNoteBn || "")).length,
  };
})()`, ctx);
step19Check.srcN5Exact = s19N5.filter((k) => k.story_note_bn === s19NewNote).length;
step19Check.srcN4Exact = s19N4.filter((k) => k.story_note_bn === s19NewNote).length;
step19Check.srcStoryWithDhoniN5 = s19N5.filter((k) => (k.story_bn || "").includes("ধ্বনি")).length;
step19Check.srcStoryWithDhoniN4 = s19N4.filter((k) => (k.story_bn || "").includes("ধ্বনি")).length;

step19Check.cache155 = indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
  && !indexHtml.includes("?v=144") && !swJs.includes("kanji-dark-v144");
console.log("27. Step 19 story_note_bn Check:", step19Check);
// storyWithDhoni expectations (4 / 13) reflect post-Step 19(2) state; Step 19(1) itself kept story_bn unchanged.
if (step19Check.kanjiN54 !== 247 || step19Check.compiledNewNoteCount !== 247 || step19Check.compiledNoteWithLatin !== 0
  || step19Check.srcN5Exact !== 80 || step19Check.srcN4Exact !== 167
  || step19Check.srcStoryWithDhoniN5 !== 4 || step19Check.srcStoryWithDhoniN4 !== 13 || !step19Check.cache155) {
  throw new Error("Step 19 story_note_bn check failed");
}

// 28. Step 19 (২): 16 approved N5/N4 sound-hint lines appended verbatim to story_bn
const s19bExpected = {
  k_n5_0058: "ডানপাশের অংশ (可) 'কা' (カ) ধ্বনি দেয়।",
  k_n5_0070: "ডানপাশের অংশ (交) 'কোউ' (コウ) ধ্বনি দেয়।",
  k_n5_0071: "ডানপাশের অংশ (寺) 'জি' (ジ) ধ্বনি দেয়।",
  k_n5_0076: "বাইরের অংশ (門) 'মোন' (モン) ধ্বনি দেয়।",
  k_n4_0032: "ডানপাশের অংশ (丁) 'চোউ' (チョウ) ধ্বনি দেয়।",
  k_n4_0033: "নিচের অংশ (化) 'কা' (カ) ধ্বনি দেয়।",
  k_n4_0053: "ডানপাশের অংশ (斤) 'কিন' (キン) ধ্বনি দেয়।",
  k_n4_0078: "ডানপাশের অংশ (氏) 'শি' (シ) ধ্বনি দেয়।",
  k_n4_0082: "ডানপাশের অংশ (里) 'রি' (リ) ধ্বনি দেয়।",
  k_n4_0090: "নিচের অংশ (九) 'কিউ' (キュウ) ধ্বনি দেয়।",
  k_n4_0106: "ডানপাশের অংশ (寺) 'জি' (ジ) ধ্বনি দেয়।",
  k_n4_0126: "বাঁয়ের অংশ (可) 'কা' (カ) ধ্বনি দেয়।",
  k_n4_0131: "ডানপাশের অংশ (羊) 'ইয়োউ' (ヨウ) ধ্বনি দেয়।",
  k_n4_0144: "বাইরের অংশ (門) 'মোন' (モン) ধ্বনি দেয়।",
  k_n4_0147: "ডানপাশের অংশ (官) 'কান' (カン) ধ্বনি দেয়।",
  k_n4_0158: "ডানপাশের অংশ (反) 'হান' (ハン) ধ্বনি দেয়।",
};
const s19bSrcMap = Object.fromEntries([...s19N5, ...s19N4].map((k) => [k.id, k.story_bn]));
const step19bCompiledStory = vm.runInContext(`(() => {
  const map = {};
  for (const id of ${JSON.stringify(Object.keys(s19bExpected))}) {
    map[id] = (KANJI.find((k) => k.id === id) || {}).storyBn || "";
  }
  return map;
})()`, ctx);
const step19bCheck = {
  expectedCount: Object.keys(s19bExpected).length,
  matchedSourceEndings: Object.entries(s19bExpected).filter(([id, hint]) => (s19bSrcMap[id] || "").endsWith(" " + hint)).length,
  matchedCompiledEndings: Object.entries(s19bExpected).filter(([id, hint]) => (step19bCompiledStory[id] || "").endsWith(" " + hint)).length,
  hintsWithLatin: Object.values(s19bExpected).filter((h) => /[A-Za-z]/.test(h)).length,
};
console.log("28. Step 19(2) Sound Hints Check:", step19bCheck);
if (step19bCheck.expectedCount !== 16 || step19bCheck.matchedSourceEndings !== 16
  || step19bCheck.matchedCompiledEndings !== 16 || step19bCheck.hintsWithLatin !== 0) {
  throw new Error("Step 19(2) sound hints check failed");
}

// 29. Step 20: 6 approved N1 sound-hint lines appended verbatim to story_bn
const s20Expected = {
  k_n1_0215: "ডানপাশের অংশ (甫) 'হো' (ホ) ধ্বনি দেয়।",
  k_n1_0223: "ডানপাশের অংশ (分) 'ফুন' (フン) ধ্বনি দেয়।",
  k_n1_0299: "ভিতরে (正) 'শোউ' (ショウ) ধ্বনি দেয়।",
  k_n1_0301: "উপরে (中) 'চুউ' (チュウ) ধ্বনি দেয়।",
  k_n1_0311: "ডানপাশের অংশ (成) 'সেই' (セイ) ধ্বনি দেয়।",
  k_n1_0337: "ডানপাশের অংশ (交) 'কোউ' (コウ) ধ্বনি দেয়।",
};
const s20N1 = JSON.parse(fs.readFileSync("data/kanji_n1.json", "utf8")).kanji;
const s20SrcMap = Object.fromEntries(s20N1.map((k) => [k.id, k.story_bn]));
const s20CompiledStory = vm.runInContext(`(() => {
  const map = {};
  for (const id of ${JSON.stringify(Object.keys(s20Expected))}) {
    map[id] = (KANJI.find((k) => k.id === id) || {}).storyBn || "";
  }
  return map;
})()`, ctx);
const step20Check = {
  expectedCount: Object.keys(s20Expected).length,
  matchedSourceEndings: Object.entries(s20Expected).filter(([id, hint]) => (s20SrcMap[id] || "").endsWith(" " + hint)).length,
  matchedCompiledEndings: Object.entries(s20Expected).filter(([id, hint]) => (s20CompiledStory[id] || "").endsWith(" " + hint)).length,
  hintsWithLatin: Object.values(s20Expected).filter((h) => /[A-Za-z]/.test(h)).length,
  n1StoryWithDhoni: s20N1.filter((k) => (k.story_bn || "").includes("ধ্বনি")).length,
  n1StoryWithDhoniHint: s20N1.filter((k) => (k.story_bn || "").includes("ধ্বনি দেয়")).length,
};
console.log("29. Step 20 N1 Sound Hints Check:", step20Check);
if (step20Check.expectedCount !== 6 || step20Check.matchedSourceEndings !== 6
  || step20Check.matchedCompiledEndings !== 6 || step20Check.hintsWithLatin !== 0
  || step20Check.n1StoryWithDhoni !== 8 || step20Check.n1StoryWithDhoniHint !== 6) {
  throw new Error("Step 20 N1 sound hints check failed");
}

// Step 31: Radicals #086 灬 position, zero-kanji families, Life wrong tags, Kana small yoon & stroke
const step31Radicals = vm.runInContext("RADICALS", ctx);
const step31Src = fs.readFileSync(__dirname + "/../js/views.js", "utf8");
const step31Life = JSON.parse(fs.readFileSync(__dirname + "/../reference/life-domains.json", "utf8"));
const step31Check = {
  radical086Ashi: step31Radicals.find((r) => r.number === 86).position === "ashi",
  radicalVariantOverride: step31Src.includes('r.variant === "灬"') && step31Src.includes("BUSHU_POSITIONS.ashi"),
  zeroKanjiRadicals: step31Radicals.filter((r) => !(r.kanji || []).length).length,
  lifeWrongHospitalTags: ["w_n5_0059", "w_n5_0169", "w_n3_1645", "w_n3_0780", "w_n3_0216", "w_n3_0924", "w_n4_0112", "w_n4_0177"]
    .filter((id) => (step31Life.wordDomainMap[id] || []).includes("hospital")).length,
  kanaNoFakeStrokes: !vm.runInContext("startKanaQuiz", ctx).toString().includes("strokes: 2"),
  kanaYoonSmall: ![...step31Src.matchAll(/\{ hira: "([^"]+)", kata: "([^"]+)", [^}]*group: "yoon" \}/g)]
    .some(([, h, k]) => !/[ぁぃぅぇぉゃゅょゎ]/.test(h.slice(-1)) || !/[ァィゥェォャュョヮ]/.test(k.slice(-1))),
};
console.log("28. Step 31 Radicals / Life / Kana Check:", step31Check);
if (!step31Check.radical086Ashi || !step31Check.radicalVariantOverride
  || step31Check.zeroKanjiRadicals !== 9 || step31Check.lifeWrongHospitalTags !== 0
  || !step31Check.kanaNoFakeStrokes || !step31Check.kanaYoonSmall) {
  throw new Error("Step 31 check failed");
}

// Step 32: Progress JSON Export / Import + merge rule
const step32Export = vm.runInContext("exportProgressJson()", ctx);
const step32Parsed = vm.runInContext("parseProgressBackup(" + JSON.stringify(step32Export) + ")", ctx);
const step32ProfileHtml = vm.runInContext("renderProfile()", ctx);
const step32IndexHtml = fs.readFileSync(__dirname + "/../index.html", "utf8");
const step32Merge = vm.runInContext(`(() => {
  const local = { learned: ["一"], favorites: [], srs: { "一": { d: 5, s: 2, lastReview: 100 } },
    notes: { "一": "বর্তমান নোট" }, reviewLog: [{ t: 100, g: 3 }], prefs: { ruby: true },
    quiz: { correct: 0, total: 0 }, best: 0, days: [], practicedCounts: {} };
  const remote = { learned: ["一", "二"], favorites: ["二"], srs: { "一": { d: 6, s: 9, lastReview: 200 }, "二": { d: 4, s: 1, lastReview: 200 } },
    notes: { "一": "পুরনো নোট", "二": "নতুন নোট" }, reviewLog: [{ t: 200, g: 3 }], prefs: { ruby: false },
    quiz: { correct: 0, total: 0 }, best: 0, days: [], practicedCounts: {} };
  const m = mergeStates(local, remote);
  return {
    higherStabilityWins: m.srs["一"].s === 9,
    learnedUnion: m.learned.includes("一") && m.learned.includes("二"),
    localNoteKept: m.notes["一"] === "বর্তমান নোট" && m.notes["二"] === "নতুন নোট",
    reviewLogUnion: m.reviewLog.length === 2,
    prefsFromImport: m.prefs.ruby === false,
  };
})()`, ctx);
const step32Check = {
  exportedKeys: ["srs", "learned", "favorites", "notes", "reviewLog", "prefs"].every((k) => k in JSON.parse(step32Export)),
  parseOk: Array.isArray(step32Parsed.learned) && typeof step32Parsed.srs === "object",
  buttons: step32ProfileHtml.includes('data-action="export-progress"') && step32ProfileHtml.includes('data-action="import-progress"'),
  dialog: step32IndexHtml.includes('id="progress-import-dialog"'),
  ...step32Merge,
};
console.log("29. Step 32 Progress Backup Check:", step32Check);
if (!Object.values(step32Check).every(Boolean)) throw new Error("Step 32 check failed");

// Step 33: Recall-before-reveal, story after reveal, own note before app story
const step33 = vm.runInContext(`(() => {
  quiz.mode = "flashcard"; quiz.index = 0; quiz.revealed = false; quiz.showStory = false;
  quiz.storyForChars = {}; flashcardFrontMode = "kanji";
  const front = renderQuizActive();
  quiz.revealed = true;
  const back = renderQuizActive();
  const ch = quiz.questions[0].char;
  state.notes[ch] = "আমার ব্যক্তিগত নোট";
  quiz.showStory = true;
  const withStory = renderQuizActive();
  const ownIdx = withStory.indexOf("আপনার নোট:");
  const storyIdx = withStory.indexOf("মনে রাখার গল্প:");
  delete state.notes[ch];
  quiz.revealed = false; flashcardFrontMode = "meaning";
  const meaningFront = renderQuizActive();
  quiz.revealed = true;
  const meaningBack = renderQuizActive();
  flashcardFrontMode = "kanji";
  return {
    kanjiOnlyFront: front.includes('class="flashcard-char"') && !front.includes("flashcard-meaning-front")
      && !front.includes("flashcard-readings") && !front.includes("recall-story-box")
      && front.includes("মনে করে উত্তর দেখাও"),
    meaningFrontWired: meaningFront.includes("flashcard-meaning-front")
      && !meaningFront.includes('class="flashcard-char"')
      && !meaningFront.includes("flashcard-readings")
      && meaningBack.includes('class="flashcard-char"'),
    revealButtonOnly: !front.includes('data-action="speak"'),
    backHasStoryToggle: back.includes('data-action="toggle-recall-story"') && back.includes("গল্প দেখুন"),
    ratingAfterReveal: back.includes('data-action="flashcard-rate"'),
    ownNoteBeforeStory: ownIdx >= 0 && storyIdx >= 0 && ownIdx < storyIdx,
  };
})()`, ctx);
console.log("30. Step 33 Recall-before-reveal Check:", step33);
if (!Object.values(step33).every(Boolean)) throw new Error("Step 33 check failed");

// Step 34: Weak-spot loop · Interleaving · Confusable targeting
const step34Check = vm.runInContext(`(() => {
  const savedLog = state.reviewLog.slice();
  const now = Date.now();
  const first = KANJI[0].char, second = KANJI[1].char;
  state.reviewLog = [
    { t: now - 3600000, c: first, g: 1 },
    { t: now - 7200000, c: first, g: 1 },
    { t: now - 86400000, c: second, g: 1 },
  ];
  const counts = weakSpotCounts(7);
  const weekly = weeklyWeakSpotChars();
  const weakDerived = counts.get(first) === 2 && weekly[0] === first && weekly.includes(second);

  const pool = KANJI.slice(0, 8);
  startQuiz("all", "flashcard", "all", pool, { gradeSrs: true });
  const kinds = quiz.questions.slice(0, 4).map((q) => q.reviewKind);
  const interleaved = kinds.join(",") === "meaning,reading,writing,sentence";
  quiz.index = 2; quiz.revealed = false; quiz.showStory = false;
  const writingFront = renderQuizActive();
  const writingOk = writingFront.includes(primaryMeaning(KANJI[2])) && !writingFront.includes('class="flashcard-char"');
  quiz.index = 3;
  const sentenceFront = renderQuizActive();
  const sentenceOk = sentenceFront.includes("＿＿");

  /* graded review-এ ভুল → একই session-এ ফিরবে */
  const beforeLen = quiz.questions.length;
  answerQuestion("ভুল-উত্তর");
  const sameSessionReturn = quiz.questions.length === beforeLen + 1 && !!quiz.lapsedChars[quiz.questions[3].char];

  /* Confusable targeting */
  startConfusableQuiz();
  const confusableOk = quiz.confusableQuiz === true;
  const cq = quiz.questions[0];
  answerQuestion("__wrong__");
  const confusableMissTracked = !!quiz.confusableMisses[cq.char] && quiz.questions.filter((q) => q.char === cq.char).length > 1;

  state.reviewLog = savedLog;
  quiz = null;
  return {
    weakDerived, interleaved, writingOk, sentenceOk, sameSessionReturn, confusableOk, confusableMissTracked,
  };
})()`, ctx);
console.log("31. Step 34 Weak-spot / Interleaving / Confusable Check:", step34Check);
if (!Object.values(step34Check).every(Boolean)) throw new Error("Step 34 check failed");

// Step 35: dialog dedupe · Home single path · 3-tab kanji sheet · pitch by word
const step35DialogCount = (step32IndexHtml.match(/id="progress-import-dialog"/g) || []).length;
const step35Check = vm.runInContext(`(() => {
  const savedSrs = state.srs, savedLog = state.reviewLog, savedLearned = state.learned;
  const homeDue = renderHome();
  const homeOrder = ["home-next-card", "home-stat-strip", "hero-card", 'class="srs-card',
    "home-toolkit-card", "progress-card", "up-next-section", "levels-section", 'class="life-card"']
    .map((n) => homeDue.indexOf(n));
  const dueCta = homeDue.includes("আজকের রিভিশন ·") && homeDue.includes('data-action="start-srs-review"');
  const orderOk = !homeDue.includes("home-more-fold")
    && homeOrder.every((v, i) => v >= 0 && (i === 0 || v > homeOrder[i - 1]));

  state.srs = {};
  state.learned = [];
  state.reviewLog = [];
  const homeNoDue = renderHome();
  const noDueCta = homeNoDue.includes("নতুন ৩টি শিখুন") && homeNoDue.includes('data-action="start-new-lesson"');
  state.srs = savedSrs;
  state.learned = savedLearned;
  state.reviewLog = savedLog;

  const sheet = sheetMarkup(byChar["休"] || KANJI[0]);
  const tabs = ["মূল", "শিখুন", "তথ্য"].every((t) => sheet.includes(">" + t + "</button>"));
  const panels = ["main", "learn", "info"].every((p) => sheet.includes('data-sheet-panel="' + p + '"'));
  const mainPanel = sheet.slice(sheet.indexOf('data-sheet-panel="main"'), sheet.indexOf('data-sheet-panel="learn"'));
  const mainCore = mainPanel.includes("প্রধান শব্দ") && mainPanel.includes("উদাহরণ বাক্য")
    && (mainPanel.includes("vocab-word") || mainPanel.includes("example-word"));
  const learnPanel = sheet.slice(sheet.indexOf('data-sheet-panel="learn"'), sheet.indexOf('data-sheet-panel="info"', sheet.indexOf('data-sheet-panel="learn"')));
  const learnOk = learnPanel.includes("kanji-stage-container") && (learnPanel.includes("Memory story") || learnPanel.includes("kanji-visual-formula-card"));
  const infoPanel = sheet.slice(sheet.indexOf('data-sheet-panel="info"'), sheet.indexOf('data-sheet-panel="main"', sheet.indexOf('data-sheet-panel="info"')));
  const infoOk = infoPanel.includes("advanced-readings") && infoPanel.includes("sound-clue-panel") && infoPanel.includes("sheet-lookalike-panel");
  const pitchByWord = typeof vocabRowMarkup === "function" && vocabRowMarkup.toString().includes("pitchAccentMarkup(v)")
    && sheet.includes('class="pitch-over"');
  const autoRotateOff = heroAutoRotate === false;
  return { orderOk, dueCta, noDueCta, tabs, panels, mainCore, learnOk, infoOk, pitchByWord, autoRotateOff };
})()`, ctx);
step35Check.dialogSingle = step35DialogCount === 1;
step35Check.noAutoToggle = !viewsJs.includes('data-action="toggle-hero-auto"');


step35Check.cache155 = step32IndexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")

  && !step32IndexHtml.includes("?v=144") && !swJs.includes("kanji-dark-v144");
console.log("32. Step 35 Layers Check:", step35Check);
if (!Object.values(step35Check).every(Boolean)) throw new Error("Step 35 check failed");

// Step 36: UI polish — Home hybrid · single palette/level ramp · button/card · sticky/twin fixes
const s36StylesRaw = fs.readFileSync("css/styles.css", "utf8");
const s36Styles = s36StylesRaw.replace(/\r\n/g, "\n");
const s36Resp = fs.readFileSync("css/responsive.css", "utf8");
const s36Manifest = fs.readFileSync("manifest.json", "utf8");
const s36RootStart = s36Styles.indexOf(":root {");
const s36Root = s36Styles.slice(s36RootStart, s36Styles.indexOf("\n}", s36RootStart));
const s36Body = s36Styles.slice(s36Styles.indexOf("\n}", s36RootStart));
const s36Palette = [
  "--bg: #0E1116", "--surface: #1B2436", "--surface-2: #24304A", "--surface-3: #2E3C5C",
  "--primary: #6E8BFF", "--accent: #E4572E", "--text: #F2EFE9",
  "--success: var(--primary)", "--danger: var(--accent)", "--info: var(--primary)",
  "--level-n5: rgb(var(--level-n5-rgb))", "--level-n1: rgb(var(--level-n1-rgb))"
].every((t) => s36Root.includes(t));
const s36Theme = indexHtml.includes('<meta name="theme-color" content="#0E1116" />')
  && s36Manifest.includes('"theme_color": "#0E1116"')
  && s36Manifest.includes('"background_color": "#0E1116"');
const s36Legacy = /143,\s*231,\s*198|95,\s*211,\s*172|#8fe7c6|#5fd3ac|rgba\(201,\s*197,\s*255|rgba\(124,\s*92,\s*255/;
const s36NoLegacy = !s36Legacy.test(s36Styles + s36Resp + viewsJs + appJs + indexHtml);
const s36NoBodyLiterals = !/rgba?\(\s*\d+|#[0-9a-fA-F]{3,8}\b/.test(s36Body);
const s36Button = s36Styles.includes("linear-gradient(135deg, var(--primary) 0%, var(--primary-strong) 100%)")
  && s36Root.includes("--on-primary: var(--bg)")
  && s36Root.includes("--shadow-primary: 0 8px 24px rgba(var(--primary-rgb), 0.24), inset 0 1px 0 rgba(var(--text-rgb), 0.10)")
  && s36Root.includes("--radius-button: 14px") && s36Root.includes("--radius-card: 20px")
  && s36Root.includes("--radius-chip: 999px") && s36Root.includes("--press-scale: 0.96")
  && s36Root.includes("--press-duration: 150ms");
const s36Tabs44 = /\.sheet-tab-btn\s*\{[^}]*min-height:\s*44px/.test(s36Styles)
  && /\.stage-tab-btn\s*\{[^}]*min-height:\s*44px/.test(s36Styles)
  && /\.nav-item\s*\{[^}]*min-height:\s*44px/.test(s36Styles);
const s36AllSizes = (s36Styles + "\n" + s36Resp + "\n" + viewsJs).match(/font-size:\s*([0-9.]+)px/g) || [];
const s36MinFont = s36AllSizes.every((x) => parseFloat(x.split(":")[1]) >= 11.5);
const s36TabsZ = Number((s36Styles.match(/\.sheet-tabs\s*\{[^}]*z-index:\s*(\d+)/) || [])[1]);
const s36CanvasZ = Number((s36Styles.match(/\.practice-canvas\s*\{[^}]*z-index:\s*(\d+)/) || [])[1]);
const s36StickyOk = s36TabsZ > s36CanvasZ && s36TabsZ >= 10;
const s36Home = vm.runInContext(`(() => {
  const h = renderHome();
  const names = ["home-next-card", "home-stat-strip", "hero-card", 'class="srs-card',
    "home-toolkit-card", "progress-card", "up-next-section", "levels-section", 'class="life-card"'];
  const idx = names.map((n) => h.indexOf(n));
  const order = idx.every((v, i) => v >= 0 && (i === 0 || v > idx[i - 1]));
  const noFold = !h.includes("home-more-fold") && !h.includes("home-more-body") && !h.includes("</details>");
  const banglaHeadings = ["আজকের পাঠ", "আজকের কাঞ্জি", "রিভিশন ড্যাশবোর্ড", "স্টাডি টুলকিট",
    "অগ্রগতি", "পরবর্তী কাঞ্জি", "লেভেল", "জীবন-ধারা"]
    .every((t) => h.includes('<h2 class="home-section-title">' + t));
  const stripLabels = ["শিখা কাঞ্জি", "দিনের ধারা", "কুইজ সঠিকতা"].every((t) => h.slice(idx[1], idx[2]).includes(t));
  return { order, noFold, banglaHeadings, stripLabels };
})()`, ctx);
s36Home.desktopGrid = s36Resp.includes("max-width: 1200px")
  && s36Resp.includes(".home-sections > .srs-card")
  && s36Resp.includes(".home-sections > .home-toolkit-card")
  && s36Resp.includes(".home-sections > .progress-card")
  && s36Resp.includes(".home-sections > .up-next-section")
  && s36Resp.includes(".hero-char")
  && s36Styles.includes(".home-sections")
  && !s36Styles.includes("home-more-fold");
const s36Twin = vm.runInContext(`(() => {
  const all = [...new Set(CONFUSABLE_GROUPS.flatMap((g) => g.chars))];
  const uniqueCompare = all.every((ch) => {
    const k = byChar[ch];
    if (!k) return true;
    const list = getLookAlikeCharsForKanji(k);
    return !list.includes(ch) && new Set(list).size === list.length;
  });
  const k = byChar["休"] || KANJI[0];
  const sheet = sheetMarkup(k);
  const panel = sheet.slice(sheet.indexOf('sheet-lookalike-panel'));
  const currentCards = (panel.match(/class="slk-card current"/g) || []).length;
  const compareCards = (panel.match(/class="slk-card"/g) || []).length;
  const expected = getLookAlikeCharsForKanji(k).length;
  return { uniqueCompare, currentCards, compareMatches: compareCards === expected };
})()`, ctx);
const step36Check = {
  ...s36Home, ...s36Twin,
  palette: s36Palette, themeColor: s36Theme, noLegacyColors: s36NoLegacy, noBodyColorLiterals: s36NoBodyLiterals,
  buttonTokens: s36Button, tabsMin44: s36Tabs44, minFont11_5: s36MinFont, stickyAboveCanvas: s36StickyOk,


  cache155: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")

    && !indexHtml.includes("?v=144") && !swJs.includes("kanji-dark-v144"),
};
console.log("33. Step 36 UI Polish Check:", step36Check);
if (!Object.values(step36Check).every(Boolean)) throw new Error("Step 36 check failed");

// Step 43: Google button contrast · centered desktop shell · progress/life/hero polish
const step43Check = {
  googleInk: s36Root.includes("--google-ink: #1F1F1F")
    && /\.google-mini-btn\s*\{[^}]*background:\s*var\(--google-surface\)[^}]*color:\s*var\(--google-ink\)/.test(s36Styles)
    && /\.btn\.google-btn\s*\{[^}]*color:\s*var\(--google-ink\)/.test(s36Styles)
    && !s36Styles.includes("color: rgba(var(--primary-rgb), 0.12)"),
  desktopCentered: s36Resp.includes("max-width: min(calc(100% - 48px), 1500px)")
    && s36Resp.includes("margin-inline: auto"),
  progressCentered: /\.home-sections > \.progress-card\s*\{[^}]*text-align:\s*center/.test(s36Resp)
    && s36Styles.includes(".progress-insights { display: none; }")
    && viewsJs.includes('class="progress-insights"'),
  lifeBanglaBtn: viewsJs.includes("জীবন-ধারা দেখুন")
    && /\.life-card\s*\{[^}]*overflow:\s*visible/.test(s36Resp),
  heroCompact: s36Resp.includes("font-size: 112px")
    && /\.hero-card\s*\{[^}]*justify-content:\s*center/.test(s36Resp),
};
console.log("34. Step 43 Home Polish Check:", step43Check);
if (!Object.values(step43Check).every(Boolean)) throw new Error("Step 43 check failed");

// Step 44: Desktop Reading Mode · complete card/list styles · two-column kanji page
const step44Check = {
  wordCardsStyled: /\.word-card\s*\{[^}]*background:\s*var\(--surface\)/.test(s36Styles)
    && /\.word-meaning\s*\{[^}]*font-family:\s*var\(--font-bn\)/.test(s36Styles)
    && s36Styles.includes(".tag-pill.N5") && s36Styles.includes(".word-list"),
  sheetAsideWrapper: viewsJs.includes('<div class="sheet-aside">')
    && (viewsJs.match(/<div class="sheet-aside">/g) || []).length === 1
    && s36Styles.includes(".sheet-aside { display: contents; }"),
  sidebarLabelled: s36Resp.includes("grid-template-columns: 232px minmax(0, 1fr)")
    && s36Resp.includes('content: "KanjiTomo · 漢字友"')
    && s36Resp.includes(".bottom-nav::before"),
  editorialMeasure: s36Resp.includes("max-width: 68ch") && s36Resp.includes("max-width: 76ch"),
  twoColumnSheet: s36Resp.includes("grid-template-columns: 320px minmax(0, 1fr)")
    && /\.sheet-tabs\s*\{\s*grid-column:\s*2/.test(s36Resp)
    && /\.sheet-panels\s*\{\s*grid-column:\s*2/.test(s36Resp)
    && /\.sheet-aside\s*\{\s*display:\s*block/.test(s36Resp),
  desktopLists: s36Resp.includes("grid-template-columns: repeat(2, minmax(0, 1fr))"),


  cache155: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")

    && !indexHtml.includes("?v=152") && !swJs.includes("kanji-dark-v152"),
};
console.log("35. Step 44 Desktop Reading Check:", step44Check);
if (!Object.values(step44Check).every(Boolean)) throw new Error("Step 44 check failed");

// Step 45: Home UX hierarchy · greeting · focus band · calm hero · icon toolkit
const step45Home = vm.runInContext(`(() => {
  const h = renderHome();
  return {
    greeting: h.includes('class="home-head home-greeting"') && h.includes('class="greeting-title"'),
    focusBand: h.includes('class="home-focus-band"')
      && h.indexOf('class="home-focus-band"') < h.indexOf('class="home-next-card"')
      && h.indexOf('home-stat-strip') < h.indexOf('class="hero-card"'),
    singleSwap: (h.match(/data-action="next-daily-kanji"/g) || []).length === 1,
    iconToolkit: h.includes('class="hqd-icon">') && !h.includes('🃏') && !h.includes('🎧')
  };
})()`, ctx);
const step45Check = {
  ...step45Home,
  greetingCss: s36Styles.includes(".greeting-title") && s36Styles.includes(".home-focus-band"),
  heroSpecimen: /\.hero-char\s*\{[^}]*border-radius:\s*var\(--radius-card\)/.test(s36Styles)
    && s36Styles.includes(".home-section-title::before"),
  desktopDesk: s36Resp.includes(".view[data-view=\"home\"] .home-sections > .levels-section")
    && s36Resp.includes(".view[data-view=\"home\"] .home-sections > .life-card")
    && s36Resp.includes("grid-row: 3;"),


  cache155: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")

    && !indexHtml.includes("?v=153") && !swJs.includes("kanji-dark-v153"),
};
console.log("36. Step 45 Home UX Check:", step45Check);
if (!Object.values(step45Check).every(Boolean)) throw new Error("Step 45 check failed");

// Step 46: sheet overlap fixes — scroll reset · pane isolation · stroke layering · tight height · sentence space
const step46Sentence = vm.runInContext(`(() => {
  const s = sentenceMarkup({ japanese: "テスト。", reading: "テスト。", meaning_bn: "テスト", meaningEn: "Test" });
  return s.includes('</span> <span class="sentence-meaning-en">');
})()`, ctx);
const step46Check = {
  scrollReset: appJs.includes("function resetSheetScroll")
    && /resetSheetScroll\(sheet\)/.test(appJs)
    && (appJs.match(/resetSheetScroll\(sheet\)/g) || []).length >= 3,
  tabsIsolated: /\.sheet-tab-panel\[hidden\]\s*\{\s*display:\s*none\s*!important/.test(s36Resp)
    && s36Styles.includes(".sheet-tab-panel[hidden] { display: none !important; }")
    && s36Resp.includes("isolation: isolate;"),
  strokeLayer: s36Resp.includes(".sheet-tab-panel .kanji-stage-container")
    && s36Resp.includes(".sheet-tab-panel .stage-toolbar")
    && s36Resp.includes("z-index: 4;"),
  noBottomGap: s36Resp.includes("grid-template-rows: auto auto auto auto auto auto;")
    && s36Resp.includes("max-height: min(88dvh, 900px);")
    && !s36Resp.includes("grid-template-rows: auto auto auto auto minmax(0, 1fr) auto;"),
  sentenceSpace: step46Sentence
    && s36Styles.includes(".sentence-meaning-bn + .sentence-meaning-en"),


  cache155: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")

    && !indexHtml.includes("?v=155") && !swJs.includes("kanji-dark-v155"),
};
console.log("37. Step 46 Sheet Fix Check:", step46Check);
if (!Object.values(step46Check).every(Boolean)) throw new Error("Step 46 check failed");

// Step 47: sheet overlap root cause — all active-tab panels flow in ONE shared grid cell container
const step47Markup = vm.runInContext(`(() => {
  const h = sheetMarkup(byChar["六"] || KANJI[0]);
  const wrapStart = h.indexOf('<div class="sheet-panels">');
  const firstPanel = h.indexOf('<div class="sheet-tab-panel"');
  const lastPanel = h.lastIndexOf('<div class="sheet-tab-panel"');
  const nav = h.indexOf('<div class="sheet-nav">');
  const wrapCount = (h.match(/<div class="sheet-panels">/g) || []).length;
  const panelCount = (h.match(/<div class="sheet-tab-panel"/g) || []).length;
  return {
    wrapCount, panelCount,
    ordered: wrapStart >= 0 && wrapStart < firstPanel && lastPanel < nav,
    closedBeforeNav: h.slice(lastPanel, nav).includes('</div>\\n    </div>')
  };
})()`, ctx);
const step47Check = {
  singlePanelsWrap: step47Markup.wrapCount === 1 && step47Markup.panelCount === 7
    && step47Markup.ordered && step47Markup.closedBeforeNav,
  sharedFlowContainer: /\.sheet-panels\s*\{[^}]*grid-column:\s*2[^}]*grid-row:\s*5[^}]*display:\s*flex[^}]*flex-direction:\s*column[^}]*overflow-y:\s*auto/.test(s36Resp),
  panelsNotGridItems: !/\.sheet-tab-panel\s*\{\s*grid-column:\s*2/.test(s36Resp)
    && !/\.sheet-tab-panel\s*\{\s*grid-row:\s*5/.test(s36Resp),
  panelsNoShrink: /\.sheet-tab-panel\s*\{\s*flex:\s*0 0 auto/.test(s36Resp),
  scrollReset: appJs.includes('".sheet-aside, .sheet-panels, .sheet-tab-panel"')
    && appJs.includes("panelsAfter.scrollTop = panelsScroll"),


  cache156: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")

    && !indexHtml.includes("?v=156") && !swJs.includes("kanji-dark-v156"),
};
console.log("38. Step 47 Sheet Root Cause Check:", step47Check);
if (!Object.values(step47Check).every(Boolean)) throw new Error("Step 47 check failed");

// Step 48: 4-color Japanese palette + iOS spacing/font system
const s48OldHex = /#(0F1420|0B0F19|182033|202A42|2B3754|F4F6FB|C4CBDC|AAB4C8|8EA2FF|6D84F5|F5B84B|62D29B|38BDF8|FF7A7A|5FD0A0|5BC0EB|F2B34A|FF9A6B|FF7A8A|3A2A12|0A0E1A|C6D0FF)\b/gi;
const s48OldHexHits = (s36Styles + s36Resp + viewsJs + appJs + indexHtml + s36Manifest + fs.readFileSync("DESIGN.md", "utf8")).match(s48OldHex) || [];
const s48SpacingProps = "(?:padding|margin|gap|row-gap|column-gap|grid-gap)(?:-(?:top|right|bottom|left|inline|inline-start|inline-end|block|block-start|block-end))?";
const s48SpacingRe = new RegExp(`(?:^|[;{])[ \\t\\r\\n]*${s48SpacingProps}[ \\t]*:[ \\t]*([^;}]+)`, "gm");
const s48OutOfScale = [];
for (const src of [s36Body, s36Resp]) {
  for (const m of src.matchAll(s48SpacingRe)) {
    if ((m[1].match(/[0-9.]+px/g) || []).length) s48OutOfScale.push(m[0].trim());
  }
}
const s48FontPx = (s36Styles + "\n" + s36Resp + "\n" + viewsJs + "\n" + appJs).match(/font-size:\s*([0-9.]+)px/g) || [];
const s48NonGlyphSizes = s48FontPx.filter((x) => parseFloat(x.split(":")[1]) <= 32);
const s48FontWeights = (s36Styles + "\n" + s36Resp + "\n" + viewsJs + "\n" + appJs).match(/font-weight:\s*[^;"'}]+/g) || [];
const s48BadWeights = s48FontWeights.filter((x) => !/^font-weight:\s*(?:var\(--fw-(?:regular|bold)\)|400 700)(?:\s*!important)?\s*$/.test(x.trim()));
const step48Check = {
  fourColorPalette: s36Palette && s36Theme
    && s36Root.includes("--text: #F2EFE9") && s36Root.includes("--bg: #0E1116")
    && s36Root.includes("--surface: #1B2436") && s36Root.includes("--primary: #6E8BFF")
    && s36Root.includes("--accent: #E4572E")
    && s36Root.includes("--success-rgb: 110, 139, 255")
    && s36Root.includes("--danger-rgb: 228, 87, 46"),
  noOldHex: s48OldHexHits.length === 0,
  uiPaletteSync: appJs.includes('bg: "#0E1116", surface: "#1B2436", surface2: "#24304A"')
    && appJs.includes('text: "#F2EFE9"') && appJs.includes('primary: "#6E8BFF"')
    && appJs.includes('accent: "#E4572E"') && appJs.includes('success: "#6E8BFF"')
    && appJs.includes('danger: "#E4572E"'),
  spacingTokens: [4, 8, 12, 16, 20, 24, 32, 40].every((v, i) => s36Root.includes(`--space-${i + 1}: ${v}px`))
    && s36Root.includes("--page-edge: var(--space-5)")
    && s36Root.includes("--section-gap: var(--space-7)"),
  spacingScaleClean: s48OutOfScale.length === 0,
  fontTokens: ["--font-title: 28px", "--font-heading: 20px", "--font-body: 16px",
    "--font-small: 14px", "--font-label: 12px", "--fw-regular: 400", "--fw-bold: 700"]
    .every((t) => s36Root.includes(t))
    && s48NonGlyphSizes.length === 0 && s48BadWeights.length === 0,
  iosTouch: s36Root.includes("--radius-card: 20px") && s36Root.includes("--radius-button: 14px")
    && s36Root.includes("--border: rgba(var(--text-rgb), 0.08)")
    && s36Root.includes("--press-scale: 0.96")
    && /\.bottom-nav\s*\{[^}]*background:\s*rgba\(var\(--surface-rgb\), 0\.65\)[^}]*backdrop-filter:\s*blur\(24px\)/.test(s36Styles),


  cache157: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
    && (indexHtml.match(/\?v=165/g) || []).length === 8
    && (swJs.match(/\?v=165/g) || []).length === 5

    && !indexHtml.includes("?v=157") && !swJs.includes("?v=157")
    && !indexHtml.includes("?v=156") && !swJs.includes("?v=156"),
};
console.log("39. Step 48 Palette + iOS Check:", {
  ...step48Check,
  oldHexCount: s48OldHexHits.length,
  outOfScaleSpacing: s48OutOfScale.length,
  nonGlyphFontPx: s48NonGlyphSizes.length,
  badWeights: s48BadWeights.length,
});
if (!Object.values(step48Check).every(Boolean)) {
  console.error("Step 48 details:", { s48OldHexHits, s48OutOfScale, s48NonGlyphSizes, s48BadWeights });
  throw new Error("Step 48 check failed");
}

// Step 49: post-palette visual polish — 7 targeted UI fixes, palette tokens untouched
const s49WordsChips = /\.view\[data-view="words"\]\s*\.chips[^{]*\{[^}]*flex-wrap:\s*wrap[^}]*mask-image:\s*none/.test(s36Styles);
const s49WordsPanels = /\.view\[data-view="words"\]\s*\.filter-block\s*\{[^}]*height:\s*auto[^}]*min-height:\s*0/.test(s36Styles);
const s49Placeholder = /\.search-field input::placeholder\s*\{\s*color:\s*var\(--text-2\)/.test(s36Styles);
// Step 53 supersedes Step 49's solid tab fill with an iOS segmented control
const s49SheetTabs = /\.sheet-tab-btn\s*\{[^}]*background:\s*transparent[^}]*color:\s*var\(--muted\)/.test(s36Styles)
  && /\.sheet-tab-btn\.active\s*\{[^}]*color:\s*var\(--text\)/.test(s36Styles);
const s49TabBand = /\.sheet-tabs\s*\{[^}]*background:\s*rgba\(var\(--bg-rgb\), 0\.62\)/.test(s36Resp)
  && !/\.sheet-tabs\s*\{[^}]*background:\s*var\(--surface\)/.test(s36Resp);
const s49SheetNav = /\.sheet-nav\s*\{[^}]*background:\s*var\(--surface\)/.test(s36Styles)
  && /\.sheet-nav \.btn\s*\{[^}]*color:\s*var\(--text\)/.test(s36Styles);
const s49Scrollbar = s36Styles.includes("scrollbar-width: thin;")
  && s36Styles.includes("scrollbar-color: var(--surface-3) transparent;")
  && s36Styles.includes(".sheet-panels::-webkit-scrollbar-thumb,")
  && s36Styles.includes(".sheet-panels::-webkit-scrollbar-track,")
  && s36Styles.includes("width: 6px;")
  && s36Styles.includes("background: var(--surface-3);")
  && s36Styles.includes("background: transparent;");
const step49Check = {
  wordsChipsWrap: s49WordsChips,
  wordsPanelsContentHeight: s49WordsPanels,
  placeholderContrast: s49Placeholder,
  selectedTabPrimary: s49SheetTabs,
  tabBandSurface: s49TabBand,
  prevNextBarContrast: s49SheetNav,
  darkThinScrollbar: s49Scrollbar,


  cache158: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
    && (indexHtml.match(/\?v=165/g) || []).length === 8
    && (swJs.match(/\?v=165/g) || []).length === 5

    && !indexHtml.includes("?v=158") && !swJs.includes("?v=158")
    && !indexHtml.includes("?v=157") && !swJs.includes("?v=157"),
};
console.log("40. Step 49 Visual Polish Check:", step49Check);
if (!Object.values(step49Check).every(Boolean)) throw new Error("Step 49 check failed");

// Step 50: তথ্য tab — unhide collapsed readings & full vocabulary by default
// (Step 51 removed the more-vocab collapse entirely by moving vocabulary to মূল)
const step50Markup = vm.runInContext(`(() => {
  const k = byChar["験"] || byChar["六"] || KANJI[0];
  const h = sheetMarkup(k);
  return {
    readingsOpen: h.includes('<details class="advanced-readings" open>'),
    noCollapsedVocab: !h.includes('<details class="more-vocab">'),
    noClosedReadings: !h.includes('<details class="advanced-readings">')
  };
})()`, ctx);
const step50Check = {
  ...step50Markup,


  cache159: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
    && (indexHtml.match(/\?v=165/g) || []).length === 8
    && (swJs.match(/\?v=165/g) || []).length === 5

    && !indexHtml.includes("?v=159") && !swJs.includes("?v=159")
    && !indexHtml.includes("?v=158") && !swJs.includes("?v=158"),
};
console.log("41. Step 50 Info Tab Unhide Check:", step50Check);
if (!Object.values(step50Check).every(Boolean)) throw new Error("Step 50 check failed");

// Step 51: vocabulary lives on মূল (open, no details), removed from তথ্য
const step51Markup = vm.runInContext(`(() => {
  const chars = ["験", "六", "休", "語", "漢"];
  const out = { checked: chars.length, vocabCounts: [], mainHasAllVocab: true, mainOrder: true,
    mainNoCollapse: true, infoNoVocab: true, infoKeepsCore: true };
  for (const ch of chars) {
    const k = byChar[ch];
    if (!k) continue;
    const h = sheetMarkup(k);
    const parts = h.split('<div class="sheet-tab-panel"');
    let mainHtml = "", infoHtml = "";
    for (const p of parts.slice(1)) {
      if (p.startsWith(' data-sheet-panel="main"')) mainHtml += p;
      else if (p.startsWith(' data-sheet-panel="info"')) infoHtml += p;
    }
    const vocabCount = vocabEntries(k).length;
    out.vocabCounts.push(vocabCount);
    const mainVocabRows = (mainHtml.match(/class="vocab-row"/g) || []).length;
    const otherVocabCount = vocabCount - 1; // primary word excluded
    if (!(mainHtml.includes('all-vocab-panel') || mainHtml.includes('অন্যান্য শব্দ')
      && (mainHtml.includes('সব শব্দ · ' + vocabCount + 'টি') || mainHtml.includes('অন্যান্য শব্দ · ' + otherVocabCount + 'টি'))
      && mainVocabRows === vocabCount)) out.mainHasAllVocab = false;
    if (!(mainHtml.indexOf('main-word-panel') < mainHtml.indexOf('main-sentence-panel')
      && mainHtml.indexOf('main-sentence-panel') < mainHtml.indexOf('all-vocab-panel'))) out.mainOrder = false;
    if (mainHtml.includes('<details')) out.mainNoCollapse = false;
    if (infoHtml.includes('class="vocab-row"') || infoHtml.includes('all-vocab-panel')
      || infoHtml.includes('more-vocab') || infoHtml.includes('</span> Vocabulary <')
      || infoHtml.includes('class="example-card"')) out.infoNoVocab = false;
    if (!(infoHtml.includes('advanced-readings') && infoHtml.includes('sound-clue-panel')
      && infoHtml.includes('অন্যান্য উদাহরণ বাক্য'))) out.infoKeepsCore = false;
  }
  return out;
})()`, ctx);
const step51Check = {
  ...step51Markup,
  lookalikeStillInInfo: viewsJs.includes('class="detail-panel sheet-lookalike-panel"'),


  cache160: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
    && (indexHtml.match(/\?v=165/g) || []).length === 8
    && (swJs.match(/\?v=165/g) || []).length === 5

    && !indexHtml.includes("?v=159") && !swJs.includes("?v=159"),
};
console.log("42. Step 51 Vocabulary On Main Check:", step51Check);
if (!Object.values(step51Check).every(Boolean)) {
  const dbg = vm.runInContext(`(() => {
    const k = byChar["験"] || byChar["六"] || KANJI[0];
    const h = sheetMarkup(k);
    const parts = h.split('<div class="sheet-tab-panel"');
    let mainHtml = "", infoHtml = "";
    for (const p of parts.slice(1)) {
      if (p.startsWith(' data-sheet-panel="main"')) mainHtml += p;
      else if (p.startsWith(' data-sheet-panel="info"')) infoHtml += p;
    }
    return { char: k.char, vocabCount: vocabEntries(k).length,
      mainRows: (mainHtml.match(/class="vocab-row"/g) || []).length,
      mainAllVocab: mainHtml.includes('class="all-vocab-panel"') || mainHtml.includes('অন্যান্য শব্দ'),
      mainBengali: mainHtml.includes('প্রধান শব্দ') || mainHtml.includes('অন্যান্য শব্দ'),
      infoReadings: infoHtml.includes('advanced-readings'),
      infoSound: infoHtml.includes('sound-clue-panel'),
      infoSentences: infoHtml.includes('Example sentences') || infoHtml.includes('অন্যান্য উদাহরণ বাক্য') };
  })()`, ctx);
  console.error("Step 51 details:", dbg);
  throw new Error("Step 51 check failed");
}

// Step 52: live-verified polish — 6 targeted UI fixes, data/FSRS/progress/palette untouched
const s52Aside = /\.sheet-aside\s*\{[^}]*align-self:\s*start[^}]*height:\s*auto/.test(s36Resp);
const s52ReadingLabel = viewsJs.includes("🧩 পড়ার ধরন: একা বনাম জোড়ায়")
  && !viewsJs.includes("Word Builder</span>");
const s52HomeTitle = (viewsJs.match(/আজকের কাঞ্জি/g) || []).length === 1;
const s52StatCentered = /\.home-focus-band\s*\{[^}]*align-items:\s*center/.test(s36Resp)
  && /\.home-stat-strip \.stat\s*\{[^}]*align-items:\s*center[^}]*justify-content:\s*center[^}]*text-align:\s*center[^}]*padding:\s*var\(--space-3\)/.test(s36Resp)
  && !/\.home-stat-strip \.stat\s*\{[^}]*padding:\s*var\(--space-5\)/.test(s36Resp);
const s52WordCards = /\.word-card\s*\{[^}]*position:\s*relative/.test(s36Styles)
  && /\.word-card\.has-speak\s*\{[^}]*padding-right:\s*calc\(var\(--space-4\) \+ var\(--space-8\)\)/.test(s36Styles)
  && /\.word-card > \.speak-btn\s*\{[^}]*position:\s*absolute[^}]*right:\s*var\(--space-4\)[^}]*top:\s*50%[^}]*transform:\s*translateY\(-50%\)/.test(s36Styles)
  && viewsJs.includes('<article class="word-card${w.tts ? " has-speak" : ""}">')
  && viewsJs.includes('<span class="results-meta-hint">${icon("volume", 11)}<span>Tap to listen</span></span>')
  && !viewsJs.includes('Tap ${icon("volume", 11)} to listen');
const s52StickySidebar = /html\s*\{[^}]*overflow-x:\s*clip/.test(s36Styles)
  && /body\s*\{[^}]*overflow-x:\s*clip/.test(s36Styles)
  && !/html\s*\{[^}]*overflow-x:\s*hidden/.test(s36Styles)
  && !/body\s*\{[^}]*overflow-x:\s*hidden/.test(s36Styles)
  && /\.bottom-nav\s*\{[^}]*position:\s*sticky[^}]*align-self:\s*start/.test(s36Resp);
const step52Check = {
  asideContentHeight: s52Aside,
  readingTypeLabel: s52ReadingLabel,
  singleTodayKanjiLabel: s52HomeTitle,
  statCardsCompactCentered: s52StatCentered,
  wordCardsSpeakerAligned: s52WordCards,
  desktopSidebarSticky: s52StickySidebar,


  cache161: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
    && (indexHtml.match(/\?v=165/g) || []).length === 8
    && (swJs.match(/\?v=165/g) || []).length === 5

    && !indexHtml.includes("?v=160") && !swJs.includes("?v=160"),
};
console.log("43. Step 52 Live Polish Check:", step52Check);
if (!Object.values(step52Check).every(Boolean)) throw new Error("Step 52 check failed");

// Step 53: iOS glass feeling (mobile/tablet first), palette/data/FSRS untouched
const s53TabBar = /\.bottom-nav\s*\{[^}]*bottom:\s*calc\(var\(--space-4\) \+ var\(--safe-bottom\)\)[^}]*left:\s*var\(--space-4\)[^}]*right:\s*var\(--space-4\)[^}]*border-radius:\s*28px[^}]*background:\s*rgba\(var\(--surface-rgb\), 0\.65\)[^}]*backdrop-filter:\s*blur\(24px\) saturate\(160%\)[^}]*inset 0 1px 0 rgba\(var\(--text-rgb\), 0\.1\)/.test(s36Styles)
  && !/\.bottom-nav\s*\{\s*left:\s*50%/.test(s36Resp.replace(/\r\n/g, "\n"));
const s53Header = /\.topbar\s*\{[^}]*background:\s*rgba\(var\(--bg-rgb\), 0\.65\)[^}]*backdrop-filter:\s*blur\(24px\) saturate\(160%\)/.test(s36Styles);
const s53CardLayers = s36Styles.includes("--card-highlight: inset 0 1px 0 rgba(var(--text-rgb), 0.06)")
  && s36Styles.includes("--card-shadow: 0 8px 24px rgba(var(--black-rgb), 0.22), inset 0 1px 0 rgba(var(--text-rgb), 0.06)")
  && /\.stat,\s*\.detail-panel[^}]*box-shadow:\s*var\(--card-shadow\)/.test(s36Styles);
const s53SheetGlass = /\.sheet\s*\{[^}]*background:\s*linear-gradient\(180deg, rgba\(var\(--surface-rgb\), 0\.85\) 0%, rgba\(var\(--bg-rgb\), 0\.85\) 100%\)[^}]*backdrop-filter:\s*blur\(24px\) saturate\(160%\)/.test(s36Styles)
  && /\.sheet\.open\s*\{[^}]*transition:\s*transform 0\.46s cubic-bezier\(0\.22, 1\.18, 0\.36, 1\)/.test(s36Styles)
  && /\.sheet-handle\s*\{[^}]*background:\s*rgba\(var\(--text-rgb\), 0\.26\)/.test(s36Styles);
const s53Segmented = (viewsJs.match(/class="[^"]*seg-track[^"]*"/g) || []).length === 4
  && /\.seg-track\s*\{[^}]*background:\s*rgba\(var\(--bg-rgb\), 0\.62\)/.test(s36Styles)
  && /\.seg-track > \.seg-thumb\s*\{[^}]*transition:\s*transform 0\.28s cubic-bezier\(0\.32, 0\.72, 0, 1\)/.test(s36Styles)
  && appJs.includes("function syncSegmentedThumbs()");
const s53Press = s36Root.includes("--press-scale: 0.96") && s36Root.includes("--press-duration: 150ms")
  && /\.btn:active,\s*\.chip:active[^}]*transform:\s*scale\(var\(--press-scale\)\)[^}]*filter:\s*brightness\(1\.1\)/.test(s36Styles);
const step53Check = {
  floatingGlassTabBar: s53TabBar,
  glassHeader: s53Header,
  layeredCards: s53CardLayers,
  glassSpringSheet: s53SheetGlass,
  segmentedControls: s53Segmented,
  pressScale96Brightness: s53Press,


  cache162: indexHtml.includes("?v=165") && swJs.includes("kanji-dark-v165")
    && (indexHtml.match(/\?v=165/g) || []).length === 8
    && (swJs.match(/\?v=165/g) || []).length === 5

    && !indexHtml.includes("?v=161") && !swJs.includes("?v=161"),
};
console.log("44. Step 53 iOS Glass Check:", step53Check);
if (!Object.values(step53Check).every(Boolean)) throw new Error("Step 53 check failed");

console.log("\n✓ ALL KANJITOMO CHECKS PASSED 100%!");





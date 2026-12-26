/* ধাপ-৩৪: Weak-spot loop · Interleaving · Confusable targeting — এক কমান্ডে apply */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

function patch(file, pairs) {
  const p = path.join(ROOT, file);
  const raw = fs.readFileSync(p, "utf8");
  const crlf = raw.includes("\r\n");
  let s = crlf ? raw.replace(/\r\n/g, "\n") : raw;
  for (const [oldStr0, newStr0] of pairs) {
    const oldStr = oldStr0.replace(/\r\n/g, "\n"), newStr = newStr0.replace(/\r\n/g, "\n");
    if (!s.includes(oldStr) && s.includes(newStr)) { console.log("  skip (already applied):", file, oldStr.slice(0, 50).replace(/\n/g, " ")); continue; }
    if (!s.includes(oldStr)) throw new Error(`পাওয়া যায়নি (${file}): ${oldStr.slice(0, 100)}`);
    if (s.split(oldStr).length !== 2) throw new Error(`একাধিক ম্যাচ (${file}): ${oldStr.slice(0, 100)}`);
    s = s.replace(oldStr, newStr);
  }
  fs.writeFileSync(p, crlf ? s.replace(/\n/g, "\r\n") : s, "utf8");
  console.log("patched:", file, pairs.length, "block(s)");
}

/* ---------- ১) Weak-spot derivation + loop + confusable targeting helpers ---------- */
patch("js/app.js", [
  [
`function startConfusableQuiz(charsStr) {
  let poolChars = [];`,
`/* ---------- Weak-spot helpers ( kevala state.reviewLog thiene derived; kono state format badal na ) ---------- */
function weakSpotCounts(days = 7) {
  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const counts = new Map();
  for (const e of (Array.isArray(state.reviewLog) ? state.reviewLog : [])) {
    if (Number(e.g) !== 1 || Number(e.t) < cutoff) continue;
    const ch = e.c || "";
    if (ch && byChar[ch]) counts.set(ch, (counts.get(ch) || 0) + 1);
  }
  return counts;
}

function weeklyWeakSpotChars() {
  return [...weakSpotCounts(7).entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([ch]) => ch);
}

function startWeakSpotReview() {
  const chars = weeklyWeakSpotChars();
  let pool = chars.map((c) => byChar[c]).filter(Boolean).slice(0, 20);
  if (!pool.length) pool = srsDueKanji();
  if (!pool.length) {
    snackbar("দুর্বল বিন্দু বা রিভিশন বাকি নেই!", "check");
    return;
  }
  startQuiz("all", "flashcard", "all", pool, { gradeSrs: true, weakSpot: true });
}

function startConfusableQuiz(charsStr) {
  let poolChars = [];`
  ],
  [
`  const uniqueChars = [...new Set(poolChars)];
  const pool = uniqueChars.map((c) => byChar[c]).filter(Boolean);`,
`  /* ভুল হয়েছে এমন যমজ কাঞ্জি আগে আসবে (সাপ্তাহিক weak-spot থেকে) */
  let uniqueChars = [...new Set(poolChars)];
  if (!charsStr) {
    const weakSet = new Set(weeklyWeakSpotChars());
    uniqueChars.sort((a, b) => (weakSet.has(b) ? 1 : 0) - (weakSet.has(a) ? 1 : 0));
  }
  const pool = uniqueChars.map((c) => byChar[c]).filter(Boolean);`
  ],
  /* Interleaving: SRS review-এ অর্থ/পাঠ/লেখা/বাক্য ঘোরানো ক্রমে */
  [
`  const questions = pool.map((k, idx) => {
    let answer = "";`,
`  const REVIEW_KINDS = ["meaning", "reading", "writing", "sentence"];
  const questions = pool.map((k, idx) => {
    const reviewKind = (gradeSrs && mode === "flashcard") ? REVIEW_KINDS[idx % REVIEW_KINDS.length] : null;
    let answer = "";`
  ],
  [
`      twinChars: (confusableQuiz && twinPartnerMap && twinPartnerMap[k.char]) ? [...twinPartnerMap[k.char], k.char] : null,
      options: shuffle([answer, ...finalDistractors]),`,
`      twinChars: (confusableQuiz && twinPartnerMap && twinPartnerMap[k.char]) ? [...twinPartnerMap[k.char], k.char] : null,
      reviewKind,
      options: shuffle([answer, ...finalDistractors]),`
  ],
  /* answerQuestion: graded review-এ ভুল একই session-এ ফিরবে + confusable নির্দিষ্ট লক্ষ্য */
  [
`  quiz.answers.push({
    char: q.char,
    meaning: q.meaning,
    meaningEn: q.meaningEn,
    answer: q.answer,
    correct: isRight,
    selected,
    mondaiType: q.mondaiType || "",
  });

  saveState();`,
`  quiz.answers.push({
    char: q.char,
    meaning: q.meaning,
    meaningEn: q.meaningEn,
    answer: q.answer,
    correct: isRight,
    selected,
    mondaiType: q.mondaiType || "",
  });

  /* Weak-spot loop: graded review-এ ভুল হলে একই session-এ কার্ডটি আবার আসবে */
  if (quiz.gradeSrs && !isRight) {
    if (!quiz.lapsedChars || typeof quiz.lapsedChars !== "object") quiz.lapsedChars = {};
    if (!quiz.lapsedChars[q.char] && quiz.questions.length < (quiz.poolChars.length || 10) + 12) {
      quiz.lapsedChars[q.char] = true;
      quiz.questions.push(q);
    }
  }
  /* Confusable: ঠিক যে কাঞ্জিতে ভুল হয়েছে সেটাই লক্ষ্য; ভুল বিকল্পটিও পরিচয়ের জন্য ফিরবে */
  if (quiz.confusableQuiz && !isRight) {
    if (!quiz.confusableMisses || typeof quiz.confusableMisses !== "object") quiz.confusableMisses = {};
    quiz.confusableMisses[q.char] = (quiz.confusableMisses[q.char] || 0) + 1;
    if (!quiz.lapsedChars || typeof quiz.lapsedChars !== "object") quiz.lapsedChars = {};
    if (!quiz.lapsedChars[q.char] && quiz.questions.length < (quiz.poolChars.length || 10) + 12) {
      quiz.lapsedChars[q.char] = true;
      const wrongKanji = typeof selected === "string" && byChar[selected] ? byChar[selected] : null;
      quiz.questions.push(q);
      if (wrongKanji && wrongKanji.char !== q.char && !quiz.questions.some((x) => x.char === wrongKanji.char)) {
        const twinQ = { ...q, char: wrongKanji.char, answer: wrongKanji.char, meaning: primaryMeaning(wrongKanji), meaningEn: secondaryMeaning(wrongKanji) };
        quiz.questions.push(twinQ);
      }
    }
  }

  saveState();`
  ],
  /* reviewLog: weak-spot derivation keep char on entries (optional extra key; existing readers ignore it) */
  [
`  state.reviewLog.push({ t: now, g, d: Math.round(next.d * 100) / 100, s: Math.round(next.s * 100) / 100 });`,
`  state.reviewLog.push({ t: now, c: char, g, d: Math.round(next.d * 100) / 100, s: Math.round(next.s * 100) / 100 });`
  ],
  /* action */
  [
`    case "start-srs-review":`,
`    case "start-weak-spot-review":
      startWeakSpotReview();
      break;
    case "start-srs-review":`
  ],
]);

/* ---------- ২) Interleaved flashcard front + weak-spot card on Home ---------- */
patch("js/views.js", [
  [
`  if (quiz.mode === "flashcard") {
    const revealed = !!quiz.revealed;
    const k = byChar[q.char] || q;`,
`  if (quiz.mode === "flashcard") {
    const revealed = !!quiz.revealed;
    const kind = q.reviewKind || "meaning";
    const kindLabel = kind === "reading" ? "পাঠ" : kind === "writing" ? "লেখা" : kind === "sentence" ? "বাক্য" : "অর্থ";
    const k = byChar[q.char] || q;
    const ex0 = (k.examples || [])[0] || null;
    const readingPrompt = (getEffectiveKunList && getEffectiveKunList(k)[0]) || (k.kun && k.kun[0]) || (k.on && k.on[0]) || "";
    const sentenceFront = ex0 && ex0.japanese && ex0.japanese.includes(k.char)
      ? ex0.japanese.replace(k.char, "＿＿")
      : "";`
  ],
  [
`            <span class="level-badge \${q.level}">JLPT \${q.level}\${q.strokes ? \` · \${strokesText(q.strokes)}\` : ""}</span>`,
`            <span class="level-badge \${q.level}">JLPT \${q.level}\${q.strokes ? \` · \${strokesText(q.strokes)}\` : ""}</span>
            \${q.reviewKind ? \`<span class="chip-pill">\${kindLabel}</span>\` : ""}`
  ],
  [
`          <div class="flashcard-char" lang="ja">\${q.char}</div>`,
`          \${kind === "writing" ? \`
            <div class="flashcard-meaning-front">
              <div class="flashcard-meaning">\${escapeHtml(primaryMeaning(k))}</div>
              \${readingPrompt ? \`<div class="flashcard-meaning-en" lang="ja">\${escapeHtml(kataToHiraStr(cleanReading(readingPrompt.split(".")[0])))}</div>\` : ""}
              <div class="flashcard-hint" style="margin-top:6px">এই অর্থ ও পাঠের কাঞ্জিটি মনে করে লিখুন</div>
            </div>
          \` : kind === "sentence" && sentenceFront ? \`
            <div class="flashcard-meaning-front" lang="ja">
              <div class="flashcard-meaning" style="font-size:20px">\${escapeHtml(sentenceFront)}</div>
              <div class="flashcard-hint" style="margin-top:6px">ফাঁকা জায়গায় কোন কাঞ্জি বসবে?</div>
            </div>
          \` : \`
            <div class="flashcard-char" lang="ja">\${q.char}</div>
          \`}`
  ],
  [
`              \${icon("sparkles", 15)} প্রথমে অর্থ ও পাঠ নিজে মনে করুন, তারপর উত্তর দেখুন`,
`              \${icon("sparkles", 15)} প্রথমে নিজে মনে করুন (\${kindLabel}), তারপর উত্তর দেখুন`
  ],
  /* Home-এ সাপ্তাহিক weak-spot সেট */
  [
`    <section class="srs-card \${dueList.length ? "is-due" : ""}">`,
`    \${(() => {
      const weakChars = (typeof weeklyWeakSpotChars === "function") ? weeklyWeakSpotChars() : [];
      if (!weakChars.length) return "";
      return \`
        <section class="weak-spot-card">
          <div class="srs-head">
            <span class="srs-badge">🎯 সাপ্তাহিক দুর্বল বিন্দু (\${weakChars.length})</span>
            <span class="small muted">ভুল উত্তর আগামীকাল আবার আসবে</span>
          </div>
          <div class="srs-chips">
            \${weakChars.slice(0, 10).map((ch) => \`<button type="button" class="srs-chip" data-action="open-kanji" data-char="\${ch}" lang="ja">\${ch}</button>\`).join("")}
            \${weakChars.length > 10 ? \`<span class="small muted">+\${weakChars.length - 10}</span>\` : ""}
          </div>
          <button type="button" class="btn tonal wide" data-action="start-weak-spot-review">
            \${icon("refresh", 15)} দুর্বল বিন্দু অনুশীলন (\${weakChars.length})
          </button>
        </section>
      \`;
    })()}

    <section class="srs-card \${dueList.length ? "is-due" : ""}">`
  ],
]);

/* CSS */
const cssPath = path.join(ROOT, "css/styles.css");
let css = fs.readFileSync(cssPath, "utf8");
if (!css.includes(".weak-spot-card")) {
  css += "\n.weak-spot-card { margin-bottom: 14px; padding: 14px 16px; border-radius: 20px; background: rgba(244, 67, 54, 0.06); border: 1px solid rgba(244, 67, 54, 0.24); }\n";
  fs.writeFileSync(cssPath, css, "utf8");
  console.log("patched: css/styles.css");
}

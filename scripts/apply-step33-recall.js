/* ধাপ-৩৩: Recall-before-reveal — এক কমান্ডে apply */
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

patch("js/views.js", [
  [
`        <div class="flashcard-box \${revealed ? "revealed" : ""}" data-action="flashcard-reveal">
          <div class="flashcard-top-bar">
            <span class="level-badge \${q.level}">JLPT \${q.level}\${q.strokes ? \` · \${strokesText(q.strokes)}\` : ""}</span>
            <button type="button" class="stage-pill-btn" data-action="speak" data-text="\${escapeHtml(cardTts)}" title="উচ্চারণ শুনুন (S)">
              \${icon("volume", 13)} শুনুন
            </button>
          </div>

          \${frontIsMeaning && !revealed ? \`
            <div class="flashcard-meaning-front">
              <div class="flashcard-meaning">\${escapeHtml(primaryMeaning(k))}</div>
              \${secondaryMeaning(k) ? \`<div class="flashcard-meaning-en">\${escapeHtml(secondaryMeaning(k))}</div>\` : ""}
            </div>
          \` : \`
            <div class="flashcard-char" lang="ja">\${q.char}</div>
          \`}

          \${!revealed ? \`
            <div class="flashcard-hint">
              \${icon("sparkles", 15)} স্মৃতি থেকে মনে করুন, তারপর <kbd>Space</kbd> চেপে উত্তর দেখুন
            </div>
            <button type="button" class="btn primary wide" data-action="flashcard-reveal" style="margin-top:10px">
              \${icon("eye", 16)} উত্তর দেখাও
            </button>
          \` : \``,
`        <div class="flashcard-box \${revealed ? "revealed" : ""}">
          <div class="flashcard-top-bar">
            <span class="level-badge \${q.level}">JLPT \${q.level}\${q.strokes ? \` · \${strokesText(q.strokes)}\` : ""}</span>
            \${revealed ? \`
              <button type="button" class="stage-pill-btn" data-action="speak" data-text="\${escapeHtml(cardTts)}" title="উচ্চারণ শুনুন (S)">
                \${icon("volume", 13)} শুনুন
              </button>
            \` : ""}
          </div>

          <div class="flashcard-char" lang="ja">\${q.char}</div>

          \${!revealed ? \`
            <div class="flashcard-hint">
              \${icon("sparkles", 15)} প্রথমে অর্থ ও পাঠ নিজে মনে করুন, তারপর উত্তর দেখুন
            </div>
            <button type="button" class="btn primary wide" data-action="flashcard-reveal" style="margin-top:10px">
              \${icon("eye", 16)} মনে করে উত্তর দেখাও
            </button>
          \` : \``
  ],
  [
`              <div style="margin-top:12px">
                <button type="button" class="stage-pill-btn" data-action="open-kanji" data-char="\${escapeHtml(k.char)}">
                  ✍️ বড় বোর্ডে লিখে অনুশীলন ও বিস্তারিত দেখুন
                </button>
              </div>`,
`              \${(() => {
                const ownNote = (state.notes && state.notes[k.char]) || "";
                const appStory = k.storyBn || "";
                const show = !!(quiz.showStory || (quiz.storyForChars && quiz.storyForChars[q.char]));
                return \`
                  <div class="recall-story-wrap" data-recall-story="\${show ? "visible" : "hidden"}">
                    <button type="button" class="stage-pill-btn" data-action="toggle-recall-story">
                      📖 \${show ? "গল্প লুকান" : "গল্প দেখুন"}
                    </button>
                    \${show ? \`
                      <div class="recall-story-box">
                        \${ownNote ? \`<div class="recall-own-note"><strong>আপনার নোট:</strong> \${escapeHtml(ownNote)}</div>\` : ""}
                        \${appStory ? \`<div class="recall-app-story"><strong>মনে রাখার গল্প:</strong> \${escapeHtml(appStory)}</div>\` : ""}
                        \${!ownNote && !appStory ? \`<div class="muted">এই কাঞ্জির নোট বা গল্প নেই।</div>\` : ""}
                      </div>
                    \` : ""}
                  </div>
                \`;
              })()}

              <div style="margin-top:12px">
                <button type="button" class="stage-pill-btn" data-action="open-kanji" data-char="\${escapeHtml(k.char)}">
                  ✍️ বড় বোর্ডে লিখে অনুশীলন ও বিস্তারিত দেখুন
                </button>
              </div>`
  ],
]);

patch("js/app.js", [
  [
`    case "flashcard-reveal":
      if (quiz && quiz.active) {
        quiz.revealed = true;
        render(false);
      }
      break;`,
`    case "flashcard-reveal":
      if (quiz && quiz.active) {
        quiz.revealed = true;
        quiz.showStory = false;
        render(false);
      }
      break;
    case "toggle-recall-story":
      if (quiz && quiz.active && quiz.revealed) {
        quiz.showStory = !quiz.showStory;
        render(false);
      }
      break;`
  ],
  [
`  quiz.revealed = false;

`,
`  quiz.revealed = false;
  quiz.showStory = false;
  if (!quiz.storyForChars || typeof quiz.storyForChars !== "object") quiz.storyForChars = {};
  /* ভুল হলে (Again) ওই কার্ড আবার এলে গল্প স্বয়ংক্রিয়ভাবে দেখানো হবে */
  if (rating === "again") quiz.storyForChars[q.char] = true;
  else delete quiz.storyForChars[q.char];

`
  ],
]);

/* CSS */
const cssPath = path.join(ROOT, "css/styles.css");
let css = fs.readFileSync(cssPath, "utf8");
if (!css.includes(".recall-story-box")) {
  css += `

/* Recall-before-reveal: গল্প ও নিজের নোট */
.recall-story-wrap { margin-top: 12px; }
.recall-story-box { margin-top: 8px; padding: 10px 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.04); border: 1px solid var(--border); font-size: 13px; line-height: 1.6; color: var(--text-2); text-align: left; display: flex; flex-direction: column; gap: 8px; }
.recall-own-note { color: var(--text); }
.recall-own-note strong, .recall-app-story strong { color: var(--primary); }
`;
  fs.writeFileSync(cssPath, css, "utf8");
  console.log("patched: css/styles.css");
}

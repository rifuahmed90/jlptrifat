const fs = require("fs");
const lines = fs.readFileSync("js/app.js", "utf8").split("\n");
// lines are 0-indexed; function body region to replace: lines 4585..4676 (1-indexed) inclusive
// i.e. idx 4584..4675
const startIdx = 4584; // '  let html = "";'
const endIdx = 4676; // 1-indexed 4677 is '}' closing the function; check
console.log("start line:", lines[startIdx]);
console.log("end-1 line (4676):", lines[4675]);
console.log("line 4677:", lines[4676]);

const NEW = `  let html = "";
  let i = 0;
  const text = readerInputText;
  // Held-back non-particle hiragana (max 2) that may prefix the next kanji
  // run as a vocab word (ご飯, お茶). Emitted plain if nothing consumes it.
  let pending = "";

  while (i < text.length) {
    const ch = text[i];
    if (!isKanjiChar(ch)) {
      if (isHiraganaChar(ch) && !/[はがをのでにへとやも]/.test(ch) && pending.length < 2) {
        pending += ch;
      } else {
        html += escapeHtml(pending);
        pending = "";
        if (ch === "\\n") html += "<br/>";
        else html += escapeHtml(ch);
      }
      i++;
      continue;
    }

    // Find the contiguous word run starting at i (kanji + hiragana/katakana = okurigana)
    let runEnd = i;
    while (runEnd < text.length) {
      const c = text[runEnd];
      if (isKanjiChar(c) || isHiraganaChar(c) || isKatakanaChar(c)) {
        runEnd++;
      } else {
        break;
      }
    }

    // Greedy left-to-right scan over the run, prefixed by any pending
    // leading hiragana: at each offset take the longest vocab/conjugated
    // match, else emit one char (kanji get their per-kanji ruby).
    // 学校に行った -> 学校 + 行った; ご飯は食べた -> ご飯 + 食べた.
    const vocabMeaningMap = getVocabMeaningMap();
    const seg = pending + text.slice(i, runEnd);
    pending = "";
    let s = 0;
    while (s < seg.length) {
      let matchedWord = "";
      let matchedReading = "";
      let matchStart = s;
      // Lookback: up to 2 hiragana before the current kanji can prefix a
      // vocab word (ご飯, お茶) without swallowing sentence particles
      const lookback = isKanjiChar(seg[s]) ? Math.min(2, s) : 0;
      for (let back = lookback; back >= 0; back--) {
        const start = s - back;
        for (let len = Math.min(seg.length - start, 12); len >= 2; len--) {
          const candidate = seg.slice(start, start + len);
          if (vocabByWord.has(candidate) || conjByWord.has(candidate)) {
            matchedWord = candidate;
            matchedReading = vocabByWord.get(candidate) || conjByWord.get(candidate);
            matchStart = start;
            break;
          }
        }
        if (matchedWord) break;
      }
      if (matchedWord) {
        const wordMeaningBn = vocabMeaningMap.get(matchedWord);
        const meaning = wordMeaningBn
          ? escapeHtml(wordMeaningBn)
          : escapeHtml(primaryMeaning(byChar[matchedWord[0]]));
        const titleLabel = wordMeaningBn ? \`\${matchedWord}: \${wordMeaningBn}\` : \`\${matchedWord}: \${primaryMeaning(byChar[matchedWord[0]])} (1st-kanji)\`;
        html += \`<ruby class="reader-ruby" data-action="open-kanji" data-char="\${matchedWord}" title="\${titleLabel}" style="cursor:pointer;padding:0 2px">\${matchedWord}<rt style="font-size:12px;color:var(--primary);font-weight:600">\${matchedReading}</rt></ruby>\`;
        s = matchStart + matchedWord.length;
      } else {
        const singleCh = seg[s];
        if (isKanjiChar(singleCh)) {
          const k = byChar[singleCh];
          if (k) {
            const reading = kataToHira(cleanReading((k.kun && k.kun[0]) || (k.on && k.on[0]) || ""));
            const meaning = escapeHtml(primaryMeaning(k));
            html += \`<ruby class="reader-ruby" data-action="open-kanji" data-char="\${singleCh}" title="\${singleCh}: কাঞ্জি অর্থ: \${meaning}" style="cursor:pointer;padding:0 2px">\${singleCh}<rt style="font-size:12px;color:var(--primary);font-weight:600">\${reading}</rt></ruby>\`;
          } else {
            html += singleCh;
          }
        } else {
          html += escapeHtml(singleCh);
        }
        s++;
      }
    }
    i = runEnd;
    continue;
  }
  html += escapeHtml(pending);
  readerAnalyzedTokens = html;
}`;

const replacement = NEW.split("\n");
const out = lines.slice(0, startIdx).concat(replacement, lines.slice(4676));
fs.writeFileSync("js/app.js", out.join("\n"));
console.log("done, new total lines:", out.length);

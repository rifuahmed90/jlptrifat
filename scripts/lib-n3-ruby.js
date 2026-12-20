// Shared helpers for N3 ruby tagging. No data here — only logic.
// Rule set per owner instruction (2026-12-20):
//  - word-level furigana on EVERY kanji word (not only target kanji)
//  - okurigana stays OUTSIDE the ruby tag: 行く→<ruby>行<rt>い</rt></ruby>く
//    and the <rt> carries ONLY the kanji part's reading (超える(こえる)→超(こ)える)
//  - every reading must be verified from data (vocab registry / kanji on,kun
//    readings / the example's own reading field); never invented

'use strict';

// Strip trailing okurigana (kana) from a kanji word. Leading kana (お茶)
// stays inside the base. Returns { base, okurigana } or null.
function splitOkurigana(word) {
  const m = word.match(/^(.*?[一-龯々〆ヶ])([ぁ-んー]*)$/);
  if (!m) return null;
  return { base: m[1], okurigana: m[2] };
}

function isKana(s) {
  return /^[ぁ-んー]+$/.test(s);
}

// Insert ruby tags into `jp` for each [word, reading] pair (reading = whole
// word's reading, as verified). The tag wraps only the kanji base; okurigana
// stays outside and is dropped from the rt reading. Each word is replaced
// only ONCE (first untagged occurrence).
function applyRuby(jp, words) {
  let out = jp;
  const used = [];
  for (const [word, reading] of words) {
    const sp = splitOkurigana(word);
    if (!sp) throw new Error(`cannot split okurigana for ${word}`);
    const { base, okurigana } = sp;
    if (!reading.endsWith(okurigana)) {
      throw new Error(`reading ${reading} does not end with okurigana ${okurigana} of ${word}`);
    }
    const baseReading = okurigana
      ? reading.slice(0, reading.length - okurigana.length)
      : reading;
    if (!isKana(baseReading)) throw new Error(`base reading not kana: ${baseReading}`);

    const needle = base + okurigana;
    // find first occurrence not inside an existing <ruby>…</ruby> span
    let idx = -1;
    let from = 0;
    for (;;) {
      idx = out.indexOf(needle, from);
      if (idx === -1) break;
      const tagStart = out.lastIndexOf('<ruby>', idx);
      let inside = false;
      if (tagStart !== -1) {
        const tagEnd = out.indexOf('</ruby>', tagStart);
        inside = tagEnd === -1 || idx < tagEnd; // close must come after idx
      }
      if (!inside) break;
      from = idx + 1;
    }
    if (idx === -1) throw new Error(`word ${needle} not found untagged in: ${out}`);
    out = out.slice(0, idx) +
      `<ruby>${base}<rt>${baseReading}</rt></ruby>` + okurigana +
      out.slice(idx + needle.length);
    used.push(`${base}${okurigana}(${baseReading})`);
  }
  return { out, used };
}

module.exports = { splitOkurigana, applyRuby, isKana };

# ধাপ-১৭(ক): ডেটা হাইজিন ফিক্স (`k_n1_0208`, চীনা সরলীকৃত অক্ষর, ৪ ডুপ্লিকেট merge)

- **Script:** `scripts/apply-step17a-hygiene-fixes.js` (এক কমান্ডে apply, exact 2-space JSON ও ট্রেইলিং নিউলাইন অক্ষত)
- **Cache:** `v120` → **`v121`** (`index.html` ও `sw.js`)
- **পরিবর্তিত ফাইল:** `scripts/apply-step17a-hygiene-fixes.js`, `data/kanji_n5.json`, `data/kanji_n4.json`, `data/kanji_n3.json`, `data/kanji_n2.json`, `data/kanji_n1.json`, `reference/life-domains.json`, `js/data-core.js`, `js/data-kanji-extra.js`, `js/data-vocab.js`, `js/data-grammar.js`, `index.html`, `sw.js`, `scripts/verify-build.js`
- **লাইভ টেস্ট:** করা হয়নি (AGENTS.md অনুযায়ী); Node VM ও যাচাই স্ক্রিপ্টে পরীক্ষা করা হয়েছে।

## ১. `k_n1_0208`-এর `meaning_bn` ঠিক

> **নোট:** ডেটায় `k_n1_0208` কাঞ্জিটি **`徹`** (貫 নয়)। তাই এর নিজস্ব `meaning_en` (`"penetrate, clear, pierce, strike home, sit up (all night)"`) ও `story_bn` (`'সম্পূর্ণভাবে/প্রবেশ করানো' (徹)`) থেকে বাংলা অর্থ বসানো হয়েছে।

| ফিল্ড | আগে | পরে |
|---|---|---|
| `meaning_bn` | `贯` | `ভেদ করা, স্পষ্ট, সম্পূর্ণভাবে করা, রাত জাগা` |
| `meaning_display` | `贯 (penetrate, clear, pierce, strike home, sit up (all night))` | `ভেদ করা, স্পষ্ট, সম্পূর্ণভাবে করা, রাত জাগা (penetrate, clear, pierce, strike home, sit up (all night))` |

## ২. চীনা সরলীকৃত অক্ষর → জাপানি আকার

ম্যাপ: `讠→言`, `开→開`, `关→関`, `门→門`, `长→長`, `贝→貝`, `齿→歯`, `页→頁`, `齐→斉`, `龟→亀`, `杀→殺`, `离→離`, `显→顕`, `维→維`, `厉→厲`।

- **`components.component`:** **৩২টি** ফিল্ডে রূপান্তর (`讠`: ১৫, `开`: ৩, `厉`: ২, `关`/`齿`/`显`/`页`/`齐`/`龟`/`维`/`门`/`长`/`贝`/`杀`/`离`: ১টি করে)
- **`story_bn`:** **২৮টি** ফিল্ডে রূপান্তর (`讠`: ১৫, `厉`: ২, `齿`/`显`/`页`/`开`/`齐`/`维`/`门`/`长`/`贝`/`杀`/`离`: ১টি করে); বাংলা বাক্য অক্ষত।
- **মোট রূপান্তর:** ৬০টি ফিল্ড (আগে ৬০টি হিট → পরে **০টি**)।

## ৩. ৪ জোড়া ডুপ্লিকেট `(word + reading)` merge (ধাপ-১১ নিয়ম)

| শব্দ (পাঠ) | Keeper | বাদ | Remap লিংক | `meaning_bn` (আগে → পরে) |
|---|---|---|---:|---|
| 女子 (`じょし`) | `w_n5_0063` (`kanji_n5.json`) | `w_n3_0774` (`kanji_n3.json`) | ০ | `মেয়ে / ছাত্রী` → `মেয়ে / ছাত্রী; মেয়ে, নারী` |
| 少女 (`しょうじょ`) | `w_n4_0044` (`kanji_n4.json`) | `w_n3_0745` (`kanji_n3.json`) | ০ | `বালিকা` → `বালিকা; কিশোরী, ছোট মেয়ে` |
| 夜中 (`よなか`) | `w_n4_0182` (`kanji_n4.json`) | `w_n3_1605` (`kanji_n3.json`) | ০ | `গভীর রাত / মাঝরাত` → `গভীর রাত / মাঝরাত; মাঝরাত` |
| 工場 (`こうじょう`) | `w_n4_0006` (`kanji_n4.json`) | `w_n4_0270` (`kanji_n4.json`) | ১ (`k_n4_0093:場`) | `কারখানা` → `কারখানা` |

- `meaning_en`, `type`, `part_of_speech` ও `topics` union করা হয়েছে; `jlpt` অক্ষত।
- `reference/life-domains.json` থেকে বাদ পড়া `w_n4_0270` সরানো হয়েছে (`w_n4_0006` আগে থেকেই `work` ক্ষেত্রে ছিল)।
- ভিন্ন পাঠের homograph (`工場 こうば`, `少女 おとめ`, `女子 おなご`, `夜中 やちゅう`) অক্ষত।

## ৪. আগে → পরে গণনা

| হিসাব | আগে (v120) | পরে (v121) |
|---|---|---|
| `VOCAB` / `WORD_LIST` / `DATA_META.words` | ৮,১৪০ | **৮,১৩৬** (−৪) |
| অনন্য শব্দ (`uniqueWords`) | ৮,০১৬ | ৮,০১৬ |
| ডুপ্লিকেট `(word + reading)` জোড়া | ৪ | **০** |
| Homograph অতিরিক্ত এন্ট্রি | ১২৪ | **১২০** (−৪) |
| কাঞ্জি `vocabIds` মোট / ভাঙা লিংক | ৩,৬৩০ / ০ | ৩,৬৩০ / **০** |
| লিংক করা ইউনিক `VOCAB` id | ৩,১০৫ | **৩,১০৪** (−১ remap) |
| Pitch আছে / খালি | ৭,২১৮ / ৯২২ | **৭,২১৪ / ৯২২** (−৪) |
| Life ট্যাগ করা অনন্য শব্দ / মোট | ৬১৪ / ৬৩৩ | **৬১৩ / ৬৩২** (`work`: ১৩৪ → ১৩৩) |
| `k_n1_0208` `meaning_bn` চীনা অক্ষর | ১ (`贯`) | **০** |
| `components` / `story_bn` চীনা সরলীকৃত | ৩২ / ২৮ | **০ / ০** |
| মোট কাঞ্জি / ব্যাকরণ / র‍্যাডিকেল / উদাহরণ | ২,৩৭৭ / ২৭৫ / ২১৪ / ৩,৭০৩ (+১১০ Life) | অপরিবর্তিত |

## ৫. Build ও যাচাই

- `node scripts/build-data.js`: ✓ `data-core.js` 1597 KB, `data-kanji-extra.js` 6205 KB, `data-vocab.js` 3461 KB, `data-grammar.js` 485 KB (মোট 11748 KB)
- `node scripts/verify-ruby.js`: ✓ `checked=3703, mismatches=0, parentheses_ruby=0` — PASSED
- `node scripts/verify-build.js`: ✓ সব ২৫টি চেক 100% PASSED
- মানব যাচাইয়ের বিষয়: `k_n1_0208 (徹)`-এর বাংলা অর্থ (`ভেদ করা, স্পষ্ট, সম্পূর্ণভাবে করা, রাত জাগা`) ও `step17a`-র পরের `story_bn` রূপান্তর auditor নিশ্চিত করতে পারেন।

## ৬. Commit
- Commit hash: commit করার পর নিচে/রিপ্লাইতে উল্লেখ করা হবে (push করা হয়নি)।

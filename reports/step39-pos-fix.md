# Step 39 — Words POS ফিল্টারের কমা-সেপারেটেড ট্যাগ ফিক্স

- **Code commit:** `2606770` (`fix(step39): tokenize comma-separated POS tags in words filter (v148)`)
- **Cache v148:** `index.html` (`?v=148`, ৮টি), `sw.js` (`kanji-dark-v148`), `scripts/verify-build.js` (`cache148` চেক ৫টি)
- **ফাইল:** `js/views.js`, `index.html`, `sw.js`, `scripts/verify-build.js`, `js/data-core.js` (শুধু build timestamp), `reports/step39-pos-fix.md`
- **ডেটা / FSRS:** কোনো ডেটা, FSRS-6 ওয়েট, ফর্মুলা বা saved state ফিল্ড বদলানো হয়নি।

## ⚠️ আগের ভুল সংশোধন (নিয়ম ১৪)
`reports/step38-small-bugs.md`-এ ««な-বিশেষণ» চিপে উভয় ট্যাগের মোট `782` শব্দ ফিল্টারে আসে» লেখা ছিল — এটি ভুল ছিল। `782` হলো `js/data-vocab.js`-এ `na_adjective` (`75`) + `adj-na` (`707`) **raw substring occurrence**, ইউনিক শব্দ নয়; দুই ট্যাগ একসাথে থাকা শব্দ আছে। প্রকৃত ইউনিক শব্দ **`481`**, ফিক্সের আগে ফিল্টারে আসত **`146`**।

## কী বদলেছে
`js/views.js`-এ `matchesWordPos()`-এর এক লাইন:
```js
// আগে
const parts = String(wordPosRaw || "").split(";").map((s) => s.trim());
// পরে
const parts = String(wordPosRaw || "").split(/[;,]/).map((s) => s.trim());
```
compiled `WORD_LIST`-এ বহু শব্দের `pos` কমা দিয়ে লেখা (যেমন `adj-na, n` = ১৫৬টি, `n, adj-na` = ৪৮টি)। আগে শুধু `;` দিয়ে ভাগ করায় ওই সব ট্যাগ মিলত না।

## সংখ্যা (আগে / পরে)
`matchesWordPos()` শুধু `filteredWords()` ও Words ভিউয়ের `posCount`-এ ব্যবহৃত। ১৪টি POS চিপের মধ্যে ৪টিতে পরিবর্তন, বাকি ১০টি অপরিবর্তিত:

| চিপ (`id`) | আগে | পরে | পার্থক্য |
|---|---:|---:|---:|
| «な-বিশেষণ» (`na_adjective`, alias `adj-na`) | ১৪৬ | **৪৮১** | +৩৩৫ |
| «নির্দেশক (বিশেষ্যের আগে)» (`adj-pn`) | ২১ | **২২** | +১ |
| «সংযোজক» (`conj`) | ৩৬ | **৪৫** | +৯ |
| «অব্যয় / পার্টিকেল» (`prt`) | ৪ | **৮** | +৪ |
| অপরিবর্তিত ১০টি (`noun` ১০৭৫, `verb` ২৭৮, `i_adjective` ৮৬, `adverb` ৮০, `number` ২৪, `counter` ৬২, `proper_noun` ১২, `pronoun` ৩১, `phrase` ৪০, `suffix` ১) | — | — | ০ |

মোট নতুন মিল: **৩৪৯** (এক শব্দ একাধিক চিপে থাকতে পারে, তাই যোগ করে মোট শব্দসংখ্যা বাড়ে না)।

| সাধারণ গণনা | আগে | পরে |
|---|---:|---:|
| Kanji | ২৩৭৬ | ২৩৭৬ (অপরিবর্তিত) |
| Vocabulary | ৮১৩৬ | ৮১৩৬ (অপরিবর্তিত) |
| Grammar | ২৭৫ | ২৭৫ (অপরিবর্তিত) |
| Radicals | ২১৪ | ২১৪ (অপরিবর্তিত) |
| Kanji examples | ৩৭০৩ | ৩৭০৩ (অপরিবর্তিত) |
| FSRS default weights | ২১ | ২১ (অপরিবর্তিত) |
| «な-বিশেষণ» চিপ সংখ্যা | ১ | ১ (অপরিবর্তিত) |

## যাচাই ফলাফল
- `node scripts/build-data.js`: পাস (`js/data-core.js`, `js/data-kanji-extra.js`, `js/data-vocab.js`, `js/data-grammar.js`)
- `node scripts/verify-ruby.js`: পাস (`৩৭০৩` checked, `0` mismatches, `0` parentheses ruby)
- `node scripts/verify-build.js`: পাস (`✓ ALL KANJITOMO CHECKS PASSED 100%!`, `cache148: true`)
- `node --check js/views.js`: পাস
- লোকাল compiled ডেটায় আগে/পরে গণনা: `na_adjective 146→481`, `adj-pn 21→22`, `conj 36→45`, `prt 4→8`; বাকি ১০টি অপরিবর্তিত।

## মানব/auditor যাচাইয়ের জন্য নোট
- লাইভে Words → «な-বিশেষণ» চিপে `#word-count` = `481 words` আসছে কিনা; «সংযোজক» `45`, «অব্যয় / পার্টিকেল» `8`, «নির্দেশক» `22` কিনা।
- «Show 60 more · … left」 pagination ঠিকভাবে কাজ করছে কিনা।
- পুরোনো saved state (localStorage/Firebase) ও কুইজ/SRS অপরিবর্তিত কিনা।

## বাকি (এই ধাপে করা হয়নি — এক ধাপে এক কাজ)
- `reports/step38-live-recheck.md`-এ উল্লিখিত ছোট কসমেটিক fade polish (ওভারফ্লো না থাকলেও `.scroll-hint-chips`-এ fade) আলাদা ধাপে সিদ্ধান্তের অপেক্ষায়।
- auditor-এর চূড়ান্ত লাইভ যাচাই বাকি।

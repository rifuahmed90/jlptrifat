# ধাপ-২৪ (ফেজ ২): স্টুডেন্ট-ফার্স্ট UI

- **Commit:** `f9024b7` (পুশ: auditor অনুমোদনের পর)
- **Cache v133:** `index.html` (`?v=133`, ৮টি) ও `sw.js` (`kanji-dark-v133`); `verify-build.js` সিঙ্ক

## ১. Kanji detail: অর্থ ও পাঠ আগে, handwriting board পরে
| আগে | পরে |
|---|---|
| `kanji-stage-container` (হাতে লেখার বোর্ড) প্রথমে, তারপর `sheet-hero-header` (কাঞ্জি + প্রধান পাঠ + বাংলা অর্থ) | `sheet-hero-header` → `kanji-stage-container` → বাকি প্যানেল। খোলার সাথেই অর্থ ও পাঠ চোখে পড়ে |

ফাইল: `js/views.js` (`sheetMarkup()`)

## ২. Reader: শব্দে ট্যাপ → বাংলা অর্থ popup
| আগে | পরে |
|---|---|
| শব্দে ট্যাপ করলেই সরাসরি কাঞ্জি ডিটেইল খুলতো (`data-action="open-kanji"`) | শব্দে ট্যাপ → `reader-word-popup`: **শব্দ + পাঠ (furigana reading) + বাংলা অর্থ** দেখায়; «কাঞ্জি বিস্তারিত» বোতাম চাইলে প্রথম কাঞ্জির ডিটেইল খোলে; «বন্ধ» বা বাইরে ক্লিকে বন্ধ। একক কাঞ্জিতে ট্যাপ আগের মতোই সরাসরি ডিটেইল |

ফাইল: `js/app.js` (`analyzeReaderText()`, `handleAction()`, `setView()`), `js/views.js` (`renderReader()`), `css/styles.css` (`.reader-word-pop`)

## ৩. Profile / আরও পেজ: ইংরেজি লেবেল বাংলায়
- শিরোনাম: `Profile / Your progress` → `প্রোফাইল / আপনার অগ্রগতি`
- ব্যাজ ৬টার নাম ও বিবরণ, «X of Y kanji learned», «Kanji Learner», «Continue with Google»
- স্ট্যাট ৪টা: `Learned / Day streak / Quiz accuracy / Saved kanji` → `শেখা / দিনের ধারাবাহিকতা / কুইজ সঠিকতা / সংরক্ষিত কাঞ্জি`
- সেকশন ও সেটিংস: `JLPT progress`, `মাইলফলক · Milestones`, `সেটিংস · Settings`, `রিডিং ডিসপ্লে · Reading display`, `Keyboard shortcuts`, `Installed`, `Install offline app`, `About`, `Reset all progress`, রিসেট ডায়ালগ (`Cancel/Reset`), ফুটার — **সব বাংলা** (brand `JLPT`, `Google` ছাড়া ব্যবহারকারী-মুখী ইংরেজি লেবেল ০)

ফাইল: `js/views.js` (`renderProfile()`)

## ৪. বাংলা সংখ্যা (১২৩) সঠিক glyph
| আগে | পরে |
|---|---|
| `Outfit` প্রথমে, `--font-bn` এ `Hind Siliguri` আগে; `--font-jp` এ বাংলা fallback নেই → JAR/JP ফন্টে বাংলা ডিজিট ভুল/অসমান glyph | `@font-face "BnDigits"` (`unicode-range: U+09E6-09EF`, `local("Noto Sans Bengali")` → `Hind Siliguri` → `Nirmala UI`); body ও `[lang="ja"]` স্ট্যাকে প্রথমে; `--font-bn`: `Noto Sans Bengali` প্রথম, `--font-jp`-এ শেষে বাংলা fallback |

ফাইল: `css/styles.css`

## build / verify
- `node scripts/build-data.js` — সফল (Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214)
- `node scripts/verify-ruby.js` — ৩৭০৩ চেক, ০ mismatch, ০ parentheses ruby — **PASSED**
- `node scripts/verify-build.js` — **`✓ ALL KANJITOMO CHECKS PASSED 100%`**
- `node --check` — `app.js`, `views.js`_clean

**মানব যাচাই দরকার (auditor):** লাইভে কাঞ্জি ডিটেইলের প্রথম স্ক্রিন, রিডার শব্দ popup, Profile পেজের সব লেবেল, এবং ১২৩ জাতীয় বাংলা সংখ্যার glyph। Builder লাইভ সাইট test করেনি।

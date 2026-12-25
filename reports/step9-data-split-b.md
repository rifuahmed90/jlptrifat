# ধাপ-৯(খ): `VOCAB` ও `GRAMMAR` আলাদা on-demand chunk-এ (`data-vocab.js`, `data-grammar.js`)

- **Commit:** `956311f` (push করা হয়নি; রিপোর্ট পরে `docs` commit-এ যোগ)
- **পরিবর্তিত ফাইল:** `scripts/build-data.js` (৪টি আউটপুট), `js/data-core.js` (VOCAB/GRAMMAR বাদ, খালি placeholder), `js/data-vocab.js` (নতুন), `js/data-grammar.js` (নতুন), `js/kanji-extra-loader.js` (`VocabDataLoader` + `GrammarDataLoader`), `js/views.js` (`WORD_LIST` rebuild, লোডিং ব্যানার, `DATA_META.words` কাউন্ট), `js/app.js` (on-demand hooks, search/quiz/reader guard, retry), `index.html` + `sw.js` (cache v114), `scripts/verify-build.js`
- **লাইভ টেস্ট:** করা হয়নি (AGENTS.md অনুযায়ী); সব ফল আসল ডেটা/কোড Node VM-এ চালিয়ে গণনা করা।

## ১. আকার: আগে / পরে

| ফাইল | Raw | Gzip (-9) | ভূমিকা |
|---|---|---|---|
| **আগে** `js/data-core.js` (v113) | **4,967 KB** | **938 KB** | প্রথম পেইন্টে VOCAB + GRAMMAR সহ |
| **পরে** `js/data-core.js` (v114) | **1,408 KB** | **257 KB** | প্রথম পেইন্ট: DATA_META, TAXONOMY, RADICALS, ২,৩৭৭ কাঞ্জির হালকা সূচক |
| **পরে** `js/data-vocab.js` | **3,074 KB** | **565 KB** | প্রথম ব্যবহারে on-demand (`VOCAB_CHUNK`, ৮,৩২৫ শব্দ) |
| **পরে** `js/data-grammar.js` | **485 KB** | **117 KB** | প্রথম ব্যবহারে on-demand (`GRAMMAR_CHUNK`, ২৭৫ প্যাটার্ন) |
| অপরিবর্তিত `js/data-kanji-extra.js` | 6,192 KB | 1,917 KB | প্রথম পেইন্টের পর idle-এ (ধাপ-৯ক) |
| `js/kanji-extra-loader.js` | 6 KB | ~2 KB | তিনটি chunk-এর লোডার + merge + retry |

**প্রথম লোড:** core **4,967 → 1,408 KB (−71.6%)**, gzip **938 → 257 KB (−72.6%)**। ধাপ-৯ক-এর আগের মনোলিথ (`11,117 KB` / `2,902 KB gzip`) থেকে প্রথম পেইন্ট এখন **−87.3% raw / −91.1% gzip**। VOCAB ও GRAMMAR কখনোই startup-এ লোড হয় না; প্রথম প্রয়োজনে dynamically `<script>` দিয়ে আসে।

**On-demand ট্রিগার:**
- `VocabDataLoader` → Kanji search, Words view / word search, kanji শিট, Reader, Printable, Quiz (`startQuiz`)।
- `GrammarDataLoader` → Grammar view (`setView("grammar")`)।
- `KanjiDataLoader` → আগের মতো `init()`-এ idle-এ শুরু, plus শিট / search / quiz-এ guard।

## ২. ডেটা হারানোর পরীক্ষা (আগে → পরে)

`build-data.js` চালানোর পর ভার্চুয়াল মেশিনে আগের (`HEAD~1`: `data-core.js` + `data-kanji-extra.js`) ও নতুন (৪টি chunk + তিনটি loader-এর `merge` ফাংশন) ডেটা **deep equality** যাচাই: `DATA_META` (`generated` ছাড়া), `TAXONOMY`, `VOCAB`, `RADICALS`, `GRAMMAR`, `KANJI` — **সব `true`** (serialized 8,941,320 অক্ষর, ০ পার্থক্য)।

| হিসাব | আগে (v113) | পরে (v114, merge-এর পর) |
|---|---|---|
| কাঞ্জি | 2,377 | 2,377 |
| শব্দ (`VOCAB` / `WORD_LIST`) | 8,325 / 8,325 | 8,325 / 8,325 |
| ব্যাকরণ (`GRAMMAR`) | 275 | 275 |
| Radical | 214 | 214 |
| উদাহরণ বাক্য (`examples`) | 3,703 | 3,703 |
| `strokeOrder` / `storyBn` | 2,377 / 2,377 | 2,377 / 2,377 |
| `DATA_META.words` | 8,325 | 8,325 |

`WORD_LIST` এখন `let` + `buildWordList()`/`rebuildWordList()` দিয়ে তৈরি; VOCAB merge হতেই পুনরায় সাজানো হয় (তাই ০-এ আটকে থাকে না)। Browse-এর Words রেফারেন্স কার্ডে `DATA_META.words` (8,325) দেখানো হয়, তাই VOCAB লোড হওয়ার আগেও সংখ্যা সঠিক। Merge-এর সময় সব `k._searchNorm` এবং `cachedVocabReadingMap` / `cachedVocabMeaningMap` / `cachedConjugatedReadingMap` মুছে দেওয়া হয়, এবং চাঙ্কের বড় global (`VOCAB_CHUNK`, `GRAMMAR_CHUNK`, `KANJI_EXTRA`) মেমরি থেকে মুছে ফেলা হয়।

## ৩. chunk না এলেও ক্র্যাশ নয়

- **লোডিং / রিট্রাই:** `dataLoadingBanner()` দিয়ে শিট, Words, Grammar-এ `⏳ … লোড হচ্ছে… একটু অপেক্ষা করুন`, আর `script.onerror()`-এ `⚠️ … লোড করা যায়নি — আবার চেষ্টা করুন` (`data-action="retry-data-load"`) দেখায়। রিট্রাই বাটন শুধু ব্যর্থ chunk-গুলোই আবার লোড করে, তারপর শিট ও বর্তমান ভিউ রিফ্রেশ করে।
- **VM-এ যাচাই (আসল কোড/ডেটা):**
  - Core-only অবস্থায় `renderHome()` (`hero-card`), `sheetMarkup()`, `renderWords()`, `renderGrammar()` সব ক্র্যাশ ছাড়াই রেন্ডার; তিন জায়গাতেই "লোড হচ্ছে" ব্যানার; Browse-এ `8,325` দেখা গেছে; স্টার্টআপে ০টি dynamic script তৈরি।
  - তিনটি loader-এ `retry()` + `onerror()` → সব `status = "error"`, শিট/Words/Grammar-এ রিট্রাই বাটন, `renderHome()` এখনো কাজ করছে।
  - Grammar chunk ব্যর্থ → `error` + রিট্রাই বাটন → `retry()` + `onload()` → `GRAMMAR.length = 275`, ব্যানার মুছে গেছে।
- **Search প্রস্তুতি (শর্ত ৩):**
  - `kanji-search` ইনপুটে `ensureDataChunks("kanji", "vocab")` অপেক্ষা করে; আগে `#kanji-grid`-এ "লোড হচ্ছে…" দেখায়, chunk এসে `searchQuery` অপরিবর্তিত থাকলে আবার `renderKanjiGrid()` চালায়। VOCAB মিল এখন সঠিকভাবে আসে (যাচাই: `tokyo` → `東京行銀`)।
  - `word-search` ইনপুটে `VocabDataLoader.ensure()` অপেক্ষা করে, তারপর `filterWords()` (যাচাই: `tokyo` → `9 words found`, প্রথমে `東京`)।
  - `startQuiz()` এখন কাঞ্জি-ডিটেইল + VOCAB দুটোই নিশ্চিত করে; `analyzeReaderText()`-এ VOCAB guard; `openKanji()` শিটে দুটো chunk-ই নিশ্চিত করে।

## ৪. ধাপ-৭ / ধাপ-৮ যাচাই (ভাঙেনি)

- **Search parity (বেসলাইন vs পরে, ১৩+১৩ কোয়েরি):** `tokyo`, `tōkyō`, `とうきょう`, `東京`, `Tōkyō`, `টোকিও`, `পানি`, `water`, `book`, `I`, `i`, `গাছ`, `tree` — Kanji ও Words উভয়ের প্রথম ১২টি ফলাফল **২৬/২৬ হুবহু মিল** (`badKanji: []`, `badWords: []`)। `getVocabReadingMap().size = 7,906` (রিডার/কুইজের শব্দ-ম্যাপ পুরো আছে)।
- **ধাপ-৮ quiz/mock:** ২৫ প্রশ্ন, `/60`/কাট-অফ নেই, সেকশন ভাঙতি ও JLPT অস্বীকৃতি আছে; সব ১৮টি পুরোনো চেক পাস।

## ৫. Service Worker ও Build / যাচাই

- **`sw.js`:** `CACHE_NAME = 'kanji-dark-v114'`; `APP_ASSETS`-এ `./js/data-core.js?v=114`, `./js/kanji-extra-loader.js?v=114`, `./js/data-kanji-extra.js?v=114`, **`./js/data-vocab.js?v=114`**, **`./js/data-grammar.js?v=114`** precache (অফলাইনেও সব chunk পাওয়া যাবে)। `index.html`-এ ৮টি `?v=114`, loader-এর `document.currentScript.src` থেকে `?v=114` স্বয়ংক্রিয়ভাবে chunk URL-এ যোগ হয়।
- **`node scripts/build-data.js`** ✓ (Kanji 2377, Vocabulary 8325, Grammar 275, Radicals 214, Examples 3703)
- **`node scripts/verify-ruby.js`** ✓ 3703 checked, 0 mismatch, 0 parentheses ruby
- **`node scripts/verify-build.js`** ✓ core-only + failure/retry + merged stats + ১৯টি চেক (নতুন search parity সহ) পাস
- **মানব যাচাই দরকার:** ব্রাউজারে প্রথম লোডে হোম দ্রুত আসছে কি না; Words/Grammar বা Kanji search প্রথমবার ব্যবহারে ছোট "লোড হচ্ছে" দেখে শব্দ/ব্যাকরণ আসছে কি না; নেটওয়ার্ক বন্ধ করে chunk ব্যর্থ করলে "আবার চেষ্টা করুন" কাজ করছে কি না; অফলাইনে (পুনরায় লোডের পর) Search, Words, Grammar, Mock Exam আগের মতোই কাজ করে কি না।

**বাকি:** নেই — ধাপ-৯(ক) ও (খ) সম্পন্ন। অডিটরের অনুমোদনের পর `master → main` push।

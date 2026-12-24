# ধাপ-৯(ক): `js/data.js` ভেঙে progressive loading (core + lazy kanji extra)

- **Commit:** `f8802b0` (push করা হয়নি)
- **পরিবর্তিত ফাইল:** `scripts/build-data.js` (দুটি আউটপুট), `js/data-core.js` (নতুন), `js/data-kanji-extra.js` (নতুন), `js/kanji-extra-loader.js` (নতুন), `js/data.js` (মুছে ফেলা হয়েছে — পুরোনো ১১ MB মনোলিথ), `index.html` + `sw.js` (cache v113), `js/views.js` (শিটে "লোড হচ্ছে" অবস্থা), `js/app.js` (লোডার হুক, search/quiz guard, retry), `css/styles.css` (`.sheet-data-loading`), `scripts/verify-build.js`
- **লাইভ টেস্ট:** করা হয়নি; সব ফল Node VM-এ আসল ডেটা/কোড চালিয়ে গণনা করা।

## ১. আকার: আগে / পরে

| ফাইল | Raw | Gzip | ভূমিকা |
|---|---|---|---|
| **আগে** `js/data.js` | **11,117 KB** | **2,902 KB** | সবকিছু একসাথে, প্রথম পেইন্টের আগে |
| **পরে** `js/data-core.js` | **4,967 KB** | **938 KB** | প্রথম পেইন্টের জন্য সিঙ্ক্রোনাস (_DATA_META, TAXONOMY, VOCAB, RADICALS, GRAMMAR + ২,৩৭৭ কাঞ্জির হালকা সূচক) |
| **পরে** `js/data-kanji-extra.js` | **6,192 KB** | **1,917 KB** | প্রথম পেইন্টের পর idle-এ লোড (প্রতি কাঞ্জির `examples`, `strokeOrder`, `storyBn`, `storyNoteBn`, `usageBn`, `components`, `radicalInfo`), `id` দিয়ে keyed |
| **পরে** `js/kanji-extra-loader.js` | 3 KB | ~1 KB | dynamic `<script>` লোড + merge + `_searchNorm` invalidate |

**প্রথম লোডের গুরুত্ব:** raw **11,117 → 4,967 KB (−55.3%)**, gzip **2,902 → 938 KB (−67.7%)**। Home-এ প্রথম পেইন্টে শুধু core প্রয়োজন; ৬.২ MB ডিটেইল পেছনে আসে।

**Core-এ রাখা কাঞ্জি-ফিল্ড (১৯টি):** `id, char, meaning, meaning_bn, meaningEn, level, listSource, strokes, categories, on, kun, onRomaji, kunRomaji, readingType, radical, onTts, kunTts, vocabIds, example` — Home, Browse তালিকা, ধাপ-৭-এর search, distractor ও প্রোফাইলের জন্য।
**Extra-এ নেওয়া ফিল্ড (৭টি):** `examples, strokeOrder, storyBn, storyNoteBn, usageBn, components, radicalInfo` — কাঞ্জি শিট, স্ট্রোক অ্যানিমেশন ও quiz-এর বাক্য-প্রম্পটের জন্য।

## ২. কোনো ডেটা হারানোর পরীক্ষা (আগে → পরে, merge-এর পর)

`build-data.js` এখন অজানা ফিল্ড বা ডুপ্লিকেট `id` পেলেই throw করে।merge-এর পর আসল `js/data.js`-এর সাথে **deep equality (key-order ও build timestamp উপেক্ষা করে)** যাচাই: `TAXONOMY`, `VOCAB`, `RADICALS`, `GRAMMAR`, `KANJI` — **সব `true`**; `DATA_META` (generated ছাড়া) `true`।

| হিসাব | আগে | পরে |
|---|---|---|
| কাঞ্জি | 2,377 | 2,377 |
| শব্দ (VOCAB) | 8,325 | 8,325 |
| Radical / Grammar | 214 / 275 | 214 / 275 |
| **উদাহরণ বাক্য (`examples`)** | **3,703** | **3,703** |
| `strokeOrder` / মোট stroke path | 2,377 / 25,089 | 2,377 / 25,089 |
| `storyBn` / `storyNoteBn` / `usageBn` | 2,377 / 247 / 246 | 2,377 / 247 / 246 |
| `components` / `radicalInfo` | 2,377 / 2,377 | 2,377 / 2,377 |
| `example` (প্রথম শব্দ) / `vocabIds` | 2,377 / 3,630 | 2,377 / 3,630 |
| `on` / `kun` / radical→kanji ref | 3,139 / 3,899 / 2,382 | 3,139 / 3,899 / 2,382 |

## ৩. নিরাপত্তা: extra chunk না এলেও অ্যাপ ভাঙবে না

- `js/kanji-extra-loader.js` প্রথম পেইন্টের পর `requestIdleCallback`/`setTimeout` দিয়ে `data-kanji-extra.js?v=113` লোড করে, `KanjiDataLoader.mergeExtra()` দিয়ে `KANJI` অবজেক্টগুলোতেই ফিল্ড যোগ করে (তাই `byChar`-এর রেফারেন্স অক্ষত), সব `_searchNorm` ক্যাশে মুছে দেয় (ধাপ-৭), এবং ৬ MB `KANJI_EXTRA` মেমরি থেকে মুছে ফেলে।
- **শিটে "লোড হচ্ছে":** extra প্রস্তুত না হলে `sheetMarkup()`-এ `.sheet-data-loading` ব্যানার (`⏳ বিস্তারিত তথ্য লোড হচ্ছে…`) দেখায়; লোড ব্যর্থ হলে `⚠️ …` + **"আবার চেষ্টা করুন"** (`data-action="retry-data-load"`) বাটন। `initStrokeViewer()` আগ থেকেই `strokeOrder` না থাকলে নিরাপদ।
- **অ্যাপ ক্র্যাশ না করা (VM-এ যাচাই):** core-only অবস্থায় `renderHome()` পুরো হোম রেন্ডার করেছে; `sheetMarkup()` লোডিং ব্যানার দিয়েছে; `script.onerror()`-এর পর status `error`, রিট্রাই বাটন দেখা গেছে, এবং কুইজ চালু হয়ে ১০টি প্রশ্ন তৈরি করেছে (কোনো hang নেই)।
- **Search / Quiz guard:**
  - `startQuiz()` শুরুতে `KanjiDataLoader.ensureExtra()` অপেক্ষা করে (error হলে core দিয়েই এগিয়ে যায় — infinite loop নেই)। যাচাই: core-only-এ `startQuiz('N5','mock','all')` স্থগিত হয়ে chunk লোডের পর ২৫টি প্রশ্ন তৈরি করেছে।
  - `kanji-search` ইনপুটে extra না থাকলে "লোড হচ্ছে…" দেখিয়ে এসে গেলে আবার গ্রিড রেন্ডার করে; `_searchNorm` invalidate হওয়ায় ধাপ-৭-এর ফলাফল অপরিবর্তিত।
  - শিট খোলা অবস্থায় extra এসে গেলে `onReady` → `refreshSheet()`। (Words/Grammar/RADICALS এখনো core-এ আছে, তাই ধাপ-খ বাকি।)

## ৪. ধাপ-৭ ও ধাপ-৮ যাচাই (ভাঙেনি)

- **ধাপ-৭ search:** ১৩টি কোয়েরি (`tokyo`, `tōkyō`, `とうきょう`, `東京`, `Tōkyō`, `টোকিও`, `পানি`, `water`, `book`, `I`, `i`, `গাছ`, `tree`) — Kanji ও Words উভয় ফলাফল আগের মতোই (১৩/১৩ OK)।
- **ধাপ-৮ quiz/mock:** reading `on` ১০ প্রশ্নে `promptEn` ফাঁস ০, অবৈধ কানা distractor ০; mock ফলাফলে `/60`/`কাট-অফ` নেই, সেকশন ভাঙতি ও JLPT অস্বীকৃতি আছে।

## ৫. Service Worker ও Build / যাচাই

- **`sw.js`:** `CACHE_NAME = 'kanji-dark-v113'`; `APP_ASSETS`-এ `./js/data-core.js?v=113`, `./js/kanji-extra-loader.js?v=113`, `./js/data-kanji-extra.js?v=113` precache (অফলাইনেও পুরো ডেটা পাওয়া যাবে)। `index.html`-এ ৮টি `?v=113`।
- **`node scripts/build-data.js`** ✓ (Kanji 2377, Vocabulary 8325, Radicals 214, Examples 3703)
- **`node scripts/verify-ruby.js`** ✓ 3703 checked, 0 mismatch, 0 parentheses ruby
- **`node scripts/verify-build.js`** ✓ core-only home + sheet loading state + merged stats (2377/3703/8325/214) + সব ১৮টি চেক পাস
- **মানব যাচাই দরকার:** ব্রাউজারে প্রথম লোডে হোম দ্রুত আসছে কি না; যেকোনো কাঞ্জি শিট খোলার সময় "লোড হচ্ছে" ব্যানার দেখা যায় ও কয়েক সেকেন্ডে বিস্তারিত/স্ট্রোক অ্যানিমেশন আসে কি না; অফলাইনে (পুনরায় লোডের পর) ডিটেইল শিট ও কুইজ কাজ করে কি না; Search ও Mock Exam আগের মতোই কাজ করছে কি না।

**বাকি (ধাপ-খ):** `VOCAB` (~3 MB) ও `GRAMMAR` (~327 KB) core-এ আছে; এগুলো আলাদা lazy chunk-এ নিলে প্রথম লোড আরও হালকা (~1.7 MB raw / ~270 KB gzip) হবে।

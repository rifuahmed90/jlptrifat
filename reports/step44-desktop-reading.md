# Step 44: Desktop Reading Mode — ডেস্কটপে পড়ার মতো সাজসজ্জা

**Date**: 2026-12-30
**Cache**: v152 → v153

## সমস্যা (আগে)
ডেস্কটপে (≥1200px) অ্যাপটি মোবাইল লেআউটকেই প্রশস্ত করে দেখাচ্ছিল:
- 96px আইকন-ওনলি রেল + এক কলামে লম্বা লম্বা কার্ড； পড়ার টেক্সট ১০০০+px জুড়ে ছড়িয়ে পড়ত।
- `word-card`, `word-list`, `word-jp`, `word-body`, `word-meaning`, `word-en`, `word-situation`, `word-tags`, `tag-pill`, `grammar-list`, `reader-content` সহ **37 টি ক্লাসের কোনো CSS নেই** — Words / Life তালিকা ব্রাউজারের ডিফল্ট inline text হিসেবে এক লম্বা অনুচ্ছেদের মতো দেখাত।
- কাঞ্জি ডিটেইল শিট (1080px) এক কলামে উপর থেকে নিচে লম্বা হয়ে যেত; তথ্যের কোনো বাম-ডান ভাগ ছিল না।

## কী বদলাল

### 1. অনুপস্থিত কম্পোনেন্ট স্টাইল (`css/styles.css`, সব স্ক্রিন)
- `.word-card` / `.word-list` / `.word-jp` / `.word-body` / `.word-meaning` / `.word-en` / `.word-situation` / `.word-tags` / `.tag-pill` (N5–N1 + soft): কার্ড আকারে সাজানো, বাংলা অর্থ প্রধান, ইংরেজি গৌণ, JLPT/POS/টপিক ট্যাগ, pitch accent ও স্পিকার বাটন সংরক্ষিত।
- `.grammar-list`, `.grammar-card`, `.grammar-nav-tabs`, `.reader-content` (max-width 70ch), `.sentence-situation` এবং বাকি ২০+ অনুপস্থিত ক্লাসের ন্যূনতম স্টাইল।
- নতুন কোনো রঙ যোগ করা হয়নি — শুধু Step 36-এর একক প্যালেটের `var(--...)` টোকেন ব্যবহার; সব `font-size` ≥ 11.5px।
- `.sheet-aside { display: contents; }` — মোবাইল/ট্যাবলেটে শিটের আগের DOM ক্রম ও চেহারা **একদম অপরিবর্তিত**।

### 2. ডেস্কটপ রিডিং লেআউট (`css/responsive.css`, শুধু ≥1200px + fine pointer)
- **লেবেলযুক্ত সাইডবার**: 96px আইকন রেল → 232px সাইডবার (আইকন + বাংলা লেবেল পাশাপাশি, উপরে `KanjiTomo · 漢字友` টাইটেল)।
- **এডিটোরিয়াল রিডিং কলাম**: `.view-head`-এ নিচের রেখা, 34px শিরোনাম, `max-width: 68ch` অনুচ্ছেদ; `.view` 1240px-এ সীমিত, সমান 44px প্যাডিং।
- **দুই কলাম তালিকা**: `.word-list` ও `.grammar-list` দুই কলামে; `.reader-content` 23px / 2.15 line-height।
- **কাঞ্জি বিস্তারিত = দুই কলামের অভিধান পাতা**:
  - বাঁ কলাম (320px, ≥1400px-এ 360px): স্টিকি `.sheet-hero-header` (বড় কাঞ্জি 104px, প্রধান পাঠ, বাংলা অর্থ 30px, মেটা ট্যাগ)।
  - ডান কলাম: স্টিকি ট্যাব বার + স্ক্রলযোগ্য কনটেন্ট (`max-width: 76ch`), `.vocab-row-main` ৩-কলাম গ্রিড (শব্দ / অর্থ / স্পিকার)।
  - উপরে ফুল-উইডথ ব্রেডক্রাম্ব স্ট্রিপ, নিচে ফুল-উইডথ পূর্ববর্তী/পরবর্তী কাঞ্জি নেভিগেশন।
- `body.quiz-focus` (ইমার্সিভ কুইজ) অপরিবর্তিত।

### 3. ন্যূনতম মার্কআপ (`js/views.js`)
- `sheetMarkup()`-এ `.sheet-hero-header`-এর চারপাশে একটিমাত্র `<div class="sheet-aside">` যোগ (ডেটা, FSRS-6, কুইজ বা ইভেন্ট হ্যান্ডলার কিছুই বদলায়নি)।

### 4. Cache v153
- `index.html`: ৮ টি `?v=153`
- `sw.js`: `CACHE_NAME = 'kanji-dark-v153'` + ৫ টি asset `?v=153`
- `scripts/verify-build.js`: সব cache check `v153`/`cache153` + নতুন **Step 44 Desktop Reading Check** (৭ টি যাচাই)।

## আগে / পরে সংখ্যা
| আইটেম | আগে | পরে |
|---|---|---|
| CSS-হীন views.js ক্লাস | 37 | 4 (`main-word-panel`, `main-sentence-panel`, `stage-stroke-path`, `radical-panel` — শুধু হুক ক্লাস, নিজস্ব স্টাইল প্রয়োজন নেই) |
| Desktop নেভ রেল প্রস্থ | 96px | 232px (লেবেলসহ) |
| Desktop কাঞ্জি শিট কলাম | 1 | 2 (320px + কনটেন্ট) |
| Desktop word / grammar তালিকা কলাম | 1 (unstyled) | 2 |
| Cache | v152 | v153 |

## যাচাই
- `node scripts/build-data.js`: Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB — ✅
- `node scripts/verify-ruby.js`: 3703 checked, 0 mismatches, 0 parentheses ruby — ✅
- `node scripts/verify-build.js`: `✓ ALL KANJITOMO CHECKS PASSED 100%!` (Step 36 সব `true`, Step 43 সব `true`, Step 44 সব `true`, `cache153: true`) — ✅
- CSS brace balance: `styles.css` 1430/1430, `responsive.css` 200/200 — ✅
- `data/*.json` অপরিবর্তিত; FSRS-6 weights/অ্যালগরিদম ও কুইজ আচরণ অপরিবর্তিত; মোবাইল/ট্যাবলেট (<1200px) CSS অপরিবর্তিত।

## মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- Desktop ≥1200px: বাম সাইডবারের লেবেল, কাঞ্জি বিস্তারিত শিটের বাঁ-ডান ভাগ ও স্টিকি হিরো, Words/Life/Grammar তালিকার দুই কলাম ও পড়ার আরাম।
- নতুন `.word-card` পুরোনো মোবাইল স্ক্রিনে (≤599px) সঠিকভাবে ভাঁজ খায় কিনা।
- কোনো horizontally overflow বা ট্যাব/স্ক্রল আটকানো আছে কিনা।

## Commit
- `40e080b` — feat(step44): desktop reading mode, complete card styles, cache v153
- `step44-report` — এই রিপোর্টে commit হ্যাশ যোগ (push করা হয়নি; auditor অনুমোদনের পর `git push origin master:main`)

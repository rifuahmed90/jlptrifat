# Step 52: ছোট polish (live যাচাইয়ে ধরা পড়া ৬টি ত্রুটি)

**Date**: 2026-12-31
**Cache**: v160 → v161
**Scope**: শুধু `css/styles.css`, `css/responsive.css`, `js/views.js`, `index.html`, `sw.js`, `scripts/verify-build.js`। **Data/FSRS/progress/palette token কোথাও হাত দেওয়া হয়নি; live test করা হয়নি (auditor যাচাই করবে)।**

## শুরুতেই নোট (ধরা পড়া ত্রুটি)
- নিজের যাচাইয়ে Step 48 spacing-scale গার্ড নতুন `.word-card.has-speak`-এ `38px` literal ধরেছে → তৎক্ষণাৎ `calc(var(--space-4) + var(--space-8))` (scale token) দিয়ে ঠিক করা হয়েছে; পরে `verify-build.js` ১০০% pass করেছে। কোনো অমীমাংসিত ত্রুটি নেই।

## ৬টি পরিবর্তন ও মূল কারণ

### 1. শিটের বাম কার্ডের নিচে বড় ফাঁকা জায়গা
**কারণ**: `css/responsive.css`-এ `.sheet-aside` `grid-row: 4 / span 2` + `.sheet`-এ `align-items: stretch` থাকায় aside-ট পুরো grid area জুড়ে প্রসারিত হতো; ভেতরে শুধু `.sheet-hero-header` থাকায় কার্ডের নিচে খালি জায়গা ও `border-right` লম্বা দেখাতো।
**ফিক্স**: `.sheet-aside`-এ `align-self: start; height: auto;` যোগ করেছি → এখন aside-এর উচ্চতা content অনুযায়ী; `max-height` ও `overflow-y: auto` অপরিবর্তিত (বড় হলে স্ক্রল হয়)।

### 2. «Word Builder» নাম বদল
`js/views.js` (`okurigana-panel` summary): `🧩 ওকুরিগানা বনাম জোড়-কাঞ্জি মাস্টারি · Word Builder` → **`🧩 পড়ার ধরন: একা বনাম জোড়ায়`**। প্যানেলের ভেতরের তুলনামূলক কনটেন্ট অপরিবর্তিত।

### 3. Home-এ ডুপ্লিকেট «আজকের কাঞ্জি»
`heroCardMarkup()`-এ `<h2 class="home-section-title">আজকের কাঞ্জি</h2>` ও `<span class="eyebrow"><span class="live-dot"></span> আজকের কাঞ্জি</span> দুইবার ছিল। দ্বিতীয় `.eyebrow` span সরানো হয়েছে; semantic `<h2>` রাখা হয়েছে।

### 4. Home stat কার্ড লম্বা / উপরে ফাঁকা
**কারণ**: `@media (min-width: 860px)`-এ `.home-focus-band { align-items: stretch }` থাকায় `.home-stat-strip` পাশের লম্বা `.home-next-card`-এর উচ্চতায় টেনে দীর্ঘ হতো; ডেস্কটপে `.stat`-এর `padding: var(--space-5) var(--space-4)` (২০px) ফাঁকা বাড়িয়েছিল।
**ফিক্স**: `.home-focus-band { align-items: center }`, `.home-stat-strip .stat`-এ `align-items: center; justify-content: center; text-align: center;` এবং ডেস্কটপ padding `var(--space-5) var(--space-4)` → `var(--space-3) var(--space-4)`। সংখ্যা এখন উল্লম্ব ও অনুভূমিকভাবে মাঝখানে।

### 5. Words কার্ডে speaker বাটনের অসমান জায়গা + «Tapto listen»
**কারণ**: `.word-card` `flex-wrap: wrap`-এ `.speak-btn` শেষ flex item ছিল; ভিন্ন কার্ডের লেখা/ট্যাগ লাইন ভাঙার কারণে বাটনের অবস্থান নড়তো। `results-meta-hint`-এ `Tap ${icon("volume", 11)} to listen` লেখায় আইকনের চারপাশে ফাঁকা স্পষ্ট ছিল না।
**ফিক্স**:
- `.word-card { position: relative; }`, `.word-card.has-speak { padding-right: calc(var(--space-4) + var(--space-8)); }`, `.word-card > .speak-btn { position: absolute; right: var(--space-4); top: 50%; transform: translateY(-50%); }` (+ `:active` press scale বজায়)।
- `wordListMarkup()`-এ `<article class="word-card${w.tts ? " has-speak" : ""}">` যাতে `tts` না থাকলে অতিরিক্ত padding না পড়ে।
- hint: `${icon("volume", 11)}<span>Tap to listen</span>` — আইকনের পাশে স্পষ্ট **«Tap to listen»**।

### 6. Desktop sidebar scroll-এ হারিয়ে যাওয়া
**মূল কারণ**: `css/styles.css`-এ `html, body { overflow-x: hidden; }`। CSS স্পেসিফিকেশন অনুযায়ী `overflow-x: hidden` সেই element-এ `overflow-y: auto` বানিয়ে দেয় → অর্থাৎ একটি নতুন scroll container তৈরি হয়, ফলে ভেতরের `position: sticky` sidebar viewport-এর বদলে সেই container-এ আটকে যায় ও স্ক্রলে হারিয়ে যায়।
**ফিক্স**: `html, body`-তে `overflow-x: clip` (clip কোনো scroll container বানায় না; `.app-shell`-এ আগে থেকেই `overflow-x: clip` ছিল) + desktop `.bottom-nav`-এ `align-self: start`। `body.sheet-open { overflow: hidden }` (modal lock) অপরিবর্তিত।

## Count before / after

| আইটেম | আগে | পরে |
|---|---|---|
| `.sheet-aside` desktop `align-self: start; height: auto` | ০ | ১ |
| তথ্য ট্যাবে «Word Builder» লেবেল | ১ | ০ |
| তথ্য ট্যাবে «পড়ার ধরন: একা বনাম জোড়ায়» | ০ | ১ |
| Home-এ «আজকের কাঞ্জি» occurrence (`js/views.js`) | ২ | ১ |
| `.home-focus-band` desktop `align-items` | `stretch` | `center` |
| `.home-stat-strip .stat` desktop vertical padding | `var(--space-5)` (20px) | `var(--space-3)` (12px) |
| `.word-card` `position: relative` + `.has-speak` + absolute `.speak-btn` | ০ | ১ সেট |
| `results-meta-hint` «Tap to listen» | `Tap [icon] to listen` | `[icon] Tap to listen` |
| `html, body` `overflow-x` | `hidden` × ২ | `clip` × ২ |
| Desktop `.bottom-nav` `align-self: start` | ০ | ১ |
| Cache | v160 | v161 |
| Kanji / Vocabulary / Grammar / Radicals / Examples | 2376 / 8136 / 275 / 214 / 3703 | অপরিবর্তিত |
| FSRS weights / data-action / palette token | অপরিবর্তিত | অপরিবর্তিত |

## যাচাইয়ের ফলাফল

| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB ✅ (শুধু `DATA_META.generated` timestamp বদলেছে) |
| `node scripts/verify-ruby.js` | Total checked: 3703, Mismatches: 0, Parentheses ruby: 0 ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` ✅ |

**নতুন Step 52 Live Polish Check** (`scripts/verify-build.js`):
```
asideContentHeight: true, readingTypeLabel: true, singleTodayKanjiLabel: true,
statCardsCompactCentered: true, wordCardsSpeakerAligned: true,
desktopSidebarSticky: true, cache161: true
```
এছাড়া Step 48 spacing/font/palette guard (`oldHexCount: 0`, `outOfScaleSpacing: 0`, `nonGlyphFontPx: 0`, `badWeights: 0`) ও Step 47/49/50/51 সব চেক pass।

Cache sync: `index.html` 8 × `?v=161`; `sw.js` `kanji-dark-v161` + 5 × `?v=161`; পুরোনো `?v=160` কোথাও নেই।

## অপরিবর্তিত
`data/*.json`, FSRS-6 21 weight/অ্যালগরিদম, localStorage/Firebase progress, কুইজ/মক, সব `data-action`, `:root` palette/spacing/font token, `UI_PALETTE`, `theme-color`/`manifest.json`।

## মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- 1920px-এ শিটের বাম কার্ডের নিচে ফাঁকা গেছে কিনা; তথ্য ট্যাবে নতুন লেবেল «পড়ার ধরন: একা বনাম জোড়ায়» দেখা যাচ্ছে কিনা।
- Home-এ «আজকের কাঞ্জি» একবার ও stat কার্ড সংখ্যা মাঝখানে কিনা; Words কার্ডে speaker বাটন সব কার্ডে একই ডান জায়গায় ও «Tap to listen» স্পষ্ট কিনা।
- দীর্ঘ পেজ স্ক্রল করলে desktop sidebar (বাম nav rail) স্টিকি থাকছে কিনা; মোবাইলে কোনো horizontal overflow তৈরি হয়নি কিনা।

## Commit
- `f17851c` — fix(step52): polish sheet aside, home stats, words speaker, sticky sidebar, cache v161
- `git push origin master:main` — auditor অনুমোদন/নির্দেশ অনুযায়ী করা হয়েছে।

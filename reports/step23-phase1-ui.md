# ধাপ-২৩ (ফেজ ১): UI + FSRS-6 স্থিতিশীলতা

- **Commit:** `d5940dd` (পুশ: auditor অনুমোদনের পর)
- **Cache v132:** `index.html` (`?v=132`, ৮টি) ও `sw.js` (`kanji-dark-v132`); `verify-build.js`-এর cache চেক v132-এ সিঙ্ক

## ১. Bottom nav highlight
| আগে | পরে |
|---|---|
| `reader` → `browse` highlight (রিডারে লাইব্রেরি জ্বলতো) | `reader` → `reader` (রিডার highlight) |
| `more` → `profile` highlight (কোনো nav-ই জ্বলতো না) | `more` / `profile` / `settings` → `more` (আরও highlight) |
| `.nav-item.active`: শুধু রঙ + আইকন পিল | নম্র পিল ব্যাকগ্রাউন্ড + ১px inset রিং + `font-weight:700` + আইকনে রিং ও `-1px` উত্থান — active স্পষ্ট |

ফাইল: `js/app.js` (`render()` navView ম্যাপ), `css/styles.css` (`.nav-item.active`)

## ২. Flashcard Again/Hard/Good/Easy (কাটা বন্ধ)
| আগে | পরে |
|---|---|
| `Again · ভুলে গেছি (1)` + `X দিন · সেশনে আবার আসবে`, ৪-কলামে দীর্ঘ লেখা | ছোট লেবেল `ভুল (1)` / `কষ্ট (2)` / `মনে আছে (3)` / `সহজ (4)` + `<small>interval</small>`; আইকন ও দীর্ঘ ব্যাখ্যা বাদ |
| `.flashcard-rate-row`: `repeat(4, 1fr)` | `repeat(4, minmax(0, 1fr))`; `.btn` `min-width:0`, `white-space:normal`, ellipsis গার্ড; **≤430px-এ 2×2 গ্রিড** → 360px-এ কিছু কাটবে না |

ফাইল: `js/views.js` (`renderQuizActive()`), `css/styles.css`, `css/responsive.css`

## ৩. Print CSS — কাঞ্জি ডিটেইল পুরো ছাপা
| আগে | পরে |
|---|---|
| `@media print`-এ `.sheet` কে `display:none` — কাঞ্জি ডিটেইল ছাপালে খালি আসতো | `.sheet` / `.sheet.open` → `position:static`, `visibility:visible`, `max-height:none`, `overflow:visible`, সাদা পৃষ্ঠা; `body.sheet-open .view` লুকানো (পেছনের পেজ আসে না); `.sheet-scrim`, handle, close/back/fav বোতাম লুকানো |

ফাইল: `css/styles.css` (`@media print`)

## ৪. ভুয়া FSRS optimizer বাদ
| আগে | পরে |
|---|---|
| `optimizeFsrsFromHistory()` / `maybeOptimizeFsrs()` `w8` পরিবর্তন, `state.fsrsTuned` সেভ, `আডাপটিভ টিউনড ✓` ব্যাজ | **০** অপটিমাইজার; FSRS-6-এর **২১টি default weight স্থির** (`w8 = 1.8722`); ব্যাজ বাদ |
| `applyTunedFsrsWeights()`, `FSRS_DEFAULT_W8`, `fsrsTuned` (state/merge/firebase-sync/views) | সব বাদ; পুরনো saved state-এ `fsrsTuned` থাকলে নিরাপদভাবে উপেক্ষা হয়, `srs` / `reviewLog` / `learned` অক্ষুণ্ণ |

ফাইল: `js/app.js`, `js/views.js`, `js/firebase-sync.js`

## build / verify
- `node scripts/build-data.js` — সফল (Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214)
- `node scripts/verify-ruby.js` — ৩৭০৩ চেক, ০ mismatch, ০ parentheses ruby — **PASSED**
- `node scripts/verify-build.js` — **`✓ ALL KANJITOMO CHECKS PASSED 100%`** (FSRS weights 21 exact ✓)
- `node --check` — `app.js`, `views.js`, `firebase-sync.js`_clean

**মানব যাচাই দরকার (auditor):** লাইভ 360px স্ক্রিনে ফ্ল্যাশকার্ড বোতাম কাটছে কি না, রিডার/আরও nav highlight, এবং কাঞ্জি ডিটেইল প্রিন্ট প্রিভিউ। Builder লাইভ সাইট test করেনি।

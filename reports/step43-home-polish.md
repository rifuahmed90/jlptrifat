# Step 43: Home desktop polish + Google বাটন ঠিক করা

**Date**: 2026-12-29
**Cache**: v150 → v151

## কী বদলাল

### 1. Google বাটন (`css/styles.css`)
- `:root`-এ `--google-ink: #1F1F1F`, `--google-surface: #FFFFFF`, `--google-hover: #F1F3F4` টোকেন যোগ।
- `.google-mini-btn`: আগে সাদা background-এ `rgba(var(--primary-rgb), 0.12)` রঙের লেখা ছিল (পড়া যেতো না) → এখন সাদা background-এ গাঢ় `#1F1F1F`, `min-height: 42px`, `font-size: 13.5px`, `white-space: normal`, সব screen size-এ পড়া যায়।
- `.btn.google-btn`: `color: var(--google-ink)`, `min-height: 44px`, hover `#F1F3F4`।
- `.hab-google-badge`: সাদা surface + `#1F1F1F`; `icon("google")` ব্র্যান্ড রঙ (#4285F4/#34A853/#FBBC05/#EA4335) অপরিবর্তিত।

### 2. Desktop ≥1024px পুরো app center (`css/responsive.css`)
- `.app-shell { max-width: min(calc(100% - 48px), 1500px); margin-inline: auto; }` (≥1024px ও ≥1200px নভ-রেল ব্লকে) — sidebarসহ পুরো app মাঝখানে, বাম-ডান ফাঁকা সমান।

### 3. অগ্রগতি কার্ড (`js/views.js` + `css/responsive.css`)
- Desktop-এ ring ও লেখা উল্লম্ব/অনুভূমিকভাবে মাঝখানে (`align-items: center; text-align: center; justify-content: center`)।
- ডানদিক ফাঁকা না রাখতে `.progress-insights` যোগ: **দিনের ধারা / আজকের due / মোট শিখা** — mobile-এ `display: none`, শুধু ≥1024px-এ দেখানো (mobile layout অপরিবর্তিত)।

### 4. জীবন-ধারা কার্ড (`js/views.js` + `css/responsive.css`)
- Desktop-এ `height: auto; min-height: 0; overflow: visible`, লেখা কাটবে না।
- বাটনের ইংরেজি `Life track` → বাংলা **জীবন-ধারা দেখুন** (`data-action="open-life"` অপরিবর্তিত)।

### 5. Hero কার্ড (`css/responsive.css`)
- `display: flex; flex-direction: column; justify-content: center` — content উল্লম্বভাবে মাঝখানে।
- অতিরিক্ত উচ্চতা কমানো: `.hero-char` 132px → 112px, padding 22/24 → 16/18, `.hero-tap` padding 18/10 → 6/4, `.hero-actions` margin-top 8px।

### 6. Cache v151
- `index.html`: ৮ টি `?v=151`; `sw.js`: `CACHE_NAME = 'kanji-dark-v151'` + ৫ টি asset `?v=151`।

### 7. `scripts/verify-build.js`
- সব cache check `v151`/`cache151`; নতুন Step 43.check যোগ (`googleInk`, `desktopCentered`, `progressCentered`, `lifeBanglaBtn`, `heroCompact`)।

## যাচাই
- `node scripts/build-data.js`: Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB — ✅
- `node scripts/verify-ruby.js`: 3703 checked, 0 mismatches, 0 parentheses ruby — ✅
- `node scripts/verify-build.js`: `✓ ALL KANJITOMO CHECKS PASSED 100%!` (Step 36 সব `true`, Step 43 সব `true`, `cache151: true`) — ✅
- `git diff`: `css/responsive.css`, `css/styles.css`, `index.html`, `js/views.js`, `scripts/verify-build.js`, `sw.js` + এই রিপোর্ট; `data/*.json` ও `js/data-*.js` অপরিবর্তিত; FSRS-6 ও ডেটা আচরণ অপরিবর্তিত।

## মানুষের চোখে যাচাইপ্রয়োজন
- Desktop ≥1024px-এ app-এর বাম-ডান সমান ফাঁক, অগ্রগতি কার্ডের insights ও Hero-এর কমপ্যাক্ট উচ্চতা auditor যাচাই করবেন।

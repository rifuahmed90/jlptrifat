# Step 42: Home collapse সরাও · Desktop Home বড় ও গোছানো

**Date**: 2026-12-29
**Cache**: v149 → v150

## কী বদলাল

### 1. `js/views.js` — fold সরানো ও নতুন ক্রম
- `<details class="home-more-fold">`, `<summary class="home-more-summary">`, `<div class="home-more-body">` সম্পূর্ণ সরানো; ভেতরের সব section এখন সরাসরি `.home-sections`-এ দেখানো হয়।
- নতুন ক্রম: **CTA → stat strip → hero → SRS dashboard → Study Toolkit → অগ্রগতি → পরবর্তী কাঞ্জি → লেভেল → জীবন-ধারা** (এরপর সাইন-ইন না থাকলে account bar)।
- `studySessionHomeCardMarkup()` এখন `renderHome()`-এ যুক্ত (আগে শুধু ডিফাইন ছিল, রেন্ডার হতো না)।
- প্রতিটি section-এ বাংলা `<h2 class="home-section-title">`heading: আজকের পাঠ, আজকের কাঞ্জি, রিভিশন ড্যাশবোর্ড, স্টাডি টুলকিট, অগ্রগতি, পরবর্তী কাঞ্জি, লেভেল, জীবন-ধারা। `Up next` / `Levels` ইংরেজি heading বাংলায় আনা হয়েছে।
- ডেটা, FSRS-6 weights/সূত্র, কুইজ/রিভিউ আচরণ অপরিবর্তিত; mobile-এ শুধু fold উঠেছে।

### 2. `css/styles.css` + `css/responsive.css` — Desktop (≥1024px)
- fold CSS সরিয়ে `.home-section-title`, `.home-sections` যোগ করা হয়েছে (mobile: এক কলাম, 14px gap)।
- ≥860px: `.home-sections` দুই কলাম bento; ≥1024px: `.view[data-view="home"]` `max-width: 1200px`, স্পেসিফিক দুই কলাম grid —
  - Row 1: `.srs-card` + `.home-toolkit-card`
  - Row 2: `.progress-card` + `.up-next-section`
  - Full width: `.levels-section`, `.life-card`, `.home-account-bar`
- Hero পুরো প্রস্থে: `.hero-tap` দুই কলাম grid, `.hero-char` `132px` মাঝখানে, `.hero-info` পাশে (meaning 28px, reading 15px), `.hero-actions` পুরো প্রস্থ জুড়ে 3-কলাম — ডানদিক ফাঁকা নেই।

### 3. Cache v150
- `index.html`: সব ৮ টি `?v=150`
- `sw.js`: `CACHE_NAME = 'kanji-dark-v150'`, ৫ টি asset `?v=150`

### 4. `scripts/verify-build.js`
- Step 35 `orderOk` ও Step 36 `s36Home` নতুন 9-sec ক্রম, `noFold`, `banglaHeadings`, `desktopGrid` অনুযায়ী আপডেট; সব cache check `v150`/`cache150`।

## যাচাই
- `node scripts/build-data.js`: Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB — ✅
- `node scripts/verify-ruby.js`: 3703 checked, 0 mismatches, 0 parentheses ruby — ✅
- `node scripts/verify-build.js`: `✓ ALL KANJITOMO CHECKS PASSED 100%!` (`orderOk: true`, `order: true`, `noFold: true`, `banglaHeadings: true`, `desktopGrid: true`, `cache150: true`, `Home quick drills: true`) — ✅
- `git diff origin/main --stat`: `css/responsive.css`, `css/styles.css`, `index.html`, `js/views.js`, `scripts/verify-build.js`, `sw.js` + এই রিপোর্ট — এর বাইরে কিছু নেই; `data/*.json` ও `js/data-*.js` অপরিবর্তিত।

## মানুষের চোখে যাচাইপ্রয়োজন
- Desktop ≥1024px-এ Hero-এর কাঞ্জি সেন্টারিং ও দুই কলাম বেন্টোর ভিজ্যুয়াল ভারসাম্য auditor যাচাই করবেন।

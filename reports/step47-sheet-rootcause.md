# Step 47: শিটের overlap — আসল কারণ ও প্রমাণসহ সমাধান

**Date**: 2026-12-31
**Cache**: v155 → v156
**Scope**: Desktop ≥1200px (fine pointer) দুই-কলাম শিট ঠিক করা; <1200px মোবাইল/ট্যাবলেট অপরিবর্তিত

## 1. 1920px-এ reproduce ও মূল কারণ (অনুমান নয়, DOM প্রমাণ)

`1920×1080` viewport-এ «六» কাঞ্জির শিট খুলে DOM geometry মাপা হয়েছিল। আগের fix (Step 46) কাজ না করার কারণ:

### মূল কারণ: CSS Grid-এর explicit `grid-row: 5; grid-column: 2` (একই grid cell-এ একাধিক দৃশ্যমান panel)

`js/views.js`-এ একই শিটের HTML-এ **৯টি** `.sheet-tab-panel` তৈরি হয় — প্রতিটি ট্যাবে ৩টি করে (`main`: ৩, `learn`: ৩, `info`: ৩)। সক্রিয় ট্যাবের ৩টি panel-ই `hidden` ছাড়াই দৃশ্যমান থাকে।

Desktop-এ `css/responsive.css`-এ `.sheet` হলো `display: grid` (`grid-template-columns: 320px minmax(0, 1fr)`), এবং **প্রতিটি** `.sheet-tab-panel`-কে স্পষ্টভাবে `grid-column: 2; grid-row: 5;` দেওয়া ছিল। ফলে একই ট্যাবের ৩টি দৃশ্যমান panel একই grid cell-এ বসে একে অপরের ওপর চাপ দেয়। এটি `position`, `transform`, `animation` বা `z-index`-এর সমস্যা নয় — **grid placement-এর সমস্যা**।

**Fix-এর আগের measurement (1920×1080, «六», মূল ট্যাব)** — ৩টিpanel-এর সবই `grid-column: 2/auto`, `grid-row: 5/auto`, `top: 424`, `left: 745`:

| Panel | Top | Bottom | Height |
|---|---|---|---|
| ১ (প্রধান শব্দ) | 424 | 770 | 345 |
| ২ (ব্যবহার নোট) | 424 | 475 | 51 |
| ৩ (SRS কার্ড) | 424 | 609 | 185 |

প্রমাণ ছবি: `reports/step47-before-main.png` — SRS কার্ড প্রধান শব্দের ওপর বসেছে।

### দ্বিতীয় স্তরের কারণ (fix-এর পরে ধরা পড়েছে): flex item-এর default `flex-shrink: 1`

একই কনটেন্ট ফ্লো কনটেইনারে আনার পর `.sheet-panels`-এর ভেতর `.sheet-tab-panel`-এর `min-height: 0` থাকায় default `flex-shrink: 1`-এ panel তিনটিকে সঙ্কুচিত করে ভেতরের কনটেন্ট overflow করে পরের panel-এর ওপর বসছিল («শিখুন» ট্যাবে দেখা গেছে)। `.sheet-tab-panel { flex: 0 0 auto; }` দিয়ে panel-এর প্রাকৃতিক উচ্চতা রক্ষা করা হয়েছে; স্ক্রল করে একমাত্র `.sheet-panels` কনটেইনার।

## 2. যা ঠিক করা হয়েছে (z-index দিয়ে ঢাকা হয়নি)

| ফাইল | পরিবর্তন |
|---|---|
| `js/views.js` | ৯টি `.sheet-tab-panel`-কে একটিমাত্র `<div class="sheet-panels">` দিয়ে ঘেরা; সব panel এখন একই flow কনটেইনারের সাধারণ child |
| `css/responsive.css` | `.sheet-panels` কে `grid-column: 2; grid-row: 5; display: flex; flex-direction: column; max-height: calc(min(88dvh, 900px) - 280px); overflow-y: auto;`; `.sheet-tab-panel` থেকে `grid-column/grid-row/max-height/overflow-y` সরানো, `flex: 0 0 auto` ও পরপর panel-এর মাঝে `margin-top: 12px` |
| `js/app.js` | `resetSheetScroll()`-এ `.sheet-panels` যোগ; `refreshSheet()`-এ `.sheet-panels`-এর scroll position সংরক্ষণ |
| `index.html` / `sw.js` | Cache v155 → v156 (৮টি `?v=156`, `kanji-dark-v156` + ৫টি asset `?v=156`) |
| `scripts/verify-build.js` | Cache চেক v156-এ আপডেট, Step 44 `twoColumnSheet` চেক নতুন কাঠামোর সঙ্গে মিলানো, নতুন **Step 47 Sheet Root Cause Check** (৬টি যাচাই) |

দুই-কলাম লেআউট নির্ভরযোগ্যভাবে ঠিক হয়েছে, তাই এক-কলামে ফেরত যাওয়ার প্রয়োজন হয়নি।

## 3. 1920px-এ পরের প্রমাণ (উপর থেকে শুরু, overlap = 0)

| ট্যাব | দৃশ্যমান panel | Panel সীমানা (top→bottom) | Overlap | ScrollTop | Screenshot |
|---|---|---|---|---|---|
| মূল | ৩ | 331→654, 666→695, 707→869 | **0** | 0 | `reports/step47-tab-main.png` |
| শিখুন | ৩ | 313→1305, 1317→1752, 1764→1988 | **0** | 0 | `reports/step47-tab-learn.png` |
| তথ্য | ৩ | 313→402, 414→1552, 1564→2057 | **0** | 0 | `reports/step47-tab-info.png` |

অতিরিক্ত স্ট্রেস চেক (`六`, `休`, `語`, `漢` × `main/learn/info` = ১২ কেস): **সব ১২ কেসে `overlaps: 0`, `panels: 3`, `scrollTop: 0`**।
অন্য viewport: `1280×900` → `overlaps: 0`, horizontal overflow `false`; `390×844` → `.sheet-panels` `display: block` (মোবাইল অপরিবর্তিত), horizontal overflow `false`।

## 4. Count before / after

| আইটেম | আগে | পরে |
|---|---|---|
| `.sheet-tab-panel` সংখ্যা (HTML) | ৯ | ৯ (অপরিবর্তিত) |
| `.sheet-panels` wrapper | ০ | ১ |
| সক্রিয় ট্যাবে দৃশ্যমান panel | ৩ (একই grid cell-এ overlapping) | ৩ (একই flow-তে ক্রমান্বয়ে, ০ overlap) |
| Desktop panel-এর `grid-row` | `5` (সব panel-এ) | নেই (wrapper-এ `grid-row: 5`) |
| Cache | v155 | v156 |
| Kanji / Vocabulary / Grammar / Radicals / Examples | 2376 / 8136 / 275 / 214 / 3703 | 2376 / 8136 / 275 / 214 / 3703 (অপরিবর্তিত) |

## 5. যাচাইয়ের ফলাফল

| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB — ✅ |
| `node scripts/verify-ruby.js` | Total checked: 3703, Mismatches: 0, Parentheses ruby: 0 — ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` — Step 47: `singlePanelsWrap: true, sharedFlowContainer: true, panelsNotGridItems: true, panelsNoShrink: true, scrollReset: true, cache156: true` — ✅ |
| CSS brace balance | `styles.css` 1460/1460, `responsive.css` 234/234 — ✅ |

## 6. অপরিবর্তিত
`data/*.json`, FSRS-6 weights/অ্যালগরিদম, কুইজ, সব `data-action`, <1200px মোবাইল/ট্যাবলেট লেআউট।

## 7. মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- 1920px-এ দুই-কলাম শিটের তিন ট্যাবের screenshots ও স্ক্রল আচরণ।
- লাইভ push-এর পর Service Worker v156 সক্রিয় হয়ে পুরনো v155 ক্যাশ বাদ দিচ্ছে কিনা।

## Commit
- `293de69` — fix(step47): sheet panel flow root cause, cache v156
- `step47-report` — এই রিপোর্টে commit হ্যাশ যোগ (`git push origin master:main` করা হয়েছে)

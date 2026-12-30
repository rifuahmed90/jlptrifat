# Step 46: কাঞ্জি শিটের overlap ঠিক করা (জরুরি)

**Date**: 2026-12-30
**Cache**: v154 → v155
**Scope**: Desktop ≥1200px (fine pointer) + sentence translation; **mobile অপরিবর্তিত**

## মূল কারণ
Step 44-এ ডেস্কটপ শিটে `.sheet`-কে `overflow: hidden` + নির্দিষ্ট `height: min(88dvh, 900px)` দেওয়া হয়েছিল, আর স্ক্রল চলত ভেতরের `.sheet-tab-panel`-এ। কিন্তু `openKanji()` / `switchSheetTab()` / `refreshSheet()` শুধু বাইরের `sheet.scrollTop = 0` রিসেট করত — ভেতরের pane-এর scroll position থেকেই যেত। ফলে ট্যাব বদলালে বা নতুন কাঞ্জি খুললে ডান pane মাঝখান থেকে শুরু হতো। এছাড়া `minmax(0, 1fr)` সারি ছোট কনটেন্টে নিচে ফাঁকা জায়গা তৈরি করত।

## ৫টি ঠিক করা

### 1. ডান pane-এর scroll reset (`js/app.js`)
- নতুন `resetSheetScroll(sheet)`: `.sheet`, `.sheet-aside` এবং **সব** `.sheet-tab-panel`-এর `scrollTop = 0`।
- `openKanji()` ও `switchSheetTab()`-এ এটি কল করা হয় → শিট খুললে বা ট্যাব বদলালে ডান pane একদম উপর থেকে শুরু।
- `refreshSheet()` (chunk লোড) এখন শুধু সক্রিয় pane-এর পঠন-অবস্থান সংরক্ষণ করে, বাকি সব pane ও বাইরের শিট রিসেট করে।

### 2. ট্যাব content সম্পূর্ণ লুকানো (`css/responsive.css`, `css/styles.css`)
- Desktop-এ `.sheet-tab-panel[hidden] { display: none !important; visibility: hidden; pointer-events: none; }` স্পষ্টভাবে নিশ্চিত; সক্রিয় panel-এ `position: relative; isolation: isolate;` → কোনো panel অন্যের ওপর ভাসতে পারে না।

### 3. শিখুন ট্যাবে stroke board-এর স্তর (`css/responsive.css`)
- `.kanji-stage-container` ও `.kanji-stage`-কে `z-index: 1; max-width: 100%`, এবং board-এর নিচের/পাশের সব লেখা (`.stage-toolbar`, `.stage-action-bar`, `.practice-coach-banner`, `.practice-studio-panel`, `.practice-notebook`, `.quick-lang-pill-bar`, `.stage-status-line`) কে `position: relative; z-index: 4` দেওয়া হয়েছে → কোনো লেখা ঢাকা পড়বে না বা board বের হবে না।

### 4. শিটের নিচের অতিরিক্ত ফাঁকা জায়গা (`css/responsive.css`)
- `height: min(88dvh, 900px)` → `height: auto; max-height: min(88dvh, 900px);`
- `grid-template-rows: auto auto auto auto minmax(0, 1fr) auto` → সব `auto`; `.sheet-tab-panel` ও `.sheet-aside`-এ `max-height: calc(min(88dvh, 900px) - 280px)` + `overflow-y: auto`।
- ছোট কনটেন্টে শিট কনটেন্ট অনুযায়ী সংকুচিত, বড় কনটেন্টে ভেতরে স্ক্রল — নিচে ফাঁকা অংশ নেই; padding/gap কমানো।

### 5. বাক্য অনুবাদে বাংলা ও English-এর মাঝে space (`js/views.js`, `css/styles.css`)
- `sentenceMarkup()`-এ দুটো span-এর মাঝে স্পষ্ট `" "` যোগ + `.sentence-meaning-bn + .sentence-meaning-en { margin-left: 0.4em; }` → যেকোনো whitespace collapse-এও ফাঁকা থাকবে।

### 6. Cache v155 + যাচাই
- `index.html`: ৮ টি `?v=155`; `sw.js`: `kanji-dark-v155` + ৫ টি asset `?v=155`।
- `scripts/verify-build.js`: সব cache check `v155`/`cache155` + নতুন **Step 46 Sheet Fix Check** (৬ টি যাচাই)।

## যাচাইয়ের প্রমাণ
| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB — ✅ |
| `node scripts/verify-ruby.js` | Total checked: 3703, Mismatches: 0, Parentheses ruby: 0 — ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` — Step 35, 36, 43, 44, 45, 46 সব `true` (`cache155: true`) — ✅ |
| CSS brace balance | `styles.css` 1460/1460, `responsive.css` 232/232 — ✅ |

**Step 46 Sheet Fix Check**:
```
scrollReset: true, tabsIsolated: true, strokeLayer: true,
noBottomGap: true, sentenceSpace: true, cache155: true
```

## অপরিবর্তিত
- `data/*.json`, FSRS-6 weights/অ্যালগরিদম, কুইজ, সব `data-action`, <1200px মোবাইল/ট্যাবলেট লেআউট।

## মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- Desktop ≥1200px: শিট খোলা ও `মূল / শিখুন / তথ্য` ট্যাব বদলালে ডান pane উপর থেকে শুরু, কোনো ওভারল্যাপ বা নিচের ফাঁকা জায়গা নেই।
- «শিখুন» ট্যাবে stroke board-এর নিচের বাটন/নোট সম্পূর্ণ দৃশ্যমান।
- বাক্যের বাংলা ও English অনুবাদের মাঝে পরিষ্কার ফাঁকা।

## Commit
- `596db89` — fix(step46): sheet scroll reset, tab isolation, stroke layering, tight height, sentence space, cache v155
- `step46-report` — এই রিপোর্টে commit হ্যাশ যোগ (`git push origin master:main` করা হয়েছে)

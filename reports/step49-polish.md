# Step 49: Step 48-এর পরের visual polish (৭টি ছোট ত্রুটি)

**Date**: 2026-12-31
**Cache**: v157 → v158
**Scope**: শুধু নিচের ৭টি UI নিয়ম। **Palette token (`:root`), data, FSRS-6, progress একটিও বদলানো হয়নি; live test করা হয়নি।**

## ৭টি ঠিক করা

| # | সমস্যা | ঠিক করা (ফাইল / নিয়ম) |
|---|---|---|
| 1 | Words filter chip row-এ ডানদিকে chip অর্ধেক কাটা দেখায় | `css/styles.css`: `.view[data-view="words"] .chips` এ `flex-wrap: wrap; overflow-x: visible; padding-right: 0; mask-image: none;` — এখন কোনো chip কাটা থাকবে না |
| 2 | Words LEVEL প্যানেল এক row chip-এর জন্য অনেক লম্বা, ফাঁকা জায়গা | `css/styles.css`: `.view[data-view="words"] .filter-block` কে `height: auto; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; padding: var(--space-3) var(--space-4);` — তিন প্যানেলেই একই padding/head/chip rhythm, content অনুযায়ী উচ্চতা |
| 3 | Words search placeholder indigo-on-indigo ম্লান | `.search-field input::placeholder`: `var(--level-n4)` → `var(--text-2)` + `opacity: 1` (muted washi, body-র কাছাকাছি contrast) |
| 4 | শিটের tab: selected গাঢ় pill, unselected solid indigo (উল্টো) | `.sheet-tab-btn`: `background: var(--surface); color: var(--muted); border: 1px solid var(--border)`; `.sheet-tab-btn.active`: `background: var(--primary); color: var(--on-primary); border-color: var(--primary)` |
| 5 | Tab row-এর পেছনের কালো band | `css/responsive.css`: desktop `.sheet-tabs` `background: var(--bg)` → `var(--surface)` (শিটের surface-এর সাথে মিল) |
| 6 | Prev/Next bar-এর লেখা ম্লান, background মেলেনি | `.sheet-nav`: `background: var(--surface); padding: var(--space-2) 0`; `.sheet-nav .btn`: `background: var(--surface); border-color: var(--border-strong); color: var(--text); font-weight: var(--fw-bold)` |
| 7 | শিটের scrollbar হালকা ধূসর | `.sheet`, `.sheet-aside`, `.sheet-panels`, `.sheet-tab-panel`: `scrollbar-width: thin; scrollbar-color: var(--surface-3) transparent;` + WebKit `width/height: 6px`, transparent track, `var(--surface-3)` thumb |

## Count before / after

| আইটেম | আগে | পরে |
|---|---|---|
| `:root` token (প্যালেটসহ) | ১০৩ (অপরিবর্তিত) | ১০৩ (অপরিবর্তিত) |
| Words chip row | `nowrap` + right fade mask (কাটা chip) | `wrap`, mask নেই |
| Words filter panel | `.filter-block` সাধারণ block | content-height flex, ৩ প্যানেলে একই rhythm |
| Placeholder color | `var(--level-n4)` | `var(--text-2)` |
| Selected sheet tab | `var(--primary-container)` + `var(--on-primary-container)` | `var(--primary)` + `var(--on-primary)` |
| Unselected sheet tab | `var(--surface-2)` + `var(--text-2)` | `var(--surface)` + `var(--muted)` |
| Desktop `.sheet-tabs` background | `var(--bg)` | `var(--surface)` |
| `.sheet-nav .btn` color | inherited `var(--text-2)` | `var(--text)` |
| Sheet scrollbar | browser default | thin dark, `surface-3` thumb + transparent track (WebKit + Firefox) |
| Cache | v157 | v158 |
| Kanji / Vocabulary / Grammar / Radicals / Examples | 2376 / 8136 / 275 / 214 / 3703 | 2376 / 8136 / 275 / 214 / 3703 (অপরিবর্তিত) |

## যাচাইয়ের ফলাফল

| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB ✅ |
| `node scripts/verify-ruby.js` | Total checked: 3703, Mismatches: 0, Parentheses ruby: 0 ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` ✅ (Step 48 সব `true`, নতুন **Step 49 Visual Polish Check** সব `true`) |
| CSS brace balance | `styles.css` 1468/1468, `responsive.css` 234/234 ✅ |

**Step 49 Visual Polish Check:**
```
wordsChipsWrap: true, wordsPanelsContentHeight: true, placeholderContrast: true,
selectedTabPrimary: true, tabBandSurface: true, prevNextBarContrast: true,
darkThinScrollbar: true, cache158: true
```

## Cache sync (+1)
- `index.html`: 8 × `?v=158`
- `sw.js`: `kanji-dark-v158` + 5 × `?v=158`
- `js/kanji-extra-loader.js` dynamic version `data-core.js?v=158` থেকে চলে → স্বয়ংক্রিয়ভাবে v158

## অপরিবর্তিত
`data/*.json`, FSRS-6 21 weight/অ্যালগরিদম, localStorage/Firebase progress, কুইজ, সব `data-action`, `:root` palette/spacing/font token।

## মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- Words view-এ chip row wrap, তিন filter প্যানেলের উচ্চতা ও search placeholder contrast।
- শিটে selected/unselected tab, tab band, Prev/Next bar ও thin dark scrollbar (Chrome + Firefox)।

## Commit
- `003736e` — fix(step49): words chip/panel/placeholder, sheet tab/bar/scrollbar polish, cache v158
- `step49-report` — এই রিপোর্টে commit হ্যাশ যোগ (`git push origin master:main` করা হয়েছে)

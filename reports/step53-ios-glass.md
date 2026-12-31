# Step 53: আসল iOS glass feeling (mobile/tablet আগে)

**Date**: 2026-12-31
**Cache**: v161 → v162
**Scope**: শুধু `css/styles.css`, `css/responsive.css`, `js/views.js`, `js/app.js`, `index.html`, `sw.js`, `scripts/verify-build.js`। **Data / FSRS / palette token (`--bg`, `--surface`, `--primary`, `--accent`, `--text`, RGB channel token) কোথাও হাত দেওয়া হয়নি; live test করা হয়নি (auditor যাচাই করবে)।**

## কী বদলেছে (৬টি আইটেম)

### 1. ভাসমান glass bottom tab bar
`css/styles.css` `.bottom-nav`:
- আগে: `position: fixed; bottom: 0; left: 0; right: 0; border-radius: 0; background: rgba(var(--surface-rgb), 0.8); backdrop-filter: blur(20px) saturate(150%); border-top: 1px solid var(--border)`।
- এখন: **ধার থেকে 16px** (`bottom: calc(var(--space-4) + var(--safe-bottom)); left/right: var(--space-4)`), **`border-radius: 28px`**, **`background: rgba(var(--surface-rgb), 0.65)`**, **`backdrop-filter: blur(24px) saturate(160%)`**, উপরে hairline highlight (`border-top-color: rgba(var(--text-rgb), 0.16)` + `inset 0 1px 0 rgba(var(--text-rgb), 0.1)`), নরম ছায়া (`0 12px 34px rgba(var(--black-rgb), 0.42)`)।
- `.app-shell` নিচের padding `40px → 80px` (+ safe area) যাতে ভাসমান bar কোনো content ঢেক না রাখে; `body.quiz-focus .bottom-nav` hide transform `translate(-50%, 110%)` → `translateY(140%)`; ট্যাবলেট (`min-width: 600px`) ও desktop override-এ pill-এর inset/-radius নিরাপদ রাখা হয়েছে।

### 2. একই glass উপরের header
`.topbar`: `var(--bg-glass)` (surface 80%) + `blur(22px) saturate(160%)` → **`rgba(var(--bg-rgb), 0.65)` + `blur(24px) saturate(160%)`** + নরম নিচের ছায়া ও `::after` hairline (`rgba(var(--text-rgb), 0.14)`)। স্ক্রল করলে content হেডারের নিচ দিয়ে ঝাপসা দেখাবে। desktop `.topbar` override-ও একই glass-এ আনা হয়েছে।

### 3. কার্ডে স্তর (Flat নয়)
নতুন motion/surface token (প্যালেট নয়):
```css
--card-highlight: inset 0 1px 0 rgba(var(--text-rgb), 0.06);
--card-shadow: 0 8px 24px rgba(var(--black-rgb), 0.22), inset 0 1px 0 rgba(var(--text-rgb), 0.06);
```
`stat, .detail-panel, .example-card, .word-card, .srs-card, .hero-card, .home-next-card, .grammar-card, .life-card, .quiz-card, .progress-card` — ১১টি কার্ড ক্লাসে `radius: var(--radius-card)` (20px) + `--card-shadow` (washi 6% উপর-আলো + নরম ছায়া)। `.srs-card.is-due` তার accent ছায়া alongside `--card-highlight` রাখে।

### 4. Kanji sheet: grabber + glass + spring
- `.sheet-handle`: `36×4px var(--surface-3)` → **`40×5px`, `rgba(var(--text-rgb), 0.26)`** ছোট ধূসর দাগ (desktop-এ `display: none` অপরিবর্তিত)।
- `.sheet` background: অস্বচ্ছ `linear-gradient(var(--surface), var(--bg))` → **`linear-gradient(180deg, rgba(var(--surface-rgb), 0.85), rgba(var(--bg-rgb), 0.85))` + `backdrop-filter: blur(24px) saturate(160%)`** + inset top highlight।
- খোলার animation: `0.42s cubic-bezier(0.2, 0.9, 0.25, 1)` → **`0.46s cubic-bezier(0.22, 1.18, 0.36, 1)`** (হালকা spring overshoot; বন্ধ হওয়া আগের মতোই মসৃণ)।

### 5. iOS segmented control + slide animation
- ৪টি কন্টেইনারে `seg-track` ক্লাস: শিটের `মূল/শিখুন/তথ্য`, Words-এর LEVEL chips, Browse-এর JLPT Level tablist, স্ট্রোক `Watch/Practice` toolbar।
- পেছনে গাঢ় track: `rgba(var(--bg-rgb), 0.62)` + `inset 0 1px 2px` + `border-radius: 16px` + `padding: var(--space-1)`; selected অংশ এখন transparent (কোনো solid primary pill নয়)।
- ভাসমান pill: `.seg-thumb` (`var(--surface-2)` + hairline + ছায়া) `js/app.js`-এর **`syncSegmentedThumbs()`** active button-এর অবস্থান/প্রস্থ মেপে `transform: translate(...)` দিয়ে সরায়; **slide transition `0.28s cubic-bezier(0.32, 0.72, 0, 1)`**। `render()`, `openSheet()`, `refreshSheet()`, `switchSheetTab()` ও `resize`-এ কল করা হয়।

### 6. Press feedback
`--press-scale: 0.97 → 0.96`, `--press-duration: 120ms → 150ms`; সব `.btn, .chip, .nav-item, .icon-btn, .speak-btn, .sheet-tab-btn, .stage-tab-btn, .stage-pill-btn, .srs-chip, .hlb-chip, .mini-card, .kanji-card, .sqt-btn, .cgc-char-btn, .hqd-btn, .level-row, .quiz-level, .option` `:active`-এ `transform: scale(var(--press-scale))` + `filter: brightness(1.1)` (১৫০ms)।

## Count before / after

| আইটেম | আগে | পরে |
|---|---|---|
| Bottom nav inset | `0` (পুরো প্রস্থ) | `16px` (চারপাশ, + safe-bottom) |
| Bottom nav radius / opacity / blur | `0` / `80%` / `20px saturate 150%` | `28px` / `65%` / `24px saturate 160%` |
| `.app-shell` নিচের padding | `40px` | `80px` |
| Header glass | `surface 80%` / `blur(22px)` | `bg 65%` / `blur(24px) saturate 160%` |
| স্তরযুক্ত কার্ড ক্লাস | ০ | ১১ |
| `.sheet` opacity / blur | ১০০% / ০ | `85%` / `blur(24px) saturate(160%)` |
| `.sheet.open` overshoot cubic-bezier | `0.2, 0.9, 0.25, 1` | `0.22, 1.18, 0.36, 1` |
| `.sheet-handle` | `36×4`, `surface-3` | `40×5`, `rgba(text, 0.26)` |
| `.seg-track` কন্টেইনার | ০ | ৪ |
| `syncSegmentedThumbs()` কল সাইট | ০ | ৫ (`render`, `openSheet`, `refreshSheet`, `switchSheetTab`, `resize`) |
| `--press-scale` / `--press-duration` | `0.97` / `120ms` | `0.96` / `150ms` |
| Cache | v161 | v162 |
| Kanji / Vocabulary / Grammar / Radicals / Examples | 2376 / 8136 / 275 / 214 / 3703 | অপরিবর্তিত |
| Palette token / FSRS / progress | অপরিবর্তিত | অপরিবর্তিত |

## যাচাইয়ের ফলাফল

| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB ✅ (শুধু `DATA_META.generated` timestamp) |
| `node scripts/verify-ruby.js` | Total checked: 3703, Mismatches: 0, Parentheses ruby: 0 ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` ✅ |

**নতুন Step 53 iOS Glass Check** (`scripts/verify-build.js`):
```
floatingGlassTabBar: true, glassHeader: true, layeredCards: true,
glassSpringSheet: true, segmentedControls: true,
pressScale96Brightness: true, cache162: true
```
Step 48 guard (`oldHexCount: 0`, `outOfScaleSpacing: 0`, `nonGlyphFontPx: 0`, `badWeights: 0`) সহ Step 36/44/47/49/50/51/52 সব চেক pass। Step 49-এর পুরোনো solid-tab আসার চেক Step 53-এর segmented control অনুযায়ী আপডেট করা হয়েছে।

Cache sync: `index.html` 8 × `?v=162`; `sw.js` `kanji-dark-v162` + 5 × `?v=162`; পুরোনো `?v=161` কোথাও নেই।

## অপরিবর্তিত
`data/*.json`, FSRS-6 21 weight/অ্যালগরিদম, localStorage/Firebase progress, কুইজ/মক, সব `data-action`, `:root` palette/spacing/font token, `UI_PALETTE`, `theme-color`/`manifest.json`।

## মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- মোবাইলে স্ক্রল করলে নিচের ভাসমান pill ও উপরের header-এর ভেতর দিয়ে content ঝাপসা দেখা যাচ্ছে কিনা; ১৬px inset, 28px radius, উপরের hairline ও ছায়া ঠিক আছে কিনা।
- কার্ডের উপর-আলো/ছায়া ও Kanji sheet-এর grabber, 85% glass, spring খোলার ভাব ঠিক আছে কিনা।
- `মূল/শিখুন/তথ্য` ও LEVEL segmented pill বদলালে স্লাইড অ্যানিমেশন সঠিক অবস্থানে চলছে কিনা; সব বাটন/chip press-এ `.96` + উজ্জ্বলতা কিনা; কোনো horizontal overflow নেই কিনা।

## Commit
- `94029c9` — feat(step53): iOS glass tab bar, header, cards, sheet, segmented controls, cache v162
- `git push origin master:main` — করা হয়েছে।

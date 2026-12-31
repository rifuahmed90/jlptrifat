# Step 48: 4-color Japanese palette + iOS spacing/font system

**Date**: 2026-12-31
**Cache**: v156 → v157
**Scope**: পুরো অ্যাপের UI টোকেন, spacing, typography, radius/border/motion, metadata ও ডকুমেন্টেশন। **Data / FSRS-6 / progress কোথাও হাত দেওয়া হয়নি; live test করা হয়নি।**

## ১. মূল পরিবর্তন

### 4-color Japanese palette + washi text (`css/styles.css :root`)
| টোকেন | মান | ভূমিকা |
|---|---|---|
| `--bg` | `#0E1116` | 墨 sumi |
| `--surface` | `#1B2436` | 藍 ai (`--surface-2: #24304A`, `--surface-3: #2E3C5C` একই রঙের হালকা shade) |
| `--primary` | `#6E8BFF` | indigo |
| `--accent` | `#E4572E` | 朱 shu — শুধু streak, badge, wrong answer; পুরো কার্ডে নয় |
| `--text` | `#F2EFE9` | washi; muted = একই রঙের কম opacity (`--text-2` 78%, `--muted` 62%) |

- Level রঙ (N5–N1): পাঁচটা আলাদা hue বাদ — সব indigo-এর shade/opacity (`--level-n5-rgb: 154,176,255` … `--level-n1-rgb: 74,98,210`, `--level-n5: rgb(var(--level-n5-rgb))` ইত্যাদি)।
- Success সবুজ বাদ: `--success: var(--primary)`, `--success-rgb: 110, 139, 255`; wrong = `--danger: var(--accent)`, `--danger-rgb: 228, 87, 46`। `--info` সও primary।
- **RGB channel token sync**: `--bg-rgb`, `--bg-deep-rgb`, `--surface-rgb`, `--surface-2-rgb`, `--text-rgb`, `--muted-rgb`, `--primary-rgb`, `--primary-strong-rgb`, `--accent-rgb`, `--success-rgb`, `--danger-rgb`, `--white-rgb`, `--black-rgb`, `--level-n*-rgb` — সব নতুন মানে।
- **Metadata sync**: `index.html` `theme-color="#0E1116"`, `manifest.json` `background_color`/`theme_color` `#0E1116`, `js/app.js` `UI_PALETTE` (Canvas/SVG), `icons/icon.svg` ও `icons/icon-maskable.svg` (indigo+washi+shu)।
- পুরো কার্ডে accent টিন্ট থাকা `.kanji-visual-formula-card` ও `.personal-note-panel` কে hairline border + `var(--surface)`-এ নেওয়া হয়েছে; accent শুধু ছোট pill/badge/dot-এ রাখা হয়েছে।
- Google ব্র্যান্ড বাটনের SVG রঙ ও হাতে-লেখার কাগজের canvas (`paper*`) বাহ্যিক উপাদান হিসেবে অটুট।
- `DESIGN.md` নতুন প্যালেট, স্পেসিং, টাইপোগ্রাফি ও iOS নিয়ম অনুযায়ী সম্পূর্ণ আপডেট।

### iOS spacing scale
`--space-1 … --space-8` = **4, 8, 12, 16, 20, 24, 32, 40 px**, plus `--page-edge: var(--space-5)` (20px), `--card-pad: var(--space-4)` (16px), `--section-gap: var(--space-7)` (32px)।
Home, Words, Grammar, sheet, flashcard-সহ পুরো CSS-এর padding/margin/gapএকই স্কেলের টোকেনে আনা হয়েছে (calc/negative margin-ও টোকেন থেকে)।

### iOS typography
`--font-title: 28px`, `--font-heading: 20px`, `--font-body: 16px`, `--font-small: 14px`, `--font-label: 12px`;
`--fw-regular: 400`, `--fw-bold: 700`।
CSS + inline HTML style সব token-এ রূপান্তর; বড় কাঞ্জি glyph-এর ব্যতিক্রম থাকতে দেওয়া হয়েছে (≥34px glyph, যেমন `.hero-char`, `.shh-kanji-char`, `.quiz-char`, `.flashcard-char`)।

### iOS ছোঁয়া
- কার্ড radius `20px` (`--radius-card`, `--radius-md`, `--radius-lg`, `--radius-xl`), বাটন `14px` (`--radius-button`)।
- Hairline border `--border: rgba(var(--text-rgb), 0.08)` (1px, washi 8%)।
- `.bottom-nav` frosted glass: `background: rgba(var(--surface-rgb), 0.8)` + `backdrop-filter: blur(20px) saturate(150%)` (ডেস্কটপ sidebar-ও একই)।
- `--press-scale: 0.97`।

## ২. প্রমাণ ১ — পুরোনো hex কোথাও নেই (grep output)

কমান্ড:
```
grep -rniE '#(0F1420|0B0F19|182033|202A42|2B3754|F4F6FB|C4CBDC|AAB4C8|8EA2FF|6D84F5|F5B84B|3A2A12|62D29B|38BDF8|FF7A7A|5FD0A0|5BC0EB|F2B34A|FF9A6B|FF7A8A|465BD8|3548B3)\b' css js index.html manifest.json sw.js icons DESIGN.md scripts/step48-palette-ios.js scripts/verify-build.js
```
Output:
```
(0 matches)
```
`verify-build.js`-এর `noOldHex: true` (`oldHexCount: 0`)। পুরনো রিপোর্ট (`reports/step36-*.md`, `reports/step40-*.md`) অপরিবর্তিত ঐতিহাসিক রেকর্ড, সেগুলোতে পুরনো মান ইতিহাস হিসেবে আছে।

## ৩. প্রমাণ ২ — spacing scale-এর বাইরে padding/margin/gap নেই (grep output)

কমান্ড:
```
grep -nE '(^|[;{])[[:space:]]*(padding|margin|gap|row-gap|column-gap|grid-gap)(-[a-z]+)?[[:space:]]*:[[:space:]]*[^;}]*[0-9]+px' css/styles.css css/responsive.css
```
Output:
```
(0 matches)
```
Home / Words / Grammar / sheet / flashcard-সহ পুরো CSS-এ কোনো raw px spacing মান নেই; inline HTML style-এও `(0 inline matches)`। `verify-build.js`-এর `spacingScaleClean: true` (`outOfScaleSpacing: 0`)।

## ৪. প্রমাণ ৩ — build + verify-ruby + verify-build

| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB ✅ |
| `node scripts/verify-ruby.js` | Total checked: 3703, Mismatches: 0, Parentheses ruby: 0 ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` ✅ |

**Step 48 Palette + iOS Check (নতুন):**
```
fourColorPalette: true, noOldHex: true, uiPaletteSync: true,
spacingTokens: true, spacingScaleClean: true, fontTokens: true,
iosTouch: true, cache157: true,
oldHexCount: 0, outOfScaleSpacing: 0, nonGlyphFontPx: 0, badWeights: 0
```
CSS brace balance: `styles.css` 1460/1460, `responsive.css` 234/234 ✅

## ৫. প্রমাণ ৪ — Cache +1 (সব জায়গায়)

| জায়গা | আগে | পরে |
|---|---|---|
| `index.html` `?v=` | 8 × `v156` | **8 × `v157`** |
| `sw.js` `CACHE_NAME` | `kanji-dark-v156` | **`kanji-dark-v157`** |
| `sw.js` `APP_ASSETS` `?v=` | 5 × `v155` (পুরনো বাকি ছিল) | **5 × `v157`** |
| `js/kanji-extra-loader.js` | `data-core.js?v=` থেকে dynamic | স্বয়ংক্রিয়ভাবে `v157` |

## ৬. Count before / after

| আইটেম | আগে | পরে |
|---|---|---|
| `:root` hex literal (`styles.css`) | 30 | 11 (মূল ৪ + surface shade ২ + Google/paper ৪ + washi/black) |
| `var(--space-*)` ব্যবহার | 0 | 1285 (styles.css 1106 + responsive.css 179) |
| `font-size: Npx` (CSS) | 526 | 32 (শুধু বড় কাঞ্জি glyph) |
| `font-size: var(--font-*)` (CSS) | 0 | 494 |
| `font-size: Npx` inline (`views.js`) | 111 | 1 (quiz kanji glyph) |
| `font-weight` numeric (CSS + JS) | 288 | 1 (`@font-face` range `400 700`) |
| `font-weight: var(--fw-*)` | 0 | 287 |
| Kanji / Vocabulary / Grammar / Radicals / Examples | 2376 / 8136 / 275 / 214 / 3703 | 2376 / 8136 / 275 / 214 / 3703 (অপরিবর্তিত) |

## ৭. অপরিবর্তিত
`data/*.json`, FSRS-6 21 weight ও অ্যালগরিদম, localStorage/Firebase progress, কুইজ, সব `data-action`, <1200px মোবাইল লেআউট কাঠামো।

## ৮. মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- লাইভে v157 cache সক্রিয় হয়ে পুরনো v156/v155 ক্যাশ বাদ দিচ্ছে কিনা।
- চার-রঙের প্যালেটে পুরো অ্যাপের পড়ার স্বচ্ছতা, accent শুধু ছোট জায়গায় পড়ছে কিনা, এবং iOS spacing/font precision।

## Commit
- `a6c6d49` — feat(step48): 4-color Japanese palette + iOS spacing/font system, cache v157
- `step48-report` — এই রিপোর্টে commit হ্যাশ যোগ (`git push origin master:main` করা হয়েছে)

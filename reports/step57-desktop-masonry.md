# STEP 57 — Desktop Kanji Detail: Hero Grid + Balanced Multicol Masonry (≥1200px)

**Base:** `master` 691e6aa (cache v165, auditor live-verified)
**Scope:** desktop ≥1200px only. Mobile/tablet <1200px unchanged. Data/FSRS/progress/palette tokens unchanged.
**Push:** `git push origin master:main` (explicit owner instruction; auditor verifies live).

---

## Errors found (fixed before commit — reported first)

1. **Board selector mismatch:** CSS used `.sheet-hero-col-c`, JS created `hero-col-c`. First 1920px proof showed the board as a 204×296 portrait instead of a 264×264 square. Fixed: CSS selectors → `.hero-col-c`. Re-proof: 264×264 dark square in all 3 cases.
2. **Visible collapse affordance:** `<details><summary>` still showed the default disclosure triangle at ≥1200px even though all details were open. Fixed: `.sheet details summary { list-style: none }` + `::-webkit-details-marker { display: none }`.
3. **Look-alike twins panel split (語):** `.sheet-lookalike-panel` heading orphaned at the bottom of the middle column while its tiles flowed into the next column. Fixed: `break-inside: avoid` on `.sheet-lookalike-panel` and `.kanji-visual-formula-card` (short leaf panels only; long lists still fragment).

---

## What changed (before → after)

| Item | Before (step56, v165) | After (step57, v166) |
|---|---|---|
| Sheet mechanism | Fixed 3-col grid (`300px / 1.05fr / 0.95fr`) + 8 explicit `grid-row` slots + sticky left aside | Hero grid (3 cols) + `.sheet-panels { columns: 3; column-gap: 16px; column-fill: balance }` + full-width bottom band + prev/next |
| Sheet width | `min(97vw, 1720px)` = 1720px | `min(100% - 48px, 1800px)` = 1800px at 1920 (inner 1750px) |
| Hero | Identity in left sticky column only | 3-col band: identity (519px) \| main word + top sentence (680px) \| 264×264 dark board + controls (519px) |
| Cards | `break-inside` not tuned; row-locked grid left blank side areas | `break-inside: avoid` on leaf cards only; long lists may fragment; `break-after: avoid` on headings |
| Details / tabs | Panel chunks forced visible via `display: block !important`; derived >6 items still collapsed | All `<details>` open (`desktopMode` + `d.open = true`), markers hidden, `.sheet-tab-panel` = `display: contents` |
| Duplicate words | `okurigana-panel` re-rendered full vocab entries | Filtered against rendered `(word+reading)` keys; contrast pairs only (≤2 each), pattern fallback if none |
| Audio buttons | Gated on `v.tts` / `ex.tts` | Fallback `data-text = reading \|\| word` / `reading \|\| japanese` via existing `speak` action |
| Accent | Vermilion scattered across badges, formula, radical position, coach dot | Palette tokens untouched; local scoped remap of accent/danger/amber → existing indigo inside `.sheet`; vermilion restored **only** on `.sheet-lookalike-panel` twin-difference warning |
| Board | Dark gradient (already) | Dark only, 264×264 square, no paper/white mode |
| Illustration | None added | No fake waveform, no story illustration, no invented data |

**Files:** `css/responsive.css` (Step 57 desktop block), `css/styles.css` (2 root-derived tokens `--shu-original`, `--shu-rgb-original` — no palette repaint), `js/views.js` (`sheetMarkup(k, desktopMode)`, audio fallback, okurigana dedupe, open details), `js/app.js` (`isDesktopSheetMode`, `applyDesktopSheetLayout`, resize restore, stroke viewer init on desktop), `index.html` (`?v=166` ×8), `sw.js` (`kanji-dark-v166` + 5 URLs), `scripts/verify-build.js` (cache checks v166).
**Data files:** unchanged (`js/data-core.js` regenerated — only `generated` timestamp changed).

### Section audit (every section appears exactly once)
identity ✓ · readings ✓ (hero primary + advanced readings) · main word ✓ · all vocabulary ✓ · all sentences ✓ (primary + other) · story ✓ · components ✓ · board ✓ · radical family ✓ · sound family ✓ · twins ✓ · reading pattern ✓ · FSRS ✓ · note ✓ · prev/next ✓ · usage tips ✓ · derived family ✓ · visual formula ✓ · radical note ✓ · quick-lang bar ✓ · quick toolbar ✓ · hierarchy breadcrumb ✓.
**Cannot place: frequency** — no `frequency` field exists in any kanji record; omitted per Hard Rule 1, not invented.

### Counts before / after
| Metric | 人 (before) | 人 (after) | 語 (before) | 語 (after) |
|---|---|---|---|---|
| Vocab rows rendered | 5 + okurigana repeats | 5 (0 dup) | 5 + okurigana repeats | 5 (0 dup) |
| Sentences rendered | 2 | 2 (0 dup) | 2 | 2 (0 dup) |
| Collapsed `<details>` at 1920px | 0–1 (<details> derived) | **0 / 4** | 0–1 | **0 / 3** |
| Audioless word/sentence | some (tts-gated) | **0 / 0** | some | **0 / 0** |
| Vermilion outside twins | several | **0** | several | **0** |

---

## Local headless Chrome proof (1920×1080 + 1280×900)

Screenshots in `reports/`: `step57-sheet-jin-1920-top.png`, `-mid.png`, `-bottom.png`, `step57-sheet-go-1920-top.png`, `-mid.png`, `-bottom.png`, `step57-sheet-jin-1280-top.png`, `-mid.png`, `-bottom.png`. Geometry: `reports/step57-geometry.json`.

| Case | Sheet | Hero (cols) | Board | Masonry height | Blank beside final section | Collapsed details | Dup `(word+reading)` / sentence | Vermilion outside twins | Min meaning/reading font | No-audio | Overflow |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 人 1920 | 1800×1015 | 1750×806 (519/680/519) | 264×264 | 1502px | **50px / 3%** | 0/4 | 0 / 0 | 0 (1 total, in twins) | 13px | 0 | false |
| 語 1920 | 1800×1015 | 1750×806 (519/680/519) | 264×264 | 1311px | **50px / 3%** | 0/3 | 0 / 0 | 0 (1 total, in twins) | 13px | 0 | false |
| 人 1280 | 1232×846 | 1182×806 (347/455/347) | 264×264 | 1930px | **50px / 4%** | 0/4 | 0 / 0 | 0 (1 total, in twins) | 13px | 0 | false |

- Masonry uses `columnCount: 3`, `columnGap: 16px`, `columnFill: balance`. The bottom-most 120px masonry tail shows one column finishing ~120px earlier (34% horizontal tail gap), which is expected for balanced multicol; the **final full-width section** (bottom band + prev/next) has only 3–4% blank (padding), ≤25% target.
- Board background computed: `radial-gradient(... rgb(14, 17, 22) 75%)` — dark only.
- Mobile 390px sanity: sheet 390px, tabs `grid`, 6 inactive panels hidden, no hero/bottom bands, no horizontal overflow, 1 collapsed `<details>` (original mobile behavior).

---

## Build / verify

```
node scripts/build-data.js      ✓ (12,077 KB bundle; only generated timestamp changed)
node scripts/verify-ruby.js     ✓ (3703 checked, 0 mismatches)
node scripts/verify-build.js    ✓ (44/44 checks passed, cache v166)
```

## Cache

- `index.html`: `?v=166` (8 occurrences)
- `sw.js`: `CACHE_NAME = 'kanji-dark-v166'` + 5 asset URLs `?v=166`

## Commit & Push

- Commit: `cecc210` (`feat(step57): desktop kanji sheet hero grid + balanced multicol masonry, cache v166`)
- Report hash commit: `<this docs commit>`
- Push range: `691e6aa..<this docs commit>`
- Push: `git push origin master:main`

## Needs auditor / human verification

- Live site ≥1200px after push (headless local proof is not live proof).
- Confirm vermilion appears only in twin-difference warnings on a real monitor.
- Confirm frequency omission is acceptable (no data exists).

## Stop

Auditor verifies live.

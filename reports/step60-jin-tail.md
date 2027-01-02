# STEP 60 — 人 Tail Reproduce + Fix (≥1200px)

**Base:** `origin/main` cf925c8 (cache v168, auditor live-verified: 語 PASS, 人 FAIL)
**Scope:** desktop ≥1200px only. Data, handlers, IDs, FSRS-6, progress, palette tokens, mobile <1200px unchanged.
**Push:** `git push origin master:main` (explicit owner instruction; auditor verifies live).

---

## Errors found (reported first, with evidence)

### 1. Root cause — emptied parent shells occupy `.sheet-panels` grid cells

`applyDesktopSheetLayout` reparents all 71 leaf cards of 人 into the 3 `.sheet-masonry-col` containers, but leaves their original parent shells attached inside `.sheet-panels`:

- `.aside-radical-family` (with emptied `.radical-family`)
- `.all-vocab-panel` (with emptied `.vocab-list`)
- sentence `.detail-panel` (with emptied `.sentence-list`)
- `.sound-clue-panel`, `.sheet-lookalike-panel`, `.okurigana-panel`, `.derived-family-panel` (inside `hidden` `.sheet-tab-panel` chunks that are `display: contents !important`)

Each shell is a visible 42px `.detail-panel` grid item. `.sheet-panels` is `display: grid; grid-template-columns: repeat(3, minmax(0, 1fr))`, so those 7 shells consume grid cells ahead of the 3 columns. For 人 (7 shells + 3 columns = 10 grid items), the 3rd column wraps to **grid row 4 at y=3008** while the first two columns end at y=2964/2992. Reproduced locally before any fix:

| Before fix (人 1920) | col 0 | col 1 | col 2 |
|---|---|---|---|
| `getBoundingClientRect().top` | 587 | 587 | **3008** |
| `getBoundingClientRect().bottom` | 2964 | 2992 | **5397** |
| height | 2376 | 2405 | 2389 |
| **tail void (absolute bottom spread)** | | | **2433px** |

The radical-family / derived-family / sentence / usage content in col 2 continued alone down the left third from y=3008 to y=5397, with the middle and right ~2/3 blank — exactly the auditor's live report.

語 has fewer shells, so all 3 columns stayed in one grid row (top 625, bottom 2583/2602/2615, tail void 32px) — 語 passed while 人 failed.

### 2. Why Step 59 geometry missed it

`step59-geometry.json` computed `tailVoidPx = max(colHeights) − min(colHeights) = 2405 − 2376 = 29px`. The three column **heights** were indeed near-equal (2376/2405/2389), but the script never checked each column's `getBoundingClientRect().top` or grid-row placement. The columns did not start on the same row, so equal heights produced a 2433px vertical gap instead of a 29px tail void. Repack timing (`fonts`/`load`/`board`) and radical-family tile-row splitting (28 rows × 4 = 111 tiles, distributed 10/9/9 across the columns) were ruled out: both were identical before and after the fix.

### 3. Intermediate fix iteration (caught before commit)

First attempt hid only `:scope > :not(.sheet-masonry-col)` direct children of `.sheet-panels`. Six emptied shells inside `hidden` `.sheet-tab-panel` chunks remained visible because `.sheet .sheet-tab-panel[hidden] { display: contents !important; }` (specificity 0,3,0) beat `.sheet-panels .desktop-masonry-shell` (0,2,0). Fixed by marking `:scope > .sheet-tab-panel > *` as well and using `.sheet .sheet-panels .desktop-masonry-shell { display: none !important; }`.

---

## Fix

- `js/app.js` — after packing, tag every emptied shell (direct children of `.sheet-panels` and children of each `.sheet-tab-panel`) with `desktop-masonry-shell` so it cannot take grid cells; remove the class on desktop→mobile restore before moving cards back. Shells stay in the DOM so `desktopSheetLayoutState.moves` restores every node to its exact original parent/index.
- `css/responsive.css` — inside `@media (min-width: 1200px) and (hover: hover) and (pointer: fine)`: `.sheet .sheet-panels .desktop-masonry-shell { display: none !important; }`.
- No change to `packDesktopMasonry`, `expandPackableUnits`, data, handlers, IDs, FSRS/progress, or mobile CSS.

**Counts before → after (人 / 語, 1920):**
- Packable blocks: 71 / 52 → 71 / 52 (unchanged)
- Radical-family tiles: 111 (28 rows) / 70 (18 rows) → unchanged
- Vocab rows: 5 / 5 → 5 / 5; sentences: 2 / 2 → 2 / 2
- Visible empty shells: 7 / 6 → **0 / 0**
- Column top spread: 2421px / 0px → **0px / 0px**
- Tail void (absolute bottom spread): **2433px / 32px → 29px / 32px**

---

## Local headless Chrome proof (1920×1080)

Screenshots: `reports/step60-sheet-jin-1920-{top,mid,bottom}.png`, `reports/step60-sheet-go-1920-{top,mid,bottom}.png`. Geometry: `reports/step60-geometry.json`.

| Case | Hero | Column tops | Column bottoms | **Tail void** | Visible shells | Dup `(word+reading)` / sentence | Collapsed details | Vermilion outside twins | Min font | No-audio | Overflow |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 人 1920 | 365px | 465 / 465 / 465 | 2841 / 2870 / 2854 | **29px** (≤160 ✓) | 0 | 0 / 0 | 0/4 | 0 | 16px | 0 | false |
| 語 1920 | 402px | 503 / 503 / 503 | 2461 / 2480 / 2493 | **32px** (≤160 ✓) | 0 | 0 / 0 | 0/3 | 0 | 16px | 0 | false |

Desktop→mobile restore sanity (390px): 0 `.sheet-masonry-col`, 0 `.masonry-tile-row`, 0 `.desktop-masonry-shell`, 5/5 vocab rows restored to `[data-sheet-panel="main"]`, inactive panels hidden, tabs `grid`, no horizontal overflow.

---

## Build / verify

```
node scripts/build-data.js      ✓ (12,077 KB bundle; only generated timestamp changed)
node scripts/verify-ruby.js     ✓ (3703 checked, 0 mismatches)
node scripts/verify-build.js    ✓ (44/44 checks passed, cache v169)
```

## Cache

- `index.html`: `?v=169` (8 occurrences)
- `sw.js`: `CACHE_NAME = 'kanji-dark-v169'` + 5 asset URLs `?v=169`

## Commit & Push

- Commit: `badf75a` (`feat(step60): hide emptied desktop masonry shells, cache v169`)
- Push range: `cf925c8..<this docs commit>`
- Push: `git push origin master:main`

## Needs auditor / human verification

- **Live site ≥1200px after push**, specifically 人 bottom: confirm radical-family / derived / sentence / usage content no longer continues alone in the left column and middle+right are filled to the bottom (tail void ≤160px).
- Confirm 語 remains passing and desktop→mobile resize restores all tabs/cards.

## Stop

Auditor verifies live.

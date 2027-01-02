# STEP 59 — Masonry Tail + Bottom Band (≥1200px only)

**Base:** `origin/main` 0f65cf6 (cache v167, auditor live-verified)
**Scope:** desktop ≥1200px masonry packing mechanism only. Hero, prev/next, dedup, audio, palette, data, FSRS/progress, mobile <1200px unchanged.
**Push:** `git push origin master:main` (explicit owner instruction; auditor verifies live).

---

## Errors found (fixed before commit — reported first)

1. **Option B (first attempt) failed the target:** moving note/usage/FSRS into CSS multicol (`columns: 3; column-fill: balance`) left **431px (人) / 215px (語)** tail void; relaxing `break-inside: avoid` on tall containers still left **431px / 231px**. CSS multicol flows sequentially and cannot backfill a short column when the next unbreakable card is a few px too tall.
2. **Option A measurement bug #1:** blocks were detached before height measurement (`panels.replaceChildren(...cols)` ran first) → all heights 0, LPT had no effect. Fixed: measure while attached, then attach column containers.
3. **Option A measurement bug #2:** tile-row wrappers were created detached → measured 0. Fixed: two packing passes (pass 1 attaches wrappers, pass 2 measures their real heights).
4. **Option A measurement bug #3:** `initStrokeViewer(k)` ran *after* packing, so `#draw-controls` measured 0 instead of 295px. Fixed: call `initStrokeViewer` before `applyDesktopSheetLayout` in `openKanji` and `refreshSheet`.
5. **Mobile restore bug:** `panels.replaceChildren(...cols)` detached `.sheet-tab-panel` chunks (and their `.vocab-list` / `.sentence-list` containers), so desktop→mobile resize left `vocabRows: 0`. Fixed: keep `.sheet-tab-panel` chunks attached (empty, `display: contents`) and append column containers alongside them. Verified desktop→mobile: 5/5 vocab rows back in `[data-sheet-panel="main"]`, 6 inactive panels hidden, 0 `.sheet-masonry-col` / `.masonry-tile-row` left, no overflow.

---

## Chosen mechanism: **Option A — JS shortest-column packing**

**Why A over B:** Option B cannot deterministically meet ≤160px tail void because CSS multicol balances sequentially and is blocked by unbreakable cards (431px void in 人's middle column even after moving all bottom-band cards into the flow). Option A assigns every packable unit to the currently shortest of 3 column containers using a deterministic **LPT (largest-first, tie-break by DOM index)** rule, then sorts units within each column back into DOM order. Result: 29px / 31px tail void, no overlap, no duplicate entries, handlers/IDs untouched, DOM order preserved within each column.

**Mechanism details:**
- `packDesktopMasonry(cols, blocks, panels)`: measures attached blocks, sorts descending height (tie-break DOM index), places each into the shortest column by `offsetHeight`, then restores DOM order within each column.
- `expandPackableUnits`: splits long list containers into leaf cards (`.vocab-row`, `.sentence`, `.sf-card`, `.derived-kanji-card`, `.radical-kanji`, `.slk-card`, etc.); tile cards grouped into `.masonry-tile-row` (4 across for radical family, 3 across for others); keeps `.okuri-col`, `.kvf-equation-box`, `.reading-grid`, `.advanced-readings` atomic so comparisons stay intact.
- Repacks on `resize`, `window.load`, and `document.fonts.ready`.
- Mobile (<1200px) restores every node to its original parent/index and removes column containers + tile-row wrappers; original `hidden` and `<details open>` states restored.

**Files:** `js/app.js` (packing + reparenting + init order), `css/responsive.css` (3-column grid + `.sheet-masonry-col` + `.masonry-tile-row`), `index.html` (`?v=168` ×8), `sw.js` (`kanji-dark-v168` + 5 URLs), `scripts/verify-build.js` (cache checks v168).
**Data / FSRS / progress / palette tokens:** unchanged (`js/data-core.js` regenerated — only `generated` timestamp changed).

### Section audit (unchanged — every section appears once)
identity · readings · main word · all vocabulary · all sentences · story · components · board · radical family · sound family · twins · reading pattern · FSRS · note · prev/next · usage tips · derived family · visual formula · radical note · quick-lang bar · quick toolbar · hierarchy breadcrumb · moved board controls/notebook/status.
**Cannot place: frequency** — no `frequency` field exists in any kanji record (Hard Rule 1). Cross-section kanji repeats in families/twins are intentional and unchanged.

---

## Local headless Chrome proof (1920×1080)

Screenshots: `reports/step59-sheet-jin-1920-mid.png`, `-bottom.png`, `reports/step59-sheet-go-1920-mid.png`, `-bottom.png`. Geometry: `reports/step59-geometry.json`.

| Case | Hero height | Column heights (px) | **Tail void beside longest** | Max blank under any card | Final-section blank | Collapsed details | Dup `(word+reading)` / sentence | Vermilion outside twins | Min font | No-audio | Overflow |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 人 1920 | 365px | 2376 / 2405 / 2389 | **29px** (≤160 ✓) | **29px** (≤160 ✓) | 3% | 0/4 | 0 / 0 | 0 (1 in twins) | 13px | 0 | false |
| 語 1920 | 402px | 1959 / 1977 / 1990 | **31px** (≤160 ✓) | **31px** (≤160 ✓) | 3% | 0/3 | 0 / 0 | 0 (1 in twins) | 13px | 0 | false |

Prev/next bar: prev at x=85, next at x=1615 (right edge 1835 = content right edge), full-width span.
Desktop→mobile resize sanity (390px): 3→0 column containers, 38→0 tile-row wrappers, 5/5 vocab rows restored to main panel, 6 inactive panels hidden, tabs `grid`, no horizontal overflow.

---

## Build / verify

```
node scripts/build-data.js      ✓ (12,077 KB bundle; only generated timestamp changed)
node scripts/verify-ruby.js     ✓ (3703 checked, 0 mismatches)
node scripts/verify-build.js    ✓ (44/44 checks passed, cache v168)
```

## Cache

- `index.html`: `?v=168` (8 occurrences)
- `sw.js`: `CACHE_NAME = 'kanji-dark-v168'` + 5 asset URLs `?v=168`

## Commit & Push

- Commit: `d08bbf4` (`feat(step59): deterministic shortest-column masonry packing, cache v168`)
- Push range: `0f65cf6..<this docs commit>`
- Push: `git push origin master:main`

## Needs auditor / human verification

- Live site ≥1200px after push (headless local proof is not live proof).
- Confirm resize from desktop to mobile in a real browser restores all tabs/cards (verified headless).

## Stop

Auditor verifies live.

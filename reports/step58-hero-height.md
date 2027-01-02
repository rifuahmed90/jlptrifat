# STEP 58 — Hero Height Only (≥1200px)

**Base:** `origin/main` e6b0745 (cache v166, auditor live-verified)
**Scope:** hero col C contents + prev/next bar alignment only. Masonry, bottom band, dedup, audio, palette, data, FSRS/progress, mobile <1200px untouched.
**Push:** `git push origin master:main` (explicit owner instruction; auditor verifies live).

---

## Errors first

- **No new errors in Step 58 proof.**
- **Auditor FAIL fixed:** hero was 806px tall because board controls / practice notebook / display toolbar sat in hero col C, leaving identity and main-word columns blank in the lower half of the first screen. Prev/next buttons were confined to the left (two 220px buttons, `flex: 0 1 220px` with no distribution).

---

## What changed (before → after)

| Item | Before (step57, v166) | After (step58, v167) |
|---|---|---|
| Hero col C | `.kanji-stage-container` (264×264 board + Watch/Practice toolbar + coach banner + practice button rows + 3-box notebook + status line) + `.quick-lang-pill-bar` → **806px** hero | `.kanji-stage-container` only: 264×264 dark board + Watch/Practice toolbar → **365px (人) / 402px (語)** hero |
| Moved into masonry as leaf cards | — | `#watch-controls`, `#draw-controls` (`.practice-studio-panel` with coach banner, action buttons, `.practice-notebook`), `.stage-status-line`, `.quick-lang-pill-bar` — prepended to `.sheet-panels` in original DOM order, `break-inside: avoid` |
| Leaf card styling | — | `.practice-studio-panel` max-width 100% in masonry column; `.stage-status-line` styled as compact surface-2 chip; 16px bottom margin on moved cards |
| Prev/next bar | `.sheet-nav .btn { flex: 0 1 220px }`, both left-aligned | `.sheet-nav { justify-content: space-between }` → prev at x=85, next at x=1615 (right edge 1835 = content right edge), full-width span |

**Files:** `js/app.js` (`applyDesktopSheetLayout` reparenting), `css/responsive.css` (Step 57/58 desktop block), `index.html` (`?v=167` ×8), `sw.js` (`kanji-dark-v167` + 5 URLs), `scripts/verify-build.js` (cache checks v167).
**Data / FSRS / progress / palette tokens:** unchanged (`js/data-core.js` regenerated — only `generated` timestamp changed).

### Section audit (unchanged from step57 — every section appears once)
identity · readings · main word · all vocabulary · all sentences · story · components · board · radical family · sound family · twins · reading pattern · FSRS · note · prev/next · usage tips · derived family · visual formula · radical note · quick-lang bar · quick toolbar · hierarchy breadcrumb · moved board controls/notebook/status.
**Cannot place: frequency** — no `frequency` field exists in any kanji record (Hard Rule 1).

---

## Local headless Chrome proof (1920×1080)

Screenshots: `reports/step58-sheet-jin-1920-top.png`, `reports/step58-sheet-go-1920-top.png`.
Geometry: `reports/step58-geometry.json`.

| Case | Hero height (target ≤560px) | Hero cols (A \| B \| C) | Blank under identity | Blank under main word+sentence | Board | Prev / Next x | Final blank | Collapsed details | Dup `(word+reading)` / sentence | Vermilion outside twins | Min font | No-audio |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 人 1920 | **365px** ✓ | 347 \| 333 \| 365 | **18px (5%)** | **32px (9%)** | 264×264 | 85 / 1615 (right edge 1835) | 3% | 0/4 | 0 / 0 | 0 (1 in twins) | 13px | 0 |
| 語 1920 | **402px** ✓ | 347 \| 402 \| 365 | **55px (14%)** | **0px (0%)** | 264×264 | 85 / 1615 (right edge 1835) | 3% | 0/3 | 0 / 0 | 0 (1 in twins) | 13px | 0 |

- Before (step57): hero 806px, blank under identity 459px (57%), blank under main word 473px (59%).
- Board background remains dark radial gradient to `rgb(14, 17, 22)`; no paper/white mode, no fake waveform or story illustration.
- No horizontal overflow in either case.

---

## Build / verify

```
node scripts/build-data.js      ✓ (12,077 KB bundle; only generated timestamp changed)
node scripts/verify-ruby.js     ✓ (3703 checked, 0 mismatches)
node scripts/verify-build.js    ✓ (44/44 checks passed, cache v167)
```

## Cache

- `index.html`: `?v=167` (8 occurrences)
- `sw.js`: `CACHE_NAME = 'kanji-dark-v167'` + 5 asset URLs `?v=167`

## Commit & Push

- Commit: `acf9292` (`fix(step58): desktop hero height <=560px, prev/next full width, cache v167`)
- Push range: `e6b0745..<this docs commit>`
- Push: `git push origin master:main`

## Needs auditor / human verification

- Live site ≥1200px after push (headless local proof is not live proof).
- Confirm practice controls/notebook still work in masonry position (Watch/Practice toggle, undo/clear, notebook save) — DOM moved by reparenting, IDs/handlers unchanged.

## Stop

Auditor verifies live.

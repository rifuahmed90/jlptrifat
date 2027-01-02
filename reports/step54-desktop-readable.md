# Step 54 — Desktop readability + kanji sheet one-page (≥1200px only)

## Errors found during proof (fixed before commit)
1. **Flashcard grade buttons detached right** — first 1920px proof showed the
   Step-44 quiz grid (`q | o` areas) splitting the flashcard box (498px, left)
   from the rate row (450px, right, overlapping the box). Fixed: desktop
   flashcard body becomes a centered column; box and rate row are both
   `min(720px, 100%)`, same left edge, 32px gap below the card.
2. **Sheet panel chunks overlapped** — each tab's content is split into 3
   sequential `.sheet-tab-panel` chunks in the DOM (9 chunks total), so
   placing panels by `data-sheet-panel` put 3 chunks into the same grid cell
   (SRS card over the main-word heading; note card over the writing board).
   Fixed with `:nth-of-type` per-chunk row placement — zero overlap in the
   final screenshots and geometry.
3. **Step-48 token check failed** — literal `font-size: 13/14/15/24/30/32px`
   in the new block tripped the ≤32px literal rule. Fixed by deriving the
   same sizes from tokens (`calc(var(--font-title) + 4px)` = 32px, etc.).
   Computed sizes unchanged.

## What was built (3-column variant, not the fallback)
CSS-only desktop block appended to `css/responsive.css`
(`@media (min-width: 1200px) and (hover: hover) and (pointer: fine)`).
No markup, data, palette, FSRS or progress changes. <1200px untouched.

1. **Width:** shell `max-width: min(100% - 48px, 1800px)`, sidebar column
   200px, `.view` max-width 1600px. At 1920px: shell 1800px, view 1598px.
2. **Type balance:** page titles 32px (token calc), sheet glyph 72px,
   kanji tile glyph 30px, sheet Bangla meaning 24px. All meaning/reading
   classes ≥13px at desktop (computed check below), secondary text in
   `--text-2` (one step lighter than `--muted`).
3. **Kanji sheet = one page, no tabs:** `.sheet` is a 1720px-max grid with
   one scroll (94dvh). Slim header row: back button + JLPT badge + star
   (col 1) and the breadcrumb chain (cols 2–3) on the same row.
   LEFT identity (300px, sticky): glyph 72px, Bangla meaning fully visible,
   primary reading, on/kun lines, JLPT/strokes/radical tags.
   MIDDLE মূল (694px): main word, example sentence, all vocabulary open,
   usage note, SRS detail card. RIGHT শিখুন+তথ্য (628px): writing board
   264×264 fully visible, story/components, note, radical family, then all
   readings, sound family, twins, pitch, example sentences.
   Tab bar hidden at ≥1200px; all 9 panel chunks shown via per-chunk grid
   rows (`display: contents` on `.sheet-panels`). Prev/next nav at bottom.
   Study-trail bar is hidden only at ≥1200px to keep the single header row
   (trail chips remain on mobile/tablet; back buttons unchanged).
   Frequency is not rendered anywhere in the current sheet markup, so it
   could not be placed in the identity card without inventing UI/data.
4. **Columns spend width:** kanji grid 12 across at 1920px (8 at 1200–1599),
   tile 118×112px; Words 3 across (card 509×103px, was ~115px tall ×2);
   Grammar 3 across.
5. **Filters compact + sticky:** browse controls card and Words/Grammar
   filter blocks are sticky under the topbar (88px offset); toolkit is one
   compact 7-across row. Kanji grid starts in the first viewport.
6. **Flashcard:** centered 720px; grade row directly under the card, same
   width/left edge. Quiz setup widened to 1180px with a 4-column mode grid.
7. **Prose cap:** sheet panel text / story / sentence meaning capped at
   68ch.

## Proof (1920×1080, headless Chrome CDP against local serve)
Screenshots in `reports/`: `step54-home-1920.png`,
`step54-library-1920.png`, `step54-words-1920.png`,
`step54-grammar-1920.png`, `step54-sheet-jin-1920.png`,
`step54-sheet-go-1920.png`, `step54-flashcard-1920.png`.
Geometry in `reports/step54-geometry.json`:

- Home: vw 1920, shell 1800px, sidebar 200px, view 1598px, title 32px,
  horizontal overflow 0 (`scrollWidth` 1920).
- Library: kanji grid **12 columns**, tile 118×112px; controls sticky —
  after scrolling 700px, controls top 88px vs topbar bottom 87px (gap 1px,
  overlap false).
- Words: 3 columns, card 509×103px, word meaning 14px. Grammar: 3 columns.
- Sheet 人: sheet 1720×1015px; columns aside 300 / main 694 / learn 628px;
  glyph 72px; Bangla meaning 24px, fully visible («মানুষ»); board 264×264,
  fully inside sheet; tabs `display:none`; all column-pair overlaps false.
- Sheet 語: same geometry; meaning «ভাষা / শব্দ» fully visible.
- Flashcard revealed: box 720px at left 600, rate row 720px at left 600
  (width diff 0, left diff 0), 32px below the card, fully in viewport.
- Font check (sheet 人 open, 1920px): 259 visible meaning/reading leaf
  elements, minimum computed size **13px**, 0 below 13px
  (sizes present: 13/14/16/24/28px).
- Mobile sanity at 390px (must be unchanged): sheet 390px, tab bar
  `display:grid`, inactive learn panel `display:none`, kanji grid 3 cols,
  no horizontal overflow.

## Build / verify
- `node scripts/build-data.js` — passed (data-core regenerated; only the
  `generated` timestamp changed).
- `node scripts/verify-ruby.js` — passed (3703 checked, 0 mismatches).
- `node scripts/verify-build.js` — **passed 100%** after token-calc fixes
  above; cache expectations updated v162 → v163 (27× `?v=163`, 15×
  `kanji-dark-v163` in the checker).
- Cache bumped in both files: `index.html` 8× `?v=163`,
  `sw.js` `kanji-dark-v163` + 5 asset URLs `?v=163`.

## Commit
- Code + screenshots + geometry: `9f47b1f`
  (`feat(step54): desktop readability + one-page kanji sheet at >=1200px, cache v163`)
- This report follows in the next docs commit; push `master:main` after.

## Needs auditor / human verification
- Live site at a real ≥1920px monitor (screenshots here are headless
  Chrome at exactly 1920×1080 against local files).
- Sheet at 1200–1400px widths (3 columns get narrow; board is fixed 264px).
- The study-trail bar is desktop-hidden by design (see above) — confirm
  acceptable, or it can be folded into the header row later.
- Long sheet scroll: right column (learn+info) makes the one-page sheet
  ~4900px tall for 人 — single scroll as required, but owner should judge
  the length.

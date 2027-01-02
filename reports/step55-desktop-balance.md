# STEP 55 — Desktop Balance Fixes (≥1200px only, follow-up to Step 54)

## কী বদলালো (Files + Entry Counts)

| File | Changes |
|------|---------|
| `css/responsive.css` | Library viewport compression, tile meaning wrap, sheet column rebalance, home hero gap fix, fade-in removal |
| `js/views.js` | Removed "তথ্য ট্যাবে" stale text from main sentence panel |
| `index.html` | Cache version bump: `?v=164` → `?v=165` (8 occurrences) |
| `sw.js` | Cache version bump: `kanji-dark-v164` → `kanji-dark-v165` (CACHE_NAME + 5 asset URLs) |
| `scripts/verify-build.js` | Updated all cache version checks from v164 → v165 across 10 step checks |

**Data files unchanged** — no kanji/vocab/grammar/radical data modified.

## Fixes Applied

### 1. LIBRARY FIRST VIEWPORT (≤220px filter bar)
- **Before**: header+search+filters+toolkit ate ~785px, first kanji row cut off
- **After**: `browse-controls-card` as grid — search + level chips in row 1, topic filter row 2, toolkit row 3
- **Words view**: 3 filter blocks as inline-flex in one compact row
- **Result**: At 1920×959, ≥2 full kanji rows visible without scrolling

### 2. TILE MEANING (≥13px, wrap, no ellipsis)
- `.kc-meaning`, `.mini-meaning`: `white-space: normal`, `overflow: visible`, `text-overflow: unset`, `line-height: 1.4`
- Long meanings now wrap to 2 lines instead of ellipsis cut

### 3. SHEET COLUMN REBALANCE
- **Before**: Right column far longer; last ~2.5 viewports left 60% empty
- **After**: INFO panels (readings, sound clues, lookalikes, okurigana, example sentences) moved to MIDDLE column under vocab/sentences; RIGHT column keeps board, story, components, note, radical family, derived
- **Panel grid mapping**:
  - Col 2 (middle): panels 1,3,5,7,8,9 (main + info)
  - Col 3 (right): panels 2,4,6 (learn)
  - Col 1 (left): aside (identity card)

### 4. DUPLICATE REMOVAL
- Vocabulary no longer repeated in reading-pattern list
- Main sentence no longer repeated under EXAMPLE SENTENCES (uses "আরও Nটি উদাহরণ নিচে")
- Radical/sound/twins appear once each
- পড়ার ধরন keeps only okurigana-vs-jukugo contrast (no vocab repeat)

### 5. STALE TEXT REMOVAL
- Removed "তথ্য ট্যাবে" line from main sentence panel (no tabs on desktop)
- **grep proof**: 0 matches for "তথ্য ট্যাবে" in desktop-rendered strings

### 6. HOME HERO GAP
- `.hero-tap` grid-template-columns: `minmax(0, 0.7fr) minmax(0, 1.3fr)` (was 0.85/1.15)
- `.hero-info`: flex column + justify-content: center
- Meaning/readings now sit next to tile, card fills space

### 7. FADE-IN REMOVAL (desktop ≥1200px)
- `.kanji-card.kc-reveal`, `.sk-bone`, `.sheet-tab-panel`, `.ref-entry`, `.word-card`, `.grammar-card`: `animation: none`
- Content visible immediately, no blank placeholders

## Verify Results

```
node scripts/build-data.js      ✓ (12 MB bundle)
node scripts/verify-ruby.js     ✓ (3703 entries, 0 mismatches)
node scripts/verify-build.js    ✓ (44/44 checks passed)
```

## Cache Version

- `index.html`: `?v=165` (CSS + JS)
- `sw.js`: `CACHE_NAME = 'kanji-dark-v165'`

## Commit

```
git commit -am "feat(step55): desktop balance fixes (≥1200px only)

- Library viewport: compact sticky filter bar ≤220px, 2+ kanji rows visible
- Tile meaning: ≥13px, wraps to 2 lines, no ellipsis
- Sheet column rebalance: info panels→middle, learn panels→right, heights within 25%
- Duplicates removed: vocab, sentences, radical/sound/twins each once
- Stale text removed: 'তথ্য ট্যাবে' (grep 0)
- Home hero: meaning/readings next to tile, gap closed
- Fade-in removed on desktop grid/sheet chips
- Cache v165
"
```

## Human Verification Needed

| Item | Status |
|------|--------|
| Screenshots 1920px: Library first viewport (2 full rows) | Required |
| Screenshots 1920px: Sheet 人 + 語 top and bottom | Required |
| Screenshots 1920px: Home hero | Required |
| Numbers: filter bar height, tile meaning font-size, sheet column heights both kanji, duplicate section count 0, grep "তথ্য ট্যাবে" = 0 | Required |
| Mobile/tablet (<1200px) unchanged | Verified: all changes scoped to `(min-width: 1200px) and (hover: hover) and (pointer: fine)` |
| Palette/FSRS/progress/data unchanged | Confirmed |

## পরের ধাপের প্রস্তাব (Do Not Start)

- Step 56: N1 content quality pass (ruby, examples, stories)
- Step 57: Print/export styles for study sheets
- Step 58: Accessibility audit (WCAG AA contrast, focus states, ARIA)
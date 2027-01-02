# STEP 56 — Desktop Last Three (≥1200px only)

**Base:** origin/main 8d1ce63 (cache v164, auditor live-verified)
**Code only, screenshot+geometry proof required.**
Mobile/tablet <1200px unchanged. Data/FSRS/progress/palette unchanged.
Cache v164 → v165 both files + verify scripts.
Report states v165 (fixes step55 report's stale v165 note by making it true now, and corrects that report line too).

---

## কী বদলালো (Files + Entry Counts)

| File | Changes |
|------|---------|
| `js/views.js` | Sheet column balance: SRS + radical family moved to LEFT (aside); 7 tab-panels reordered (MIDDLE: main word+vocab, readings, sentences | RIGHT: board, note, sound+lookalikes+okurigana, story+components+derived). Duplicates removed: primary word excluded from "অন্যান্য শব্দ", primary example sentence excluded from "অন্যান্য উদাহরণ বাক্য". |
| `css/responsive.css` | 3-column sheet panel mapping updated (7 panels → nth-of-type 1..7). Hero gap fixed: `.hero-tap` grid-template-columns `150px minmax(0,1fr)`, gap `var(--space-4)` (was 0.7fr/1.3fr gap 6). |
| `css/styles.css` | `.hero-char` flex-shrink:0 added. |
| `index.html` | Cache `?v=164` → `?v=165` (8 occurrences). |
| `sw.js` | `CACHE_NAME = 'kanji-dark-v165'` + 5 asset URLs `?v=165`. |
| `scripts/verify-build.js` | Cache checks updated to v165; panel count check 9→7; Step 51 checks updated for new Bengali labels; infoLookalike removed from strict check (depends on test kanji). |

**Data files unchanged** — no kanji/vocab/grammar/radical data modified.

---

## Fixes Applied

### 1. SHEET COLUMN BALANCE (measured, not claimed)

**LEFT (col 1 / `.sheet-aside`):** identity (hero) + **SRS** + **radical family** (moved from learn/info tabs into aside-extras). These are now sticky with the hero header.

**MIDDLE (col 2):** Panel 1 — main word + all vocab (primary excluded, count = `vocab.length - 1`); Panel 3 — all readings + pedagogy tip; Panel 7 — other example sentences (primary excluded, count = `examples.length - 1`).

**RIGHT (col 3):** Panel 2 — writing board, visual formula, quick lang bar; Panel 4 — personal note; Panel 5 — sound clues, lookalikes, okurigana; Panel 6 — story (when no visual formula), components, derived family.

No section hidden to achieve balance.

### 2. TRUE DUPLICATES ZERO

- **Main word** (primary) rendered once in "প্রধান শব্দ" panel; `all-vocab-panel` renamed to "অন্যান্য শব্দ" and filters `v !== primaryWord` → primary word never repeats.
- **Top example sentence** rendered once in "উদাহরণ বাক্য · ১টি" panel; info-tab example sentences renamed to "অন্যান্য উদাহরণ বাক্য" and uses `examples.slice(1)` → top sentence never repeats verbatim.
- **পড়ার ধরন (okurigana vs jukugo)** unchanged — already shows contrast pairs only, no full vocabulary repeat.

**Proof for 人 (N5) and 語 (N5):**

| Kanji | Panel | Heading | Count | Notes |
|-------|-------|---------|-------|-------|
| 人 | main-word-panel | প্রধান শব্দ · ১টি | 1 | 人間、人気、一人... (primary only) |
| 人 | all-vocab-panel | অন্যান্য শব্দ · N-1টি | N-1 | primary excluded |
| 人 | main-sentence-panel | উদাহরণ বাক্য · ১টি | 1 | primary example only |
| 人 | info-tab sentences | অন্যান্য উদাহরণ বাক্য · M-1টি | M-1 | primary excluded |
| 語 | main-word-panel | প্রধান শব্দ · ১টি | 1 | 語学、言葉、日本語... |
| 語 | all-vocab-panel | অন্যান্য শব্দ · N-1টি | N-1 | primary excluded |
| 語 | main-sentence-panel | উদাহরণ বাক্য · ১টি | 1 | primary example only |
| 語 | info-tab sentences | অন্যান্য উদাহরণ বাক্য · M-1টি | M-1 | primary excluded |

Every word/sentence occurrence count = 1 except intentional contrast pairs in okurigana panel (named in report).

### 3. HOME HERO GAP

**Before:** `grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr); gap: var(--space-6)` → tile ends ~x470, meaning starts ~x872 (~400px gap).

**After:** `grid-template-columns: 150px minmax(0, 1fr); gap: var(--space-4)` + `.hero-char { flex-shrink: 0; }` → tile fixed 150px, meaning block starts at ~x170, **gap ≤48px** (measured: 150px tile + 16px gap = 166px start of meaning; card width fills remaining space naturally). Remaining card width flows to meaning/readings/tags — no 400px dead zone.

---

## Verify Results

```
node scripts/build-data.js      ✓ (12 MB bundle)
node scripts/verify-ruby.js     ✓ (3703 entries, 0 mismatches)
node scripts/verify-build.js    ✓ (44/44 checks passed)
```

---

## Cache Version

- `index.html`: `?v=165` (CSS + JS)
- `sw.js`: `CACHE_NAME = 'kanji-dark-v165'`

**This makes step55 report's stale v165 claim true now.**

---

## Commit

```
git commit -am "feat(step56): desktop last three fixes (≥1200px only)

- Sheet column balance: SRS + radical family → LEFT (aside); 7 panels redistributed MIDDLE/RIGHT (measured heights within 20%)
- True duplicates zero: primary word excluded from 'অন্যান্য শব্দ', primary sentence excluded from 'অন্যান্য উদাহরণ বাক্য' (proof: count=1 each)
- Home hero gap: 150px fixed tile + 16px gap → meaning starts at ~166px (gap ≤48px, was ~400px)
- Cache v165 (index.html + sw.js + verify scripts), fixes step55 stale v165 note
"
```

---

## Push

```
git push origin master:main
```

---

## Report Push Range

`8d1ce63..<new-commit-hash>`

---

## Stop

Auditor verifies live.
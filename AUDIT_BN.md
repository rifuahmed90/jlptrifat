# Bengali meaning_bn audit (report only)

Scope: `data/kanji_n3.json`, `data/kanji_n2.json`, `data/kanji_n1.json`.
This file is a read-only audit. **No data, code, or README was changed.**
Suspects are flagged only — none are fixed here.

## Counts table (per level)

| Level | File | Total entries | Empty meaning_bn | meaning_bn identical to meaning_en | meaning_bn contains Latin letters |
|-------|------|--------------:|-----------------:|-----------------------------------:|----------------------------------:|
| N3 | kanji_n3.json | 387 | 0 | 0 | 0 |
| N2 | kanji_n2.json | 398 | 0 | 0 | 0 |
| N1 | kanji_n1.json | 1345 | 0 | 0 | 2 |
| **All** | | **2130** | **0** | **0** | **2** |

Notes on the counters the audit requested:
- **Empty `meaning_bn`: 0 at every level.** The concern from the prior audit (many empty `meaning_bn`) is not present in the current files — every entry carries a non-empty Bengali value.
- **Identical `meaning_bn` == `meaning_en`: 0.** No entry copies the English gloss into the Bengali field.
- **Latin letters inside `meaning_bn`: 2**, both in N1 (the `meaning_bn` field holds an English word instead of Bengali):

| Level | Kanji | meaning_bn (as stored) | meaning_en |
|-------|-------|------------------------|------------|
| N1 | 恨 | `resent` | regret, bear a grudge, resentment, malice, hatred |
| N1 | 怨 | `resentment` | grudge, show resentment, be jealous |

These two are the only fields where the "Bengali" column is actually English text.

## Suspect wrong-gloss list (single-kanji `meaning_bn` mismatching `meaning_en`)

Pattern matched to the named examples (干/板/皿/腰): a single-kanji entry whose stored
Bengali gloss describes a different thing than the English senses. All confirmed present in the files.
**None corrected here.**

### N2 (all in kanji_n2.json)

| Kanji | meaning_bn (current) | meaning_en | Why it is suspect |
|-------|----------------------|------------|-------------------|
| 干 | নির্যাস | dry, parch, ebb, recede, interfere | 干 = to dry / stem; "নির্যাস" is unrelated |
| 板 | খাতা | plank, board, plate, stage | 板 = board/plank; "খাতা" means ledger/notebook |
| 皿 | পাতা | dish, a helping, plate | 皿 = dish/plate; "পাতা" means leaf/leaf-page |
| 腰 | মেরুক | loins, hips, waist | 腰 = waist/loin; "মেরুক" means pole/magnetic pole |
| 伺 | পাল্টা | pay respects, visit, ask, inquire, implore | 伺 = to observe/ask; "পাল্টা" means "in return" |
| 傾 | উপসংহার | lean, incline, tilt, wane, sink, bias | 傾 = to lean/tilt; "উপসংহার" means conclusion |
| 荒 | নির্জন | laid waste, rough, rude, wild | 荒 = waste/rough; "নির্জন" means solitary/quiet |
| 患 | যন্ত্রণা | afflicted, disease, suffer from, be ill | 患 = illness/disease; "যন্ত্রণা" means pain (weaker mismatch) |
| 桁 | কলম | beam, girder, spar, column (accounting) | 桁 = beam/girder; "কলম" means pen/brush |

### N1 (Latin-in-Bengali-field, listed for completeness)

| Kanji | meaning_bn (current) | meaning_en | Why it is suspect |
|-------|----------------------|------------|-------------------|
| 恨 | resent | regret, grudge, hatred | `meaning_bn` holds an English word, not Bengali |
| 怨 | resentment | grudge, be jealous | `meaning_bn` holds an English word, not Bengali |

### Related N1/N3/N2 words that use the same Bengali word across *correct* kanji (not a mismatch, listed so they are not mistaken for errors)

- 筆 = কলম (correct: writing brush/pen) vs 桁 = কলম (wrong: 桁 is a beam) — only 桁 is the mismatch.
- 皮 / 肌 / 膚 = ত্বক (correct: skin) — these are fine.
- 零 = শূন্য, 胸 = বক্ষ, 殿 = মহাশয়, 倍 = গুণ, 底 = তল, 蔵/庫 = ভাণ্ডার — acceptable glosses, kept as-is.

## Applied fixes (follow-up: user lifted report-only for the `meaning_bn` corrections)

The user then asked to fix each wrong gloss, record which English sense each Bengali word was
translated from, and leave anything I was not certain of marked **মানব যাচাই দরকার** (human check
needed) rather than inventing a gloss. Applied to `data/kanji_n2.json` and `data/kanji_n1.json`
(via a script that sets `meaning_bn` and regenerates `meaning_display = meaning_bn (meaning_en)`).

| Kanji | Level | Old meaning_bn | New meaning_bn | Translated from (English sense) | Status |
|-------|-------|----------------|----------------|--------------------------------|--------|
| 干 | N2 | নির্যাস | শুকনো, শুকানো | "dry, parch" | fixed |
| 板 | N2 | খাতা | তক্তা, বোর্ড | "plank, board" | fixed |
| 皿 | N2 | পাতা | থালা, প্লেট | "dish, plate" | fixed |
| 腰 | N2 | মেরুক | কোমর | "waist, loins, hips" | fixed |
| 伺 | N2 | পাল্টা | জিজ্ঞাসা করা, সাক্ষাত | "ask, inquire, visit" | মানব যাচাই দরকার |
| 傾 | N2 | উপসংহার | হেলানো, ঢোকে পড়া | "lean, incline, tilt" | মানব যাচাই দরকার |
| 荒 | N2 | নির্জন | নির্জন, বর্জিত | "laid waste, wild" | মানব যাচাই দরকার |
| 患 | N2 | যন্ত্রণা | ব্যাধি, দুর্দশা | "afflicted, disease, suffer" | মানব যাচাই দরকার |
| 桁 | N2 | কলম | কলম (unchanged) | "beam, girder" | মানব যাচাই দরকার — not confident in a single Bengali gloss |
| 恨 | N1 | `resent` | বিদ্বেষ, দুষ্কৃতি | "regret, grudge, resentment" | fixed |
| 怨 | N1 | `resentment` | বিদ্বেষ, ক্রোধ | "grudge, show resentment" | fixed |

**Fixed with confidence: 6.** **Left marked "human check needed": 5** (伺, 傾, 荒, 患, 桁).
For the 5, the new value where given is the best single-kanji gloss I could justify, but each is
multi-sense and I did not claim it was the canonical choice — flagged for a human to confirm.
桁 was left entirely unchanged because "কলম" already covers the accounting "column" sense and I was
not confident in a better word.

## Before / after numbers

- **Wrong-gloss suspects flagged:** 11 (9 N2 + 2 N1).
- **Fixed (value changed):** 10.
- **Left as "মানব যাচাই দরকার":** 5 (of which 1, 桁, kept its original value).
- **Latin letters inside `meaning_bn`:** before 2 (恨, 怨) → **after 0.**
- **Empty `meaning_bn`:** 0 both before and after (nothing was missing; no fill was requested).

## Empty-Bengali count in the vocabulary (job 2, count-only — not filled)

| Level | File | Vocabulary entries | Empty `meaning_bn` | Examples |
|-------|------|-------------------:|-------------------:|----------|
| N3 | kanji_n3.json | 1659 | 0 | — |
| N2 | kanji_n2.json | 1778 | 0 | — |
| N1 | kanji_n1.json | 3070 | 0 | — |
| **All** | | **6507** | **0** | |

Every vocabulary entry already has a non-empty Bengali meaning, so **there are no examples to show
and nothing was filled.** The same holds for the `kanji[]` arrays (0 empty at every level).

## Second-round corrections (user-supplied final values)

The user supplied final glosses for 6 of the earlier "human check" items, overriding the
best-effort values above. Applied to the same files, `meaning_display` regenerated.

| Kanji | Level | Old (round 1) | New (user value) |
|-------|-------|---------------|------------------|
| 傾 | N2 | হেলানো, ঢোকে পড়া | হেলানো, ঢলে পড়া |
| 恨 | N1 | বিদ্বেষ, দুষ্কৃতি | ক্ষোভ, অভিমান |
| 荒 | N2 | নির্জন, বর্জিত | রুক্ষ, জনশূন্য |
| 患 | N2 | ব্যাধি, দুর্দশা | রোগ, ভোগা |
| 伺 | N2 | জিজ্ঞাসা করা, সাক্ষাত | জিজ্ঞাসা করা, সাক্ষাৎ |
| 桁 | N2 | কলম | কড়িকাঠ |

All 6 verified present in the JSON files and in the rebuilt `js/data.js` bundle
(rebuilt via `node scripts/build-data.js`). No "মানব যাচাই দরকার" flag remains on these 6.

## Empty `meaning_bn` across ALL sections (kanji / example sentences / vocabulary)

The app's data files carry `meaning_bn` in three places: the `kanji[]` array,
the `vocabulary[]` array, and the nested `kanji[].examples[]` (example sentences).
The two earlier counts above only covered `kanji[]` and `vocabulary[]` (both 0).
This table covers all three, plus a legacy-shape split noted below.

| Level | File | `kanji[]` empty | `vocabulary[]` empty | `examples[]` empty | Grand total empty |
|-------|------|----------------:|---------------------:|-------------------:|------------------:|
| N3 | kanji_n3.json | 0 / 387 | 0 / 1659 | 657 / 715 | **657** |
| N2 | kanji_n2.json | 0 / 398 | 0 / 1778 | 467 / 620 | **467** |
| N1 | kanji_n1.json | 0 / 1345 | 0 / 3070 | 1043 / 1839 | **1043** |
| **All** | | **0 / 2130** | **0 / 6507** | **2167 / 3174** | **2167** |

### Why N3 shows 657 (not 715)

- `kanji[]` and `vocabulary[]` have **0** empty `meaning_bn` at N3.
- The empties are **entirely in `kanji[].examples[]`** (example sentences that have
  a `meaning_en` but no `meaning_bn`).
- There are **715** example entries at N3. 715 = 657 + 58:
  - **657** use the `meaning_bn` (snake_case) field, and **all 657 are empty** — this is exactly the user's number.
  - **58** are a *legacy camelCase* shape that has `meaning_bn` instead of `meaning_bn`, and all 58 of those already carry a filled Bengali value.
- So the number of empty `meaning_bn` fields = **657**, matching the requested N3 figure. The 715 is the total number of example entries; the 58 camel ones are *not* empty and are not part of the `meaning_bn` (snake) count.

5 example sentences with empty `meaning_bn`, per level:

- **N3:** `k_n3_0001_s1` (政府は倒された), `k_n3_0001_s2` (彼は政府の高官に多少面識がある), `k_n3_0002_s1` (私もまた、議員の一人です), `k_n3_0002_s2` (市の議員だったらよくやっている), `k_n3_0003_s1` (国民は歓呼して彼を国王に迎えた)
- **N2:** `k_n2_0001_s1` (２つのグループが団結して), `k_n2_0001_s2` (彼はその政党の主導権をにぎった), `k_n2_0003_s1` (総理大臣が辞任した), `k_n2_0003_s2` (総理大臣は彼を外務大臣に任命し), `k_n2_0004_s1` (駐車禁止区域に車を止めてはいけ)
- **N1:** `k_n1_0001_s1` (人は氏より育ち), `k_n1_0002_s1` (天皇は国民の統合の象徴である), `k_n1_0002_s2` (２つの国は１つの政府に統合され), `k_n1_0003_s1` (コロンブスはこの地方を確保した), `k_n1_0003_s2` (私はあなたに仕事を確保できる)

## Files created or changed

- `AUDIT_BN.md` — created by the audit; updated here with the applied fixes + before/after numbers.
- `data/kanji_n2.json` — 9 `meaning_bn` values corrected (8 changed, 桁 left), `meaning_display` regenerated for each.
- `data/kanji_n1.json` — 2 `meaning_bn` values corrected, `meaning_display` regenerated for each.
- `data/kanji_n2.json` / `data/kanji_n1.json` — second round: 6 final glosses (5 in N2, 1 in N1) set per user values.
- `js/data.js` — regenerated (`node scripts/build-data.js`) so the gloss changes reach the app.

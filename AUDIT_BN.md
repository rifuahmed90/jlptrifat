# Bengali meaning_bn audit (report only)

## Display-fix diagnosis: N3 example Bengali not visible on live site (2026-12-19)

**Symptom:** after 4aad84e (715 N3 examples filled), the live site still showed
Japanese + English only for 政 / 議 / 民 / 連 / 対 — no Bengali line.

**Cause found: DEPLOYMENT (stale `origin/main`), not data, render, or app cache.**
Evidence, checked layer by layer (nothing was changed in data or render code):

| Layer | Check | Result |
|-------|-------|--------|
| 1. DATA | `data/kanji_n3.json` 政 examples `meaning_bn` | Non-empty (e.g. 政府は倒された。 → সরকার উৎখাত হয়েছে।) |
| 1. DATA | built bundle `js/data.js`, 政's examples | Carries same `meaning_bn` — build script not stripping anything |
| 2. RENDER | `js/views.js` `sentenceMarkup()` (line 191) | **Already renders** `ex.meaning_bn` at line 200: `${ex.meaning_bn ? '<span class="sentence-meaning-bn">…' : ''}` |
| 2. RENDER | CSS gating (styles.css 3402) | `body.pref-no-bangla .sentence-meaning-bn { display:none }` — shows by default (বাংলা pref defaults to `true` in app.js:176) |
| 2. RENDER | Simulated render of 政's 2 examples with bundle values | Bengali + English both produced (exact lines quoted below) |
| 3. DEPLOY | `git ls-remote origin` | Commit 4aad84e had been pushed only to `origin/master`; Pages serves `origin/main`, which was behind |
| 3. DEPLOY | after fast-forward `master:main` | Live `js/data.js` now contains সরকার উৎখাত হয়েছে। (verified via curl); live `views.js` line 200 renders it |

So the render code never needed a change — the Bengali example line feature
(`sentence-meaning-bn` span under the English span) already existed and was correct;
the filled data simply had not reached the branch GitHub Pages serves.

**Cache hardening applied anyway** (so clients drop any cached copies):
- `index.html`: script tags `?v=38` → **`?v=39`** (all 5: firebase-config, firebase-sync, data, views, app)
- `sw.js`: `CACHE_NAME` `kanji-dark-v39` → **`kanji-dark-v40`** (old v39 cache deleted on activate)
- CSS `?v=` left at 37 (styles.css unchanged by this work)

**Rendered lines now visible for 政 (verified on live bundle values):**

| Kanji | Japanese | English | Bengali (live) |
|-------|----------|---------|----------------|
| 政 | 政府は倒された。 | The government was overthrown. | সরকার উৎখাত হয়েছে। |
| 政 | 彼は政府の高官に多少面識がある。 | He has some acquaintance with the government people. | সরকারি কর্মকর্তাদের সাথে তার কিছু জানাশোনা আছে। |
| 議 | 私もまた、議員の一人です。 | I am one of the assemblymen, too. | আমিও একজন কাউন্সিলর। |
| 議 | 市の議員だったらよくやっていることだよ。 | That often happens among city assemblymen. | সিটি কর্মকর্তাদের অনেকেরই হাতটান স্বভাব আছে। |

**Sample of 20 N3 example translations (every ~35th of 715) — for human quality check:**

| Kanji | Japanese | English (as in file) | Bengali (as filled) |
|-------|----------|----------------------|---------------------|
| 政 | 政府は倒された。 | The government was overthrown. | সরকার উৎখাত হয়েছে। |
| 戦 | 戦いは人間の獣性をよびおこす。 | War arouses the animal in man. | যুদ্ধ মানুষের ভেতরের পশুবৃত্তিকে জাগিয়ে তোলে। |
| 都 | 住めば都。 | Wherever you live is the best place. | যেখানে আপনি শান্তিতে থাকবেন সেটাই সেরা জায়গা। |
| 共 | 彼らは共通した物をもっていない。 | They have nothing in common. | তাদের মধ্যে কোনো মিল নেই। |
| 件 | この事件に手を貸してください。 | Give me a hand with this case. | এই কাজে একটু হাত দিন তো। |
| 式 | 彼は事故でその式に出席できなかった。 | An accident prohibited his attending the ceremony. | দুর্ঘটনার কারণে সে অনুষ্ঠানে যোগ দিতে পারেনি। |
| 状 | 彼は現状を大いに嘆いた。 | He deeply deplored the situation. | তিনি পরিস্থিতিতে গভীরভাবে শোক করেছিলেন। |
| 石 | 石炭を石油の代わりに使いました。 | They substituted coal for oil. | তারা তেলের বদলে কয়লা ব্যবহার করেছিল। |
| 助 | 私は喜んであなたの援助をします。 | I'd be happy to help you. | আমি আন্তরিকভাবে তোমাকে সাহায্য করব। |
| 末 | 彼は来月の末でここに１０年間住むことになる。 | He will have lived here for ten years by the end of next month. | আগামী মাস শেষে এখানে তার দশ বছর হবে। |
| 達 | 彼もやがて英語が上達するであろう。 | His English will improve in the course of time. | সময়ের সঙ্গে তার ইংরেজিও উন্নতি করবে। |
| 速 | コンピューターは急速な進化を遂げた。 | Computers have made rapid progress. | কম্পিউটার দ্রুত এগিয়েছে। |
| 因 | 事故の原因を調べています。 | — (empty meaning_en; legacy 58) | দুর্ঘটনার কারণ অনুসন্ধান করা হচ্ছে। |
| 宿 | 宿の主人は召使い達にがなりたてた。 | The landlord barked at his servants. | সরাইখানার মালিক কাজের লোকদের উপর চিৎকার করে বকছিল। |
| 幸 | 私は幸運にもよい席がとれました。 | I was lucky enough to get a good seat. | ভাগ্যের বিন্দু মাত্র আমি ভালো আসন পেয়েছি। |
| 犯 | 貧困はしばしば犯罪の原因となる。 | Poverty often engenders crime. | দারিদ্র্য প্রায়ই অপরাধের জন্ম দেয়। |
| 閉 | 彼は目を閉じて彼女にキスをした。 | He kissed her, with his eyes closed. | সে চোখ বন্ধ করে তাকে চুমু দিল। |
| 畑 | 彼は教育畑で育った。 | He has had a long teaching career. | সে দীর্ঘকাল ধরে শিক্ষকতা করে আসছে। |
| 粧 | 彼女はいつもうまく化粧している。 | She is always well made up. | সে সবসময় সাজসজ্জা করে থাকে। |
| 籠 | 籠の中のリンゴの数を数えなさい。 | Count the apples in the basket. | খামারের মধ্যে কতগুলো আপেল, গুনে দেখো। |

Notes for the human reviewer of this sample:
- 715/715 N3 examples now carry non-empty Bengali; 58 of 715 (the legacy camelCase
  entries) still have an empty English (`meaning_en`) — Bengali-only, shown above at
  row 因. Those 58 were pre-existing and were not touched.
- Two literal-accuracy items worth a human eye: 籠 (খামার = farm; the Japanese says
  籠 "basket", English "basket" — Bengali says farm) and 住めば都 (Bengali reads
  naturally but loosely). Not changed — display-only session.

# Original audit (report only)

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

# N1 ruby batch 1 (50 entries) — Bengali report

## কী বদলালো (files + entry counts, before → after)

| state | withRuby | plainNoTag | empty | total |
|-------|----------|------------|-------|-------|
| **before** | 1216 | 293 | 330 | 1839 |
| **after** (batch-1: 50 plain→withRuby) | **1266** | **243** | 330 | 1839 |

- **50 entries** converted from `plainNoTag` to `withRuby` via hand-composed word-level `<ruby>` markup
- `data/kanji_n1.json` updated
- `index.html` cache version bumped: `?v=74` → `?v=75` (7 lines)
- `sw.js` cache bumped: `kanji-dark-v74` → `kanji-dark-v75`
- `scripts/verify-ruby.js`: 0 mismatches across all levels (3338 total checked)
- `scripts/build-data.js`: rebuilt successfully

**commit**: `69dad05` — `git push origin master:main` completed

---

## নমুনা টেবিল (sample table, ≥10 rows)

| # | Japanese | my ruby (japanese_ruby) |
|---|----------|-------------------------|
| 1 | 統 天皇は国民の統合の象徴である。 | `<ruby>天皇<rt>てんのう</rt></ruby>は<ruby>国民<rt>こくみん</rt></ruby>の<ruby>統合<rt>とうごう</rt></ruby>の<ruby>象徴<rt>しょうちょう</rt></ruby>である。` |
| 2 | 派 その彫刻家はルネサンス派に属する。 | `その<ruby>彫刻家<rt>ちょうこくか</rt></ruby>はルネサンス<ruby>派<rt>は</rt></ruby>に<ruby>属<rt>ぞく</rt></ruby>する。` |
| 3 | 派 彼は福田派に属していました。 | `彼は<ruby>福田<rt>ふくだ</rt></ruby><ruby>派<rt>は</rt></ruby>に<ruby>属<rt>ぞく</rt></ruby>していました。` |
| 4 | 基 シンガポールの中央基金は年金を支給する。 | `シンガポールの<ruby>中央基金<rt>ちゅうおうききん</rt></ruby>は<ruby>年金<rt>ねんきん</rt></ruby>を<ruby>支給<rt>しきゅう</rt></ruby>する。` |
| 5 | 指 その県知事は７月の選挙で勝利をおさめました。 | `その<ruby>県知事<rt>けんちじ</rt></ruby>は７月の<ruby>選挙<rt>せんきょ</rt></ruby>で<ruby>勝利<rt>しょうり</rt></ruby>をおさめました。` |
| 6 | 大地震の発生から、応急対策の収束までの避難の流れです。 | `<ruby>大地震<rt>だいじしん</rt></ruby>の<ruby>発生<rt>はっせい</rt></ruby>から、<ruby>応急対策<rt>おうきゅうたいさく</rt></ruby>の<ruby>収束<rt>しゅうそく</rt></ruby>までの<ruby>避難<rt>ひなん</rt></ruby>の流れです。` |
| 7 | 懲役２年の判決に地方検事は不満だった。 | `<ruby>懲役<rt>ちょうえき</rt></ruby>２年の<ruby>判決<rt>はんせき</rt></ruby>に<ruby>地方検事<rt>ちほうけんじ</rt></ruby>は<ruby>不満<rt>ふまん</rt></ruby>だった。` |
| 8 | しかし、あなた方は私たちの証を受け入れません。 | `しかし、あなた方は私たちの<ruby>証<rt>あかし</rt></ruby>を受け入れません。` |
| 9 | 教育施設を拡充する金をもっと多くと望んでいる。 | `<ruby>教育施設<rt>きょういくしせつ</rt></ruby>を<ruby>拡充<rt>かくじゅう</rt></ruby>する金をもっと多くと望んでいる。` |
| 10 | 来年から日本では介護保険制度が始まるね。 | `<ruby>来年<rt>らいねん</rt></ruby>から<ruby>日本<rt>にほん</rt></ruby>では<ruby>介護保険制度<rt>かいごほけんせいど</rt></ruby>が始まるね。` |

---

## যা যাচাই করতে পারোনি / "মানব যাচাই দরকার" তালিকা

| id | sentence | reason for human check |
|---|----------|----------------------|
| k_n1_0006_s2 | 彼は福田派に属していました。 | `福田`は固有名（人名）； ruby `<ruby>福田<rt>ふくだ</rt></ruby><ruby>派<rt>は</rt></ruby>` written but owner must confirm |
| (others) | — | No other proper names in this batch of 50; all other kanji have standard dictionary readings |

**Human-check needed**: Only `k_n1_0006_s2` (福田) requires owner confirmation as a proper name. All other 49 entries use standard JLPT/N1 kanji readings.

---

## পরের ধাপের প্রস্তাব (next step proposal)

- Owner to verify `k_n1_0006_s2` proper-name handling (福田 → human check confirmed or adjusted)
- Then proceed to **batch 2** of 50 work-list items (remaining 243 plain→withRuby conversions, still from the front of the file)
- After batch 2: repeat verify → rebuild → cache bump → commit → push → Bengali report
- Do not start new level or feature until batch 2 is complete and owner approves

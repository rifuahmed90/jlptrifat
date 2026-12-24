# ধাপ-২: N3 ডেটা সম্পূর্ণতা (romaji, word_ruby, example reading)

- **Commit:** d0a8dbb (push করা হয়নি)
- **Script:** `scripts/step2-n3-completeness.js` — এক কমান্ডে apply (`node scripts/step2-n3-completeness.js`)
- **JSON indent:** 2 অক্ষত; শুধু নতুন/খালি ফিল্ড ভরেছে, পুরোনো কোনো ফিল্ড বদলায়নি (script-এ old→new ফিল্ড-ভিত্তিক যাচাই)
- **মোট N3 কাঞ্জি:** 387 | **Vocabulary:** 1,659 | **Examples:** 715

## ফলাফল (before → after)

| ঘাটতি | ফাইল | ফিল্ড | আগে খালি | পরে ভরা | পরে বাকি |
|---|---|---|---|---|---|
| কাঞ্জির romaji | `data/kanji_n3.json` → `kanji[]` | `on_romaji` | 387 | 385 | 2 (込, 畑 — `on_reading` নেই, N4-এর মতো খালি) |
| কাঞ্জির romaji | `data/kanji_n3.json` → `kanji[]` | `kun_romaji` | 387 | 352 | 35 (`kun_reading` নেই) |
| Vocabulary ruby | `data/kanji_n3.json` → `vocabulary[]` | `word_ruby` | 626 (কাঞ্জিওয়ালা শব্দে `<ruby>` ছিল না) | 626 | 0 |
| উদাহরণের পাঠ | `data/kanji_n3.json` → `kanji[].examples[]` | `reading` | 657 | 656 (নতুন) + 58 (আগেরগুলো বিরামসহ নিয়মিত) | 1 (বাদ, নিচে তালিকা) |

- **romaji:** N4-এর ৩৬১/৩৬১ টোকেন ও N5-এর সব (ঐতিহাসিক ৩টি ব্যতিক্রম বাদে) রূপান্তরকারী মিলিয়ে যাচাই করা হয়েছে। ডট/হাইফেন বাদ দিয়ে N4-এর ধাঁচে lowercase Hepburn (যেমন `つら.なる` → `tsuranaru`, `-づ.れ` → `zure`, `ショウ` → `shou`)।
- **word_ruby:** okurigana ruby-র বাইরে (N5/N4 ধাঁচ): `愛する` → `<ruby>愛<rt>あい</rt></ruby>する`, `明かり` → `<ruby>明<rt>あ</rt></ruby>かり`; কাতাকানা-মিশ্রিত `ジェット機` → `<ruby>ジェット機<rt>じぇっとき</rt></ruby>` (N4 `ローマ字`-এর ধাঁচ)।
- **reading:** স্পেসসহ হিরাগানা, বাক্যের নিজস্ব বিরামচিহ্ন (。、？) রাখা হয়েছে; কাতাকানা → হিরাগানা; সংখ্যা/পূর্ণপ্রস্থ ল্যাটিন মূল বাক্য অনুযায়ী রাখা হয়েছে (N2/N1-এর ধাঁচ)। বর্তমান ৫৮টির সবগুলোতেই বিরামচিহ্ন যোগ করে একই ধাঁচে আনা হয়েছে (৭১৪/৭১৪ ফিল্ড পরিবর্তিত)।

## ১৯টি ruby-বিহীন কাঞ্জির পাঠ (ডেটা থেকে)

সবগুলোই `japanese_ruby`-তে ruby না থাকা কাঞ্জির জন্য vocabulary/kanji reading থেকে বসানো হয়েছে; কোনো অনুমান নেই।

| example id | কাঞ্জি | বসানো পাঠ | সূত্র |
|---|---|---|---|
| k_n3_0016_s1 | 私 | わたし | kanji kun |
| k_n3_0026_s2 | 私 | わたし | kanji kun |
| k_n3_0058_s1 | 私達 / 今 / 建 / 込 | わたしたち / いま / たて / こ | kanji split / vocab / vocab form / kanji kun |
| k_n3_0069_s1 | 彼 | かれ | vocab |
| k_n3_0089_s1 | 今 / 誰 / 差 / 向 | いま / だれ / さ / むけ | vocab / vocab / vocab / vocab form |
| k_n3_0107_s2 | 的 | てき | vocab |
| k_n3_0118_s2 | 中 | なか | kanji kun |
| k_n3_0130_s2 | 私 | わたし | kanji kun |
| k_n3_0147_s1 | 彼 | かれ | vocab |
| k_n3_0152_s2 | 私達 | わたしたち | kanji split |
| k_n3_0187_s1 | 彼 | かれ | vocab |
| k_n3_0187_s2 | 私 | わたし | kanji kun |
| k_n3_0251_s1 | 私 | わたしたち | vocab form (私たち) |
| k_n3_0259_s1 | 何 | なに | vocab |
| k_n3_0302_s1 | 私達 / 聞 / 入 | わたしたち / き / いれ | kanji split / kanji kun / vocab form |
| k_n3_0302_s2 | 私 | わたし | kanji kun |
| k_n3_0343_s1 | 彼 | かれ | vocab |
| k_n3_0359_s1 | 私達 | わたしたち | kanji split |

## বাদ পড়া ১টি উদাহরণ (ডেটায় পাঠ নেই)

| id | কাঞ্জি | বাক্য | কারণ |
|---|---|---|---|
| k_n3_0369_s1 | 迎（逢瀬） | 友理子はたまの逢瀬を心行くまで楽しんでしまいました。 | `友理子` নামের পাঠ vocabulary/kanji ডেটায় নেই; অনুমান না করে reading খালি রাখা হয়েছে |

## Build / যাচাই

- **Build:** `node scripts/build-data.js` সফল (Kanji 2377, Vocabulary 8325, Radicals 214)
- **Cache v106:** `index.html` (`?v=106`, 7টি) ও `sw.js` (`kanji-dark-v106`)
- **verify-ruby.js:** 3703 চেক, 0 mismatch, 0 parentheses ruby — PASSED
- **পুনরায় গণনা:** `on_romaji` খালি 2 (reading নেই), `kun_romaji` খালি 35 (reading নেই), কাঞ্জিওয়ালা শব্দে ruby ছাড়া 0, `reading` খালি 1 (উপরের বাদ পড়া উদাহরণ)
- **মানব যাচাই দরকার:** ৬৫৬টি নতুন reading-এর শব্দ-বিভাজন (স্পেসিং) heuristic দিয়ে তৈরি; কানা হুবহু ডেটা থেকে যাচাই করা হয়েছে, তবে স্বাভাবিক শব্দ-বিভাজন auditor যাচাই করবেন। ৬২৬টি `word_ruby` ও ৭৩৭টি romaji ফিল্ডও auditor দেখে নিশ্চিত করবেন।

## নমুনা

| ধরন | নমুনা |
|---|---|
| romaji | 政: `sei, shou` / `matsurigoto, man`; 連: `ren` / `tsuranaru, tsuraneru, tsureru, zure`; 対: `tai, tsui` / `aite, kotaeru, soroi, tsureai, narabu, mukau` |
| word_ruby | 愛する → `<ruby>愛<rt>あい</rt></ruby>する`; 明かり → `<ruby>明<rt>あ</rt></ruby>かり`; ジェット機 → `<ruby>ジェット機<rt>じぇっとき</rt></ruby>` |
| reading (নতুন) | 政府は倒された。→ `せいふ は たおされた。`; 私は美術に非常な関心を抱いています。→ `わたし は びじゅつ に ひじょうな かんしん を いだいています。`; 球は小川の中に転がり込んだ。→ `たま は おがわ の なか に ころがり こんだ。` |
| reading (নিয়মিত ৫৮) | 日本人は米をよく食べます。→ `にほんじん は こめ を よく たべます。`; 皆さん、おはようございます。→ `みなさん、 おはよう ございます。` |

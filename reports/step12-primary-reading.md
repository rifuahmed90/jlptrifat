# ধাপ-১২: Primary Reading (ডেটা-ভিত্তিক গণনা)

**অনুমোদন:** শব্দ-গণনা, টাইতে ডেটা-ক্রম, প্রমাণ না থাকলে খালি; উদাহরণ-বাক্য ফলব্যাক (কমপক্ষে ২টি স্বতন্ত্র প্রমাণ); ডিটেইল শিটে primary আগে/বড়, browse কার্ডে ছোট লাইন; কুইজ/SRS অপরিবর্তিত।

## কী বদলেছে

1. **`scripts/build-data.js`** — নতুন deterministic `derivePrimaryReading(entry, vocab)` যোগ:
   - কাঞ্জির নিজস্ব `on_reading`/`on_romaji`/`on_tts` ও `kun_reading`/`kun_romaji`/`kun_tts` থেকে **শুধু ডেটায় থাকা পাঠের তালিকা** তৈরি (ওকুরিগানা স্টেম কাটা, কাতাকানা→হিরাগানা); `extra_readings` গণনায় নেই।
   - লিংক করা `VOCAB` শব্দের `word` ↔ `reading` DP alignment দিয়ে ওই কাঞ্জির অবস্থানে বসা কানা-খণ্ড হুবহু মেলালে **+১** (প্রতিটি শব্দ/বাক্য সর্বোচ্চ একবার গোনা = স্বতন্ত্র প্রমাণ)।
   - শব্দ-গণনায় কোনো পাঠ **≥২** মিল পেলেই সেটি primary (`source: "vocab"`)। না পেলে শব্দ + `examples[].japanese/reading` একসাথে গুনে **≥২** হলে primary (`source: "vocab+examples"`)। এর কম বা শূন্য হলে `null` — **কোনো পাঠ অনুমান করা হয়নি**।
   - টাই-ভাঙা: ডেটার নিজস্ব ক্রম (`on_reading` আগে, তারপর `kun_reading`, ভেতরে কমা-ক্রম)।
   - কম্পাইলড `KANJI`-তে নতুন ক্ষেত্র `primaryReading: { display, kana, romaji, type, evidence, source } | null`; `CORE_KANJI_FIELDS`-এ যোগ করা হয়েছে তাই প্রথম পেইন্টেই পাওয়া যায়। সোর্স `data/kanji_n*.json` **অপরিবর্তিত**।
2. **`js/views.js`** — `kanjiCardMarkup()`-এ কাঞ্জির নিচে ছোট `.kc-primary-reading` লাইন (প্রমাণ না থাকলে লাইন নেই); `sheetMarkup()` হিরোতে `.shh-primary-reading-row` ("প্রধান পাঠ" ট্যাগ + বড় 22px পাঠ + 🔊 + রোমাজি), তার নিচে আগের `readingLine(k)` এখন `.shh-kana-line secondary` (13px)। **কোনো পাঠ সরানো হয়নি**; collapsed `<details class="advanced-readings">` অক্ষত।
3. **`css/styles.css`** — `.kc-primary-reading`, `.shh-primary-reading-row`, `.shh-primary-tag`, `.shh-primary-reading`, `.shh-primary-speak`, `.shh-primary-romaji`, `.shh-kana-line.secondary` (মোবাইল-ফার্স্ট, `flex-wrap`, `min-width: 0`, কার্ডে `text-overflow` — horizontal overflow নেই)।
4. **`js/app.js` অপরিবর্তিত** — কুইজ/মক/ফ্ল্যাশকার্ডের পাঠ-নির্বাচন, SRS ও distractor যুক্তি আগের মতোই।
5. **`index.html` + `sw.js`** — cache **v116 → v117** (`?v=117` ৮টি, `kanji-dark-v117`, precache ৫টি)।
6. **`scripts/verify-build.js`** — নতুন চেক ২২ (সংখ্যা, ≥২ প্রমাণ, ২০ নমুনা, UI ক্রম, collapsed প্যানেল, কুইজ অপরিবর্তিত)।

## আগে → পরে গণনা

| হিসাব | আগে (v116) | পরে (v117) |
|---|---|---|
| `primaryReading` বসেছে | ০ | **১,৩৬৬** |
| খালি (`null`, প্রমাণ < ২) | — | **১,০১১** |
| ├ শুধু শব্দ-গণনা (`vocab`) | — | ৭০২ |
| └ শব্দ + উদাহরণ ফলব্যাক | — | ৬৬৪ |
| primary-র ধরন | — | on ৯৫৮ · kun ৪০৮ |
| সর্বনিম্ন প্রমাণ | — | ২ |
| মোট কাঞ্জি / শব্দ / ব্যাকরণ / র‍্যাডিকেল / উদাহরণ | ২,৩৭৭ / ৮,০৩০ / ২৭৫ / ২১৪ / ৩,৭০৩ | **অপরিবর্তিত** |
| `js/data-core.js` | ১,৫০১ KB | ১,৫৮৪ KB (+৮৩ KB) |

## নমুনা ২০টা কাঞ্জি

| কাঞ্জি | Primary | Romaji | ধরন | প্রমাণ | উৎস | ডেটার on / kun |
|---|---|---|---|---|---|---|
| 一 | イチ | ichi | on | ৫ | vocab | イチ, イツ / ひと-, ひと.つ |
| 人 | ジン | jin | on | ২ | vocab | ジン, ニン / ひと |
| 日 | ニチ | nichi | on | ২ | vocab | ニチ, ジツ / ひ, -か |
| 水 | スイ | sui | on | ৩ | vocab | スイ / みず |
| 食 | た.べる | taberu | kun | ২ | vocab | ショク / く.う, た.べる |
| 行 | コウ | kou | on | ৩ | vocab | コウ, ギョウ / い.く, ゆ.く, おこな.う |
| 上 | あ.げる | ageru | kun | ২ | vocab | ジョウ / うえ, あ.げる, あ.がる, のぼ.る |
| 年 | ネン | nen | on | ৪ | vocab | ネン / とし (৪–৪ টাই → on আগে) |
| 学 | ガク | gaku | on | ৩ | vocab | ガク / まな.ぶ |
| 電 | デン | den | on | ৪ | vocab | デン / — |
| 火 | カ | ka | on | ৩ | vocab | カ / ひ |
| 木 | モク | moku | on | ২ | vocab+examples | モク, ボク / き |
| 中 | チュウ | chuu | on | ৩ | vocab | チュウ / なか, うち |
| 大 | おお- | oo | kun | ৪ | vocab | ダイ, タイ / おお-, おお.きい |
| 小 | ショウ | shou | on | ২ | vocab | ショウ / ちい.さい, こ-, お- |
| 山 | サン | san | on | ৩ | vocab+examples | サン / やま |
| 川 | かわ | kawa | kun | ৪ | vocab | セン / かわ |
| 手 | て | te | kun | ৬ | vocab | シュ / て |
| 目 | め | me | kun | ৩ | vocab | モク / め |
| 語 | ゴ | go | on | ৪ | vocab | ゴ / かた.る |

**খালি থাকার উদাহরণ:** 所, 歳, 敗, 顔 — এদের কোনো লিংক করা শব্দ/উদাহরণে নিজস্ব পাঠ ২ বারের বেশি মেলেনি; তাই কোনো primary বসানো হয়নি।

## যাচাই

- `node scripts/build-data.js` ✓
- `node scripts/verify-ruby.js` ✓ — ৩,৭০৩ পরীক্ষিত, ০ mismatch
- `node scripts/verify-build.js` ✓ — ২২টি চেক, ১৩+১৩ search parity, ০ mismatch; চেক ২২-এ `invalidDisplay: 0`, `badSamples: []`, `minEvidence: 2`, `quizSelectionUntouched: true`
- **Commit:** `3de3272` (কোড/বিল্ড) + রিপোর্ট commit — **push করা হয়নি**

## মানব যাচাই বাকি

- লাইভ মোবাইলে ডিটেইল শিটের হিরো ও browse কার্ডে নতুন লাইনের দৃশ্যমানতা/horizontal overflow না হওয়া (অডিটর যাচাই করবেন)।
- সীমিত লিংকের কারণে কয়েকটি গণনা-নির্ভার ফল সন্দেহজনক হতে পারে (যেমন `上 → あ.げる`, `大 → おお-`, `山 → サン`) — এগুলো কোনো অনুমান নয়, শুধু বর্তমান শব্দ/উদাহরণ-লিংকের গণনা; ভবিষ্যতে লিংক সমৃদ্ধ হলে স্বয়ংক্রিয়ভাবে বদলে যাবে।

# ধাপ-১৭(খ): N2/N1 romaji ও Life/N3 উদাহরণের `reading` পূরণ

- **Script:** `scripts/apply-step17b-romaji-reading.js` (এক কমান্ডে apply, exact 2-space JSON ও ট্রেইলিং নিউলাইন অক্ষত)
- **Cache:** `v121` → **`v122`** (`index.html` ও `sw.js`)
- **পরিবর্তিত ফাইল:** `scripts/apply-step17b-romaji-reading.js`, `data/kanji_n2.json`, `data/kanji_n1.json`, `data/kanji_n3.json`, `data/life-words.json`, `js/data-core.js`, `js/data-kanji-extra.js`, `js/data-vocab.js`, `js/data-grammar.js`, `index.html`, `sw.js`, `scripts/verify-build.js`
- **লাইভ টেস্ট:** করা হয়নি (AGENTS.md অনুযায়ী); Node VM ও যাচাই স্ক্রিপ্টে পরীক্ষা করা হয়েছে।

## ১. N2 ও N1 কাঞ্জির `on_romaji` ও `kun_romaji`

ধাপ-২ (`scripts/step2-n3-completeness.js`)-এ N4/N5/N3-এ যাচাইকৃত একই `romajiField`/`romajiToken` রূপান্তরকারী ব্যবহার করা হয়েছে। যেসব কাঞ্জিতে `on_reading` বা `kun_reading` নেই, সেগুলোর romaji খালি রাখা হয়েছে (কোনো অনুমান নয়)। সব রূপান্তরিত টোকেন `^[a-z]+$` যাচাইকৃত (অ-ল্যাটিন টোকেন **০টি**)।

| ফাইল | `on_romaji` আগে খালি | পরে ভরা | বাকি খালি (`on_reading` নেই) | `kun_romaji` আগে খালি | পরে ভরা | বাকি খালি (`kun_reading` নেই) |
|---|---:|---:|---:|---:|---:|---:|
| `data/kanji_n2.json` | ৩৯৭ | **৩৯৭** | ১ | ৩৩২ | **৩৩২** | ৬৬ |
| `data/kanji_n1.json` | ১,৩৩৭ | **১,৩৩৭** | ৮ | ১,০৭৩ | **১,০৭৩** | ২৭২ |
| **মোট** | **১,৭৩৪** | **১,৭৩৪** | **৯** | **১,৪০৫** | **১,৪০৫** | **৩৩৮** |

- সম্পূর্ণ ডেটায় (`N5`–`N1` ২,৩৭৭ কাঞ্জি) পাঠ থাকা সত্ত্বেও `onRomaji` খালি: **০**, `kunRomaji` খালি: **০**।

## ২. Life-এর ১১০ বাক্য ও `k_n3_0369_s1`-এর `reading`

- **Life ১১০ বাক্য (`data/life-words.json`):** প্রতিটি বাক্যের `japanese_ruby` থেকে `<ruby>base<rt>reading</rt></ruby>`-এর `<rt>` অংশ নিয়ে কাতাকানা→হিরাগানা (`toHira`) করে `reading` পূরণ করা হয়েছে (কোনো অনুমান নয়)। সব কয়টি `reading`-এ বাকি কাঞ্জি/কাতাকানা **০টি**।
  - আগে খালি: **১১০** → পরে ভরা: **১১০** → পরে খালি: **০**
  - নমুনা: `この値段は ちょっと 高いです。` → `このねだんは ちょっと たかいです。`
- **`k_n3_0369_s1` (`data/kanji_n3.json`):**
  - মূল বাক্য: `友理子はたまの逢瀬を心行くまで楽しんでしまいました。`
  - **নোট (অনুমান ছাড়া):** নাম `友理子`-এর পাঠ ডেটায় (`VOCAB` বা `japanese_ruby`) নেই, তাই ওই অংশ বাদ দিয়ে `japanese_ruby` থেকে বাকি অংশের হিরাগানা পাঠ বসানো হয়েছে:
    `はたまのおうせをこころいくまでたのしんでしまいました。`
  - সম্পূর্ণ সোর্স ও Life উদাহরণ বাক্যে (৩,৭০৩ + ১১০ = ৩,৮১৩টি) `reading` খালি: ১১১ → **০**।

## ৩. Build ও যাচাই

- `node scripts/build-data.js`: ✓ `data-core.js` 1625 KB, `data-kanji-extra.js` 6205 KB, `data-vocab.js` 3461 KB, `data-grammar.js` 485 KB (মোট 11776 KB)
- `node scripts/verify-ruby.js`: ✓ `checked=3703, mismatches=0, parentheses_ruby=0` — PASSED
- `node scripts/verify-build.js`: ✓ সব ২৫টি চেক 100% PASSED
- মানব যাচাইয়ের বিষয়: `k_n3_0369_s1`-এ `友理子` বাদ দেওয়া অংশটি auditor যাচাই করে অনুমোদন দিলে প্রয়োজনে যুক্ত করা যাবে।

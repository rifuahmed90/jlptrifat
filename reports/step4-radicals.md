# ধাপ-৪: radicals.json সম্পূর্ণ করা (২১৪টি radical)

- **Commit:** db4361d (push করা হয়নি)
- **Script:** `scripts/apply-step4-radicals.js` — এক কমান্ডে apply (`node scripts/apply-step4-radicals.js`)
- **পরিবর্তিত ফাইল:** `data/radicals.json` (ডেটা), `scripts/build-data.js` (নতুন ফিল্ড pass-through), `js/views.js` (English অর্থ ও position display + পেজের দাবি), `js/data.js` (build), `index.html` + `sw.js` (cache v108)
- **উৎস:** পুরোনো commit `b62b9c7:data/radicals.json` (char/variant/strokes/reading/romaji/meaningBn) + kanji ডেটার `radical_name_bn`/`components` মিলিয়ে `meaning_bn`; `meaning_en` Kangxi radical-এর প্রচলিত ইংরেজি নাম; `position` `BUSHU_POSITIONS` থেকে।

## আগে → পরে (২১৪টি এন্ট্রি)

| ফিল্ড | আগে খালি/অনুপস্থিত | পরে |
|---|---|---|
| `char` | 214 | 214 ভরা, 0 খালি |
| `variant` | 214 | 27 ভরা; 187 খালি (সোর্সে variant নেই — স্বাভাবিক) |
| `strokes` | 214 (সব 0) | 214 ভরা, 0 খালি |
| `reading` | 214 | 214 ভরা, 0 খালি |
| `romaji` | 214 | 214 ভরা, 0 খালি |
| `meaning_bn` | 214 | 214 ভরা, 0 খালি |
| `meaning_en` (নতুন) | ফিল্ডই ছিল না | 214 ভরা, 0 খালি |
| `position` (নতুন) | ফিল্ডই ছিল না | 214 ভরা, 0 খালি |

**খালি ফিল্ড পুনঃগণনা:** required সব ফিল্ড (`char`, `strokes`, `reading`, `romaji`, `meaning_bn`, `meaning_en`, `position`) **০ খালি**; শুধু `variant` ১৮৭টি খালি কারণ ওই radical-গুলোর কোনো variant নেই (পুরোনো সোর্সেও ১৮৩টি খালি ছিল)।

## বাংলা অর্থ মেলানো (`meaning_bn`)

- পুরোনো সরল অর্থ যেখানে kanji ডেটার `radical_name_bn`/`components`-এর অর্থের সাথে মিলে/সম্পর্কিত, সেখানে রাখা হয়েছে।
- kanji ডেটার সাথে না মেলা **২৭টি** অর্থ kanji ডেটার পরিভাষায় বদলানো হয়েছে (যেমন: 勹 মোড়ানো→জড়িয়ে রাখা, 尢 বাঁকা পা→পঙ্গু পা, 斗 পরিমাপ→দানা মাপার পাত্র, 缶 কলস→মাটির পাত্র, 貝 শঙ্খ,কড়ি→কড়ি / টাকা, 頁 পাতা→মাথা / পাতা, 食 খাওয়া→খাওয়া / খাবার, 麻 শণ→আঁশ গাছ; একাধিক প্রচলিত অর্থ থাকায় 29 又→আবার / হাত, 74 月→চাঁদ / মাংস, 181 頁→মাথা / পাতা)।
- পুনঃযাচাই: kanji ডেটার নাম/component অর্থের সাথে **অসম্পর্কিত অর্থ ০টি**।
- ১৫টি radical number kanji ডেটায় নেই (`90,97,114,179,191,193,197,204,205,206,208,210,212,213,214`) — এগুলোর অর্থ পুরোনো `b62b9c7` সোর্স থেকেই রাখা হয়েছে (অনুমান নয়)।

## জাপানি আকার (সরলীকৃত চীনা বাদ)

পুরোনো সোর্সের ৪টি ভুল/অ-জাপানি variant বাদ দেওয়া হয়েছে:
- 120 糸 → variant `纟` (সরলীকৃত) বাদ
- 149 言 → variant `訁` বাদ (কাঞ্জি components-এ `言` ব্যবহৃত)
- 157 足 → variant `⻊` (সরলীকৃত রূপ) বাদ
- 167 金 → variant `钅` (সরলীকৃত) বাদ
- 211-এ char/variant উল্টো ছিল (char `歯`, variant `齒`, strokes 15 = `齒`-এর) → ঠিক করা হয়েছে: char `齒`, variant `歯` (kanji `radical_info.radical_character` = `齒`-এর সাথে মেলে)।
- বাকি ২৭টি variant (亻 刂 忄 扌 攵 氵 灬 爫 犭 礻 衤 辶 艹 阝 月 飠 耂 靑 黃 黑 斉 竜 亀 ইত্যাদি) জাপানি/ঐতিহ্যবাহী রূপ হিসেবে রাখা হয়েছে।

## Position (BUSHU_POSITIONS থেকে)

- `position` মান: `hen`, `tsukuri`, `kanmuri`, `ashi`, `kamae`, `tare`, `nyou`, অথবা `single`।
- **ডুপ্লিকেট ঠিক করা:**
  - **86 火** — `hen` ও `ashi` দুটোতেই ছিল। যাচাই: radical 86-এর কাঞ্জিতে `火` মূলত বামপাশে (煙, 爆, 燃, 焼, 灯, 燥, 煎, 炉, 炊, 煩 ইত্যাদি) আর `灬` নিচে (然, 熱, 焦, 熊 ইত্যাদি); তাই main radical-এর জন্য **`hen`** রাখা হয়েছে, `灬` variant হিসেবে আছে। `BUSHU_POSITIONS.ashi` থেকে 86 বাদ।
  - **173 雨** — `tsukuri` ও `kanmuri` দুটোতেই ছিল। যাচাই: radical 173-এর সব ১৪টি কাঞ্জিতে (電, 雪, 震, 零, 雲, 露, 需, 雰, 霊, 雷, 霞, 霧, 霜, 雨) `雨` ওপরে/মাথায়; তাই **`kanmuri`** রাখা হয়েছে। `BUSHU_POSITIONS.tsukuri` থেকে 173 বাদ।
- বিন্যাস: single 115, hen 57, tsukuri 11, kanmuri 10, kamae 7, ashi 6, tare 5, nyou 3 (মোট 214)।

## কোড/পেজ পরিবর্তন

- `scripts/build-data.js`: `meaning_en` ও `position` radicals.json থেকে `RADICALS`-এ pass-through।
- `js/views.js`:
  - `getRadicalPosition()` এখন `r.position`-কে প্রাধান্য দেয় (`single` হলে null → "একক" badge), পুরোনো ডেটার জন্য BUSHU_POSITIONS fallback থাকে।
  - radical কার্ড, pedagogy box, কাঞ্জি ডিটেইল radical panel-এ `meaning_en` দেখানো হয়; `radicalSearchBlob()`-এ `meaning_en` ও `position` যোগ।
  - পেজের দাবি: `"214 radicals with Bengali meanings"` → `"214 radicals with Bengali & English meanings"`; পেজের বর্ণনা `"বাংলা ও ইংরেজি অর্থ, কাঞ্জিতে ব্যবহৃত রূপ (Variants), দাগসংখ্যা ও ঐতিহ্যবাহী ৭টি অবস্থানের সারণী"` — এখন ডেটার সাথে মেলে (২১৪ অর্থ বাংলা+ইংরেজি, ২৭ variant, সবগুলোর দাগসংখ্যা ও position)।
- `js/data.js`: build output-এ ২১৪টি radical-এ `meaning_en` ও `position` আছে (যাচাই: 214/214)।

## Build / যাচাই

- **Build:** `node scripts/build-data.js` সফল (Kanji 2377, Vocabulary 8325, Radicals 214)
- **Cache v108:** `index.html` (`?v=108`, 7টি) ও `sw.js` (`kanji-dark-v108`)
- **verify-ruby.js:** 3703 চেক, 0 mismatch — PASSED
- **মানব যাচাই দরকার:** ২১৪টি radical-এর বাংলা/ইংরেজি অর্থ ও ২৭টি অর্থ-পরিবর্তন auditor দেখে নিশ্চিত করুন; বিশেষ করে 86 火→hen ও 173 雨→kanmuri সিদ্ধান্ত এবং 211 齒/歯 swap।

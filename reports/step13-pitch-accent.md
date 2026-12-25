# ধাপ-১৩: Pitch Accent (UniDic 2.1.2 · BSD 3-Clause)

**অনুমোদিত পদ্ধতি:** UniDic `aType` → `word + reading` হুবহু মিললেই pitch; মিল না হলে খালি (অনুমান/প্রেডিকশন নয়)। একাধিক accent সব রাখা, প্রথমটা প্রধান। About-এ BSD নোটিশ + UniDic Consortium attribution। UI: শব্দের ওপর উঁচু-নিচু দাগ + ছোট নম্বর ব্যাজ, সেটিংসে টগল ডিফল্ট চালু।

## উৎস ও লাইসেন্স
- **UniDic 2.1.2 (`unidic-lite` বণ্টন)** — Copyright (c) 2011-2017, The UniDic Consortium; **BSD 3-Clause** (UniDic-এর GPL/LGPL/BSD ট্রাই-লাইসেন্সের BSD অপশন)।
- পূর্ণ BSD নোটিশ ও attribution: `reference/UNIDIC-LICENSE.txt`; About ডায়ালগে সংক্ষিপ্ত নোটিশ ও ফাইল-পথ উল্লেখ।
- **নিষ্কাশন:** `fugashi` + `unidic-lite` দিয়ে MeCab অভিধান-লুকআপ — শুধু তখনই গ্রহণ যখন parse **একটিমাত্র নোড** এবং `orth == word` ও `kana`/`pron`/`lForm` (স্বাভাবিককৃত) `== reading`। তখন ঐ নোডের `aType` হুবহু নেওয়া হয়েছে। কোনো প্রেডিকশন বা অনুমান নেই।

## কী বদলেছে
1. **`reference/unidic-pitch.json`** — ৭,১৫৮টি `VOCAB id → accents[]` ম্যাপ (UniDic `aType` ক্রম অক্ষত: প্রথম নম্বর প্রধান)। **`scripts/apply-step13-unidic-pitch.js`** এক কমান্ডে যাচাইসহ এই ফাইল তৈরি করেছে।
2. **`scripts/build-data.js`** — উক্ত ম্যাপ পড়ে মিল থাকা প্রতিটি `VOCAB` আইটেমে `pitchAccent: { accents, source: "unidic" }` যোগ; সোর্স `data/kanji_n*.json` অপরিবর্তিত।
3. **`js/views.js`** — `pitchAccentMarkup(w)` + `pitchMoras(reading)` (ছোট কানা `ゃゅょ` আগের মোরার সাথে, `ー` দীর্ঘতা) → Words তালিকা (`wordListMarkup`) ও কাঞ্জি-শিটের vocab সারিতে শব্দের ওপরে মোরা-সারিবদ্ধ উঁচু-নিচু দাগ (`0`=সমতল, `1`=প্রথম মোরা উঁচু, `n`=n-এর পর ডাউনস্টেপ `┐`) + ছোট নম্বর ব্যাজ; একাধিক accent থাকলে `/2,0` আকারে বিকল্প দেখায়। `DISPLAY_PREFS`-এ `pitchAccent` টগল।
4. **`js/app.js`** — `PREF_KEYS`, `PREF_LABELS`, ডিফল্ট state ও লোডে `pitchAccent: true` (পুরনো saved prefs নিরাপদ, নতুন কী ডিফল্ট চালু)। কুইজ/SRS অপরিবর্তিত।
5. **`css/styles.css`** — `.pitch-over`, `.pitch-bars`, `.pitch-mora(.high/.low/.drop)`, `.pitch-badge`, `.pitch-alt`, `.about-credits` (মোবাইল-ফার্স্ট, `flex-wrap`, overflow নেই)।
6. **`index.html` About** + **`reference/UNIDIC-LICENSE.txt`** — BSD 3-Clause নোটিশ ও UniDic Consortium attribution।
7. **`index.html` + `sw.js`** — cache **v117 → v118** (`?v=118` ৮টি, `kanji-dark-v118`, precache ৫টি)।
8. **`scripts/verify-build.js`** — নতুন চেক ২৩ (সংখ্যা, বৈধতা, নমুনা, UI, টগল, লাইসেন্স নোটিশ)।

## আগে → পরে গণনা

| হিসাব | আগে (v117) | পরে (v118) |
|---|---|---|
| `VOCAB`-এ `pitchAccent` বসেছে | ০ | **৭,১৫৮ (৮৯.১%)** |
| খালি (UniDic-এ হুবহু মিল নেই) | — | **৮৭২ (১০.৯%)** |
| একাধিক accent (`accents.length > 1`) | — | ৯৬৫ |
| প্রধান accent বণ্টন | — | `0`: ৩,৭৩৮ · `1`: ১,৭২৪ · `2`: ৭৯৬ · `3`: ৬৭৯ · `4`: ১৬৪ · `5`: ৫৬ · `6`: ১ |
| মোট কাঞ্জি / শব্দ / ব্যাকরণ / র‍্যাডিকেল / উদাহরণ | ২,৩৭৭ / ৮,০৩০ / ২৭৫ / ২১৪ / ৩,৭০৩ | **অপরিবর্তিত** |
| `js/data-vocab.js` | ২,৯৮৯ KB | ৩,৩২৭ KB (+৩৩৮ KB) |

## নমুনা ২০টা শব্দ

| শব্দ | পাঠ | UniDic `aType` | প্রধান দাগ |
|---|---|---|---|
| 東京 | とうきょう | 0 | সমতল (সব উঁচু) |
| 食べる | たべる | 2 | たべ│る |
| 昨日 | きのう | 2,0 | きの│う (বিকল্প 0) |
| 一 | いち | 2 | いち│ |
| 水 | みず | 0 | সমতল |
| 上京 | じょうきょう | 0 | সমতল |
| 勉強 | べんきょう | 0 | সমতল |
| 大学 | だいがく | 0 | সমতল |
| 先生 | せんせい | 3 | せんせ│い |
| 明日 | あす | 2,0 | あす│ (বিকল্প 0) |
| 日本 | にっぽん | 3 | にっぽ│ん |
| 男子 | だんし | 1 | だ│んし |
| 学生 | がくせい | 0 | সমতল |
| 電車 | でんしゃ | 0,1 | সমতল (বিকল্প 1) |
| 大きい | おおきい | 3 | おおき│い |
| 新しい | あたらしい | 4 | あたらし│い |
| 雨 | あめ | 1 | あ│め |
| 山 | やま | 2 | やま│ |
| 人 | じん | **খালি** | UniDic-এ এই শব্দ+পাঠ এন্ট্রি নেই |
| 日本語 | にほんご | **খালি** | UniDic-এ 日本 + 語 দুই নোডে ভাঙে → অনুমান করা হয়নি |

*(একই `日本` শব্দের `にほん` পাঠও খালি, কিন্তু `にっぽん` পাঠে `3` — এটি হুবহু মিলের প্রমাণ।)*

## যাচাই
- `node scripts/apply-step13-unidic-pitch.js <extracted-json>` ✓ (৭,১৫৮ এন্ট্রি, সব id বৈধ)
- `node scripts/build-data.js` ✓
- `node scripts/verify-ruby.js` ✓ — ৩,৭০৩ পরীক্ষিত, ০ mismatch
- `node scripts/verify-build.js` ✓ — **২৩টি চেক**, ১৩+১৩ search parity, ০ mismatch; চেক ২৩-এ `invalidEntries: 0`, `bsdNotice: true`, `aboutAttribution: true`, `prefDefault: true`
- **Commit:** `eb7646d` (কোড/ডেটা/লাইসেন্স) + রিপোর্ট commit — **push করা হয়নি**

## মানব যাচাই বাকি
- লাইভ মোবাইলে Words তালিকা ও কাঞ্জি-শিটে মোরা-দাগ/ব্যাজের অবস্থান ও কোনো horizontal overflow না হওয়া; About ডায়ালগে BSD নোটিশের পাঠযোগ্যতা (অডিটর যাচাই করবেন)।
- যে ৮৭২টি শব্দে মিল নেই সেগুলোতে কোনো pitch দেখাবে না — ইচ্ছাকৃত, কোনো বাগ নয়।

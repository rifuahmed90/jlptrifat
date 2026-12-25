# ধাপ-১৫: Life track-এ নতুন শব্দ ও বাক্য (JMdict · CC BY-SA 4.0)

**অনুমোদিত পদ্ধতি:** নমুনা (৭ ক্ষেত্র × ২ = ১৪টি শব্দ) auditor যাচাই করে অনুমোদন দেওয়ার পর পুরো ব্যাচ। `振込`-এর বাক্য অনুমোদিত সংশোধনসহ যোগ করা হয়েছে: 「<ruby>銀行<rt>ぎんこう</rt></ruby>から お<ruby>金<rt>かね</rt></ruby>を <ruby>振<rt>ふ</rt></ruby>り<ruby>込<rt>こ</rt></ruby>みました。」

## উৎস ও লাইসেন্স
- **JMdict_e.gz (EDRDG)** — `http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz`; **CC BY-SA 4.0**; Copyright James William Breen and The Electronic Dictionary Research and Development Group।
- ১১০টি শব্দের হুবহু JMdict এন্ট্রি (শব্দ, পাঠ, ইংরেজি অর্থ) `reference/jmdict-step15.json`-এ সংরক্ষিত; পূর্ণ নোটিশ `reference/JMDICT-LICENSE.txt`; About ডায়ালগে attribution, লাইসেন্স ও EDRDG প্রজেক্ট লিংক যোগ।
- কোনো শব্দ JMdict-এ না থাকলে বাদ দেওয়া হয়েছে — ধাপ-১৪-এ বাদ পড়া ৪৪টি seed-এর **৪৩টি** JMdict-এ মিলেছে, শুধু `万円` আলাদা এন্ট্রি নেই (শুধু `一万円` আছে) → বাদ। আরও ১১টি প্রার্থী JMdict-এ না থাকায় বাদ: `予約票 入院届 退院許可 振込先 ATM 通帳記入 小包受け取り 封筒に入れる 運賃表 家賃補助 受付番号`।
- ৬টি বহু-অর্থ এন্ট্রিতে দৈনন্দিন প্রসঙ্গ অনুযায়ী JMdict-এর নির্দিষ্ট sense নেওয়া হয়েছে (`引出し` → withdrawal, `リビング` → living room, `発熱` → fever, `送り状` → consignment note, `控え` → duplicate/copy, `有給` → paid leave) — কোনো অর্থ কল্পনা করা হয়নি।

## কী বদলেছে
1. **`scripts/apply-step15-life-words.js`** (এক কমান্ডে একটিমাত্র Node স্ক্রিপ্ট): JMdict রেফারেন্স, UniDic pitch রেফারেন্স ও ১১০টি লেখা বাংলা অর্থ/বাক্য যাচাই করে **`data/life-words.json`** তৈরি করেছে। প্রতিটি বাক্যে বাস্তব দৈনন্দিন পরিস্থিতি, সহজ জাপানি, প্রতিটি কাঞ্জিতে ফুরিগানা ruby ও বাংলা অনুবাদ আছে; সব ruby যাচাইকৃত (`strip == japanese`, কোনো un-ruby কাঞ্জি নেই, parentheses ruby নেই)।
2. **`scripts/build-data.js`**: ১১০টি শব্দ `VOCAB`-এ `lifeDomains` ট্যাগ, **`jlpt: null`**, `source: "JMdict (EDRDG, CC BY-SA 4.0)"` ও UniDic মিলে `pitchAccent` সহ যোগ; ১১০টি বাক্য `globalThis.LIFE_SENTENCES` হিসেবে `js/data-vocab.js`-এ বের করে; `TAXONOMY.lifeDomains` ও `lifeTrackMeta` কম্পাইল করা আসল সংখ্যা থেকে গণনা; সোর্স `data/kanji_n*.json` অপরিবর্তিত।
3. **`js/views.js`**: `lifeDomainExamples()` এখন কাঞ্জির উদাহরণ + নতুন `LIFE_SENTENCES` একসাথে দেখায়; কাঞ্জি-নেই এমন কাতাকানা শব্দের বাক্যে খালি কাঞ্জি বাটন দেখানো হয় না।
4. **`index.html` + `reference/JMDICT-LICENSE.txt`**: About-এ JMdict/EDRDG CC BY-SA 4.0 attribution, লাইসেন্স ও প্রজেক্ট লিংক; About-এর স্থির সংখ্যা `৮,১৪০ শব্দ · ৩,৮১৩ উদাহরণ বাক্য` হালনাগাদ।
5. **`index.html` + `sw.js`**: cache **v119 → v120** (`?v=120` ৮টি, `kanji-dark-v120`, precache ৫টি)।
6. **`scripts/verify-build.js`**: নতুন চেক ২৫ (১১০ শব্দ, `jlpt: null`, ট্যাগ, ১১০ বাক্যের ruby, ৬০ pitch, `振込` সংশোধন, About attribution, ক্ষেত্রভিত্তিক সংখ্যা, v120); পূর্ববর্তী চেকের সংখ্যা নতুন মোট অনুযায়ী হালনাগাদ।

## আগে → পরে গণনা

| হিসাব | আগে (v119) | পরে (v120) |
|---|---|---|
| `VOCAB` মোট শব্দ | ৮,০৩০ | **৮,১৪০** (+১১০) |
| অনন্য শব্দ (homographসহ) | ৭,৯০৬ | **৮,০১৬** |
| মোট উদাহরণ বাক্য | ৩,৭০৩ | **৩,৮১৩** (+১১০) |
| Life ট্যাগ করা শব্দ (অনন্য) | ৫০৪ | **৬১৪** |
| Life ট্যাগ করা বাক্য (অনন্য) | ৫২৮ | **৬৩৮** |
| Life ক্ষেত্র-ভিত্তিক শব্দ / বাক্য মোট | ৫২৩ / ৫৪৬ | **৬৩৩ / ৬৫৬** |
| Pitch আছে / খালি | ৭,১৫৮ / ৮৭২ | **৭,২১৮ / ৯২২** (+৬০ / +৫০) |
| মোট কাঞ্জি / ব্যাকরণ / র‍্যাডিকেল | ২,৩৭৭ / ২৭৫ / ২১৪ | **অপরিবর্তিত** |
| `js/data-vocab.js` | ৩,৩৩৯ KB | ৩,৪৬২ KB |

### ক্ষেত্রভিত্তিক সংখ্যা (আগে → পরে)

| ক্ষেত্র | নতুন শব্দ | মোট শব্দ | নতুন বাক্য | মোট বাক্য |
|---|---:|---:|---:|---:|
| দোকান / কেনাকাটা (`shop`) | ১৮ | ১৩০ → **১৪৮** | ১৮ | ৮১ → **৯৯** |
| হাসপাতাল / ক্লিনিক (`hospital`) | ১৬ | ৪২ → **৫৮** | ১৬ | ৬৩ → **৭৯** |
| ব্যাংক / পোস্ট অফিস (`bank_post`) | ১৩ | ২৩ → **৩৬** | ১৩ | ২৭ → **৪০** |
| কাজ / ইন্টারভিউ (`work`) | ১৮ | ১১৬ → **১৩৪** | ১৮ | ১১২ → **১৩০** |
| যাতায়াত (`transport`) | ১২ | ১০৪ → **১১৬** | ১২ | ১০৬ → **১১৮** |
| বাসা / ডর্ম (`housing`) | ১৭ | ৬৬ → **৮৩** | ১৭ | ১১৫ → **১৩২** |
| সরকারি কাগজ (`government`) | ১৬ | ৪২ → **৫৮** | ১৬ | ৪২ → **৫৮** |

- রোমাজি অ্যাপের বিদ্যমান শৈলীতে (double-vowel, যেমন `kōza` → `kouza`, `reshīto` → `reshiito`)।
- ১১০টি নতুন শব্দের সবগুলোর `jlpt: null` (অনুমান করা হয়নি); UniDic-এ `word + reading` হুবহু মিলে ৬০টিতে pitch বসেছে, বাকি ৫০টি খালি।

## যাচাই
- `node scripts/apply-step15-life-words.js` ✓ (১১০ শব্দ, ১১০ বাক্য, ০ ruby ত্রুটি)
- `node scripts/build-data.js` ✓
- `node scripts/verify-ruby.js` ✓ — ৩,৭০৩ পরীক্ষিত, ০ mismatch
- `node scripts/verify-build.js` ✓ — **২৫টি চেক**, ১৩+১৩ search parity, ০ mismatch; চেক ২৫-এ `badJlpt: 0`, `badDomainTag: 0`, `badMeaning: 0`, `badRuby: 0`, `badPitch: 0`, `furikomiSentenceFixed: true`, `aboutAttribution: true`, `jmdictLicenseOk: true`
- **Commit:** `989363e` (কোড/ডেটা) + রিপোর্ট commit — **push করা হয়নি**

## মানব যাচাই বাকি
- লাইভ মোবাইলে Life track-এ নতুন শব্দ/বাক্যের ruby ও বাংলা অনুবাদ, About ডায়ালগে JMdict attribution-এর পাঠযোগ্যতা, কোনো horizontal overflow না হওয়া (অডিটর যাচাই করবেন)।
- যে ৫০টি নতুন শব্দে UniDic মিল নেই সেগুলোতে pitch না দেখানো ইচ্ছাকৃত; `jlpt` খালি থাকাও ইচ্ছাকৃত।

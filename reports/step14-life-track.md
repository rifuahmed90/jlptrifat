# ধাপ-১৪ (ক): Life track — দৈনন্দিন জীবন ও কাজের জাপানি

**অনুমোদিত পদ্ধতি:** বিদ্যমান ডেটা ট্যাগ করে Life track। নতুন শব্দ বা অর্থ কল্পনা করা হয়নি; শুধু আগে থেকেই থাকা `situations`/`topics` ট্যাগ এবং `VOCAB`-এ হুবহু বিদ্যমান শব্দের মিল ব্যবহার করা হয়েছে। JMdict থেকে নতুন শব্দ যোগ ধাপ-১৫-এর জন্য বাকি।

## কী বদলেছে
1. **`scripts/apply-step14-life-tags.js`** (এক কমান্ডে চালানো একটিমাত্র Node স্ক্রিপ্ট) → **`reference/life-domains.json`**: কম্পাইল করা `VOCAB` ও কাঞ্জির উদাহরণ-বাক্য পড়ে ৭টি ক্ষেত্রের `wordIds`, `exampleIds`, `kanji`, `wordDomainMap`, `exampleDomainMap` তৈরি করেছে। কোনো অস্তিত্বহীন id বের হয়নি — প্রতিটি id যাচাই করা হয়েছে।
2. **`scripts/build-data.js`**: `reference/life-domains.json` পড়ে কম্পাইল করা আউটপুটে `lifeDomains` ট্যাগ যোগ করেছে — শব্দে (`js/data-vocab.js`), উদাহরণ-বাক্যে (`js/data-kanji-extra.js`), এবং ক্ষেত্রের তালিকা/সংখ্যা `TAXONOMY.lifeDomains` + `TAXONOMY.lifeTrackMeta`-এ (`js/data-core.js`)। সোর্স `data/kanji_n*.json` অপরিবর্তিত।
3. **`js/views.js`**: হোমে `.life-card` (৭ ক্ষেত্র, মোট শব্দ/বাক্য, due কাঞ্জি সংখ্যা ও `Life track` বাটন); নতুন `renderLife()` ভিউ — ৭টি ক্ষেত্রের chip, কাঞ্জি-ভিত্তিক FSRS রিভিশন বক্স, শব্দ তালিকা (`wordListMarkup`, পিচ অ্যাকসেন্ট ও অডিওসহ) ও বাক্য তালিকা (`sentenceMarkup` + কাঞ্জি বাটন), «আরও দেখান» পেজিনেশন, chunk লোড হচ্ছে/আবার চেষ্টা ব্যানার।
4. **`js/app.js`**: `life` ভিউ রাউটিং ও নিচের নেভিগেশনে হোম হাইলাইট; `open-life`, `open-home`, `life-domain`, `life-words-more`, `life-examples-more`, `start-life-srs-review` অ্যাকশন; `setView("life")` হলে `vocab` + `kanji` chunk on-demand লোড। **`startLifeSrsReview()`** কেবল `srsDueKanji()`-এর মধ্য থেকে নির্বাচিত ক্ষেত্রের কাঞ্জি ফিল্টার করে আগের `startQuiz(..., { gradeSrs: true })` পথেই পাঠায় — FSRS-এর ২১টি ওজন, সূত্র বা `state.srs` কাঠামো কিছুই বদলায়নি; পুরনো প্রগতি অক্ষত।
5. **`css/styles.css`**: `.life-card`, `.life-srs-box`, `.life-section`, `.life-sentence-wrap`, `.life-sentence-kanji`, `button.srs-chip` — মোবাইল-ফার্স্ট, `flex-wrap`, horizontal overflow নেই।
6. **`index.html` + `sw.js`**: cache **v118 → v119** (`?v=119` ৮টি, `kanji-dark-v119`, precache ৫টি)।
7. **`scripts/verify-build.js`**: নতুন চেক ২৪ (৭ ক্ষেত্র, সংখ্যা মিল, id বৈধতা, হোম কার্ড, life ভিউ, FSRS অক্ষত, cache v119, CSS)।

## আগে → পরে গণনা

| হিসাব | আগে (v118) | পরে (v119) |
|---|---|---|
| Life ক্ষেত্র | ০ | **৭** |
| ট্যাগ করা শব্দ (অনন্য) | ০ | **৫০৪** (ক্ষেত্র-ভিত্তিক মোট ৫২৩; কিছু শব্দ একাধিক ক্ষেত্রে) |
| ট্যাগ করা বাক্য (অনন্য) | ০ | **৫২৮** (ক্ষেত্র-ভিত্তিক মোট ৫৪৬; কিছু বাক্য একাধিক ক্ষেত্রে) |
| মোট কাঞ্জি / শব্দ / ব্যাকরণ / র‍্যাডিকেল / উদাহরণ | ২,৩৭৭ / ৮,০৩০ / ২৭৫ / ২১৪ / ৩,৭০৩ | **অপরিবর্তিত** |
| `js/data-core.js` | ১,৫৬৮ KB | ১,৫৯৫ KB |
| `js/data-vocab.js` | ৩,৩২৭ KB | ৩,৩৩৯ KB |
| `js/data-kanji-extra.js` | ৬,২০২ KB | ৬,২০৫ KB |

### প্রতিটি ক্ষেত্রে শব্দ ও বাক্যের সংখ্যা

| ক্ষেত্র | শব্দ | বাক্য | শব্দে থাকা কাঞ্জি | হুবহু মিলেছে এমন seed শব্দ |
|---|---:|---:|---:|---:|
| দোকান / কেনাকাটা (`shop`) | **১৩০** | **৮১** | ১২৫ | ২৮ |
| হাসপাতাল / ক্লিনিক (`hospital`) | **৪২** | **৬৩** | ৬১ | ২৩ |
| ব্যাংক / পোস্ট অফিস (`bank_post`) | **২৩** | **২৭** | ৩৬ | ১৮ |
| কাজ / ইন্টারভিউ (`work`) | **১১৬** | **১১২** | ১৪৫ | ২৫ |
| যাতায়াত (`transport`) | **১০৪** | **১০৬** | ১১১ | ২৭ |
| বাসা / ডর্ম (`housing`) | **৬৬** | **১১৫** | ৭৯ | ২৭ |
| সরকারি কাগজ (`government`) | **৪২** | **৪২** | ৭২ | ২১ |

- মিলের নিয়ম: `(বিদ্যমান situation ট্যাগ ∩ ক্ষেত্রের ট্যাগ)` অথবা `(বিদ্যমান topic ট্যাগ ∩ ক্ষেত্রের ট্যাগ)` অথবা `VOCAB`-এ হুবহু বিদ্যমান seed শব্দ। বাক্য মিলেছে ওই ক্ষেত্রের হুবহু seed শব্দ বাক্যে থাকলে।
- ৪৪টি seed শব্দ ডেটায় বিদ্যমান ছিল না (যেমন `口座`, `振込`, `履歴書`, `住民票`, `レシート`) — এগুলো **বাদ দেওয়া হয়েছে**, কোনো শব্দ বা অর্থ তৈরি করা হয়নি; ধাপ-১৫-এ JMdict থেকে যোগ করার প্রস্তাব আছে।
- SRS ফিল্টার: ক্ষেত্রের শব্দে যে কাঞ্জিগুলো আছে সেগুলোর মধ্যে ব্যবহারকারীর **শিখা ও due** কাঞ্জি গুনে দেখানো হয়; «এই ক্ষেত্রের কাঞ্জি রিভিউ» বাটন শুধু ওই due কাঞ্জিগুলো নিয়ে আগের FSRS রিভিউ চালায়।

## যাচাই
- `node scripts/apply-step14-life-tags.js` ✓ (৭ ক্ষেত্র, ০ অজানা id)
- `node scripts/build-data.js` ✓
- `node scripts/verify-ruby.js` ✓ — ৩,৭০৩ পরীক্ষিত, ০ mismatch
- `node scripts/verify-build.js` ✓ — **২৪টি চেক**, ১৩+১৩ search parity, ০ mismatch; চেক ২৪-এ `refCountsMatch: true`, `unknownWordTags: 0`, `fsrsWeights: 21`, `fsrsWeightsExact: true`, `srsShapeUntouched: true`, `cache119: true`
- **Commit:** `5ee229d` (কোড/ডেটা) + `b4dca2d` (রিপোর্ট) — **push করা হয়নি**

## মানব যাচাই বাকি
- লাইভ মোবাইলে হোমের Life কার্ড, ৭ ক্ষেত্রের chip স্ক্রল, শব্দ/বাক্য তালিকা, «এই ক্ষেত্রের কাঞ্জি রিভিউ» প্রবাহ ও কোনো horizontal overflow না হওয়া (অডিটর যাচাই করবেন)।
- যে ক্ষেত্রে due কাঞ্জি নেই সেখানে রিভিশন বাটন না দেখানো ইচ্ছাকৃত; পুরনো saved progress-এ প্রভাব পড়বে না।

# ধাপ-৩০: ডুপ্লিকেট vocab id ২৩০ নিরসন

- **Commit:** `89c0d10` (পুশ: auditor অনুমোদনের পর)
- **Cache v138:** `index.html` (`?v=138`, ৮টি) ও `sw.js` (`kanji-dark-v138`); `verify-build.js` সিঙ্ক
- **Script:** `scripts/apply-step30-dedupe.js` — এক কমান্ডে apply

## কী বদলালো (আগে → পরে)

| গণনা | আগে | পরে |
|---|---|---|
| N5–N1 সোর্স vocab রেকর্ড | ৮,২৫৬ | **৮,০২৬** (−২৩০ shadowed N5 কপি) |
| সোর্সে ডুপ্লিকেট `id` | ২৩০ | **০** |
| সোর্সে ডুপ্লিকেট `(word+reading)` | ২৩০ | **০** |
| N5 registry | ৮৬৪ | **৬৩৪** |
| N4 registry | ১,১১১ | ১,১১১ (অপরিবর্তিত, canonical ভিত্তি) |
| কম্পাইলড `VOCAB` | ৮,১৩৬ | **৮,১৩৬** (অপরিবর্তিত — ২৩০ কপি আগেই `Map.set()`-এ overwrite হতো) |
| কাঞ্জি vocab লিংক | N5 ৪৩৭ / N4 ৭৬৯ | **অক্ষুণ্ণ** |
| id পরিবর্তন | — | **০** (SRS/progress char-keyed, কোনো ঝুঁকি নেই) |

**N4-ভিত্তিক merge (N5 থেকে বাছাইকৃত):**
- `meaning_bn`: **৬৯টা** বাছাইকৃত N5/মার্জড অর্থ (অনুমোদিত ১০ নমুনাসহ: «প্রবেশপথ», «পাতাল রেল / মেট্রো», «স্মারক উপহার (ভ্রমণের)», «চেরি ফুল দেখা উৎসব», «প্রতি সপ্তাহে», «রঙিন মাছ, সোনালি মাছ», «ভাড়া, ফি, মাশুল»); বাকি অর্থ-পার্থক্যে N4 ভিত্তি
- `topics`: **৬৬টা** রেকর্ডে N4+N5 ইউনিয়ন; `type`/`part_of_speech`: **২৩টা** ফলব্যাক
- `meta.unique_word_count` N5: ৮৬৮ → ৬৩৪, N4: ১১৮০ → ১,১১১

**guard:** `scripts/build-data.js`-এ একই `id` বা `(word+reading)` দুই লেভেলে থাকলে build throw করবে।

## build / verify
- `node scripts/build-data.js` — সফল (Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214)
- `node scripts/verify-ruby.js` — ৩৭০৩ চেক, ০ mismatch, ০ parentheses ruby — **PASSED**
- `node scripts/verify-build.js` — **`✓ ALL KANJITOMO CHECKS PASSED 100%`**

**মানব যাচাই দরকার (auditor):** ৬৯টা বাছাইকৃত অর্থের প্রাকৃতিকতা ও N5/N4 উভয় লেভেলে শব্দ-প্যানেল/টপিক ফিল্টার ঠিক আছে কি না। Builder লাইভ সাইট test করেনি।

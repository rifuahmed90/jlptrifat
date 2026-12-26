# ধাপ-৩৪: Weak-spot loop · Interleaving · Confusable targeting

- **Commit:** `d282463` (পুশ: auditor অনুমোদনের পর)
- **Cache v142:** `index.html` (`?v=142`, ৮টি) ও `sw.js` (`kanji-dark-v142`)
- **Script:** `scripts/apply-step34-weakspot.js` — এক কমান্ডে apply

## ১. Weak-spot loop
| স্তর | বাস্তবায়ন |
|---|---|
| একই session | ফ্ল্যাশকার্ডে আগে থেকেই Again-এ কার্ড ফিরতো; এখন **graded MCQ review-এও** ভুল হলে কার্ড একই session-এ শেষে ফিরে আসে (প্রতি কাঞ্জিতে সর্বোচ্চ ১ বার, সেশন সীমা +১২) |
| পরের দিন | FSRS `Again` ইতিমধ্যেই পরের দিন নির্ধারণ করে; হোমে নতুন **«সাপ্তাহিক দুর্বল বিন্দু»** কার্ডে স্পষ্ট বার্তা «ভুল উত্তর আগামীকাল আবার আসবে» |
| সাপ্তাহিক সেট | `weakSpotCounts(7)` / `weeklyWeakSpotChars()` — গত ৭ দিনের `g === 1` রিভিউ থেকে কাঞ্জি ও ভুলের সংখ্যা বের করে হোমে চিপসহ দেখায়; «দুর্বল বিন্দু অনুশীলন» বোতাম → `startWeakSpotReview()` (graded flashcard) |

**Progress format:** কোনো নতুন state key বা FSRS পরিবর্তন নেই; শুধু নতুন `reviewLog` এন্ট্রিতে ঐচ্ছিক `c` (কাঞ্জি) যোগ — পুরোনো এন্ট্রি/সেভড স্টেট অপরিবর্তিতভাবে লোড হয় ও মার্জ হয়।

## ২. Interleaving (এক ধরনের ব্লক নয়)
SRS graded flashcard review-এ প্রতিটি প্রশ্নের `reviewKind` ক্রমে ঘোরে: **`meaning → reading → writing → sentence`** (`idx % 4`), সাথে ধরনের ব্যাজ:
- **অর্থ / পাঠ:** সামনে কাঞ্জি, reveal-এ অর্থ ও On/Kun
- **লেখা:** সামনে বাংলা অর্থ + পাঠ, reveal-এ কাঞ্জি
- **বাক্য:** সামনে উদাহরণ বাক্যে `＿＿` ফাঁক, reveal-এ কাঞ্জি ও অর্থ

Reveal-পরবর্তী Again/Hard/Good/Easy ও FSRS grading অপরিবর্তিত (শুধু due রিভিশন গ্রেড করে)।

## ৩. Confusable targeting
- `startConfusableQuiz()`-এ কোনো নির্দিষ্ট গ্রুপ না দিলে **সাপ্তাহিক weak-spot যমজ কাঞ্জি আগে** আসে
- Confusable quiz-এ ভুল হলে `quiz.confusableMisses[q.char]` ট্র্যাক হয়, **ঠিক যে কাঞ্জিতে ভুল হয়েছে সেটি** একই session-এ আবার আসে; ভুল বিকল্পটি (যদি ডেকের কাঞ্জি হয়) পার্থক্য বোঝার জন্য সেশনে যোগ হয়

## build / verify
- `node scripts/build-data.js` — সফল (Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214)
- `node scripts/verify-ruby.js` — ৩৭০৩ চেক, ০ mismatch — **PASSED**
- `node scripts/verify-build.js` — **`✓ ALL KANJITOMO CHECKS PASSED 100%`** (নতুন Step 34 চেক ৭টা: `weakDerived`, `interleaved`, `writingOk`, `sentenceOk`, `sameSessionReturn`, `confusableOk`, `confusableMissTracked`)
- `node --check` — `app.js`, `views.js`_clean

**মানব যাচাই দরকার (auditor):** হোমের weak-spot কার্ড, review-এ ৪ ধরনের মিশ্রণ, confusable ভুল-লক্ষ্য আচরণ, এবং পুরোনো saved state লোড। Builder লাইভ সাইট test করেনি।

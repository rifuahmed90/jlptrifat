# ধাপ-৩৩: Recall-before-reveal

- **Commit:** `099f471` (পুশ: auditor অনুমোদনের পর)
- **Cache v141:** `index.html` (`?v=141`, ৮টি) ও `sw.js` (`kanji-dark-v141`)
- **Script:** `scripts/apply-step33-recall.js` — এক কমান্ডে apply

## ১. প্রথমে শুধু কাঞ্জি, অর্থ/পাঠ লুকানো
| আগে | পরে |
|---|---|
| `flashcardFrontMode === "meaning"` হলে সামনেই অর্থ দেখতো; সামনের «শুনুন» বোতামে পাঠ শোনা যেতো; পুরো কার্ডে ট্যাপে reveal | **সামনে শুধু কাঞ্জি** (`frontIsMeaning` ব্রাঞ্চ বাদ); reveal-এর আগে «শুনুন» বোতাম নেই; **«মনে করে উত্তর দেখাও»** বোতামে (বা Space) reveal; **তারপরই** Again/Hard/Good/Easy রেটিং row |

## ২. গল্প reveal-এর পরে — ভুল হলে বা চাইলে
- Reveal-এর পর «📖 গল্প দেখুন / গল্প লুকান» টগল বোতাম (`data-action="toggle-recall-story"`)
- **ভুল হলে (Again):** `quiz.storyForChars[q.char]` সেট হয় → ওই কার্ড সেশনে আবার এলে reveal-এর সাথেই গল্প স্বয়ংক্রিয়ভাবে খোলে; Good/Easy-এ বন্ধ হয়
- অন্য যেকোনো কার্ডে চাইলে বোতামে ট্যাপ করে দেখা যায়; progress/SRS ফরম্যাট **অপরিবর্তিত** (শুধু সেশনের `quiz` অবজেক্টে ট্রানজিয়েন্ট ফ্ল্যাগ)

## ৩. নিজের নোট আগে, app-এর গল্প পরে
- গল্প প্যানেলে আগে `state.notes[k.char]` («আপনার নোট:»), তারপর `k.storyBn` («মনে রাখার গল্প:»); দুটোই না থাকলে বাংলা বার্তা

## build / verify
- `node scripts/build-data.js` — সফল (Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214)
- `node scripts/verify-ruby.js` — ৩৭০৩ চেক, ০ mismatch — **PASSED**
- `node scripts/verify-build.js` — **`✓ ALL KANJITOMO CHECKS PASSED 100%`** (নতুন Step 33 চেক: `kanjiOnlyFront`, `revealButtonOnly`, `backHasStoryToggle`, `ratingAfterReveal`, `ownNoteBeforeStory`)
- `node --check` — `app.js`, `views.js`_clean

**মানব যাচাই দরকার (auditor):** লাইভে ফ্ল্যাশকার্ডের প্রথম স্ক্রিন, «মনে করে উত্তর দেখাও», ভুলের পর গল্প স্বয়ংক্রিয় দেখা, এবং নিজের নোটের ক্রম। Builder লাইভ সাইট test করেনি।

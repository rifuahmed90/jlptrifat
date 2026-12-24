# ধাপ-৩: FSRS-6 (SRS) তিনটি ঘাটতি ঠিক

- **Commit:** fec243f (push করা হয়নি)
- **পরিবর্তিত ফাইল:** `js/app.js`, `js/views.js`, `index.html`, `sw.js`, `js/data.js` (শুধু build timestamp)
- **FSRS-6 ডিফল্ট ২১ ওজন:** `FSRS_W` অ্যারের কোনো মান বদলায়নি; `calculateNextState`/stability/difficulty সূত্রে হাত দেওয়া হয়নি।

## ১. Auto-tuning ওজন এখন স্থায়ী

- **আগে:** `optimizeFsrsFromHistory()` `FSRS_W[8]` মেমরিতে বদলাত, কিন্তু `state.fsrsTuned`-এ শুধু `{ at, reviews, observed, step }` রাখত; reload হলে `FSRS_W` আবার ডিফল্টে ফিরে যেত।
- **এখন:**
  - `optimizeFsrsFromHistory()` `state.fsrsTuned.w8`-এ শেখা ওজন সেভ করে (একই `kanji-dark-v1` localStorage state-এর সাথে; Firebase-এ আগে থেকেই `fsrsTuned` payload-এ থাকে)।
  - `applyTunedFsrsWeights(fsrsTuned)` helper: বৈধ `w8` (ln(0.5)…ln(6)) থাকলে `FSRS_W[8]`-এ বসায়, না থাকলে `FSRS_DEFAULT_W8`-এ ফেরায়।
  - `loadState()`-এ restore, `mergeStates()`-এ cloud merge-এর পর apply, `resetProgress()`-এ ডিফল্টে রিসেট।
  - পুরোনো `fsrsTuned`-এ `w8` না থাকলে কোনো error নয় — ডিফল্ট ওজনেই চলে, বাকি পুরোনো progress অক্ষত।

## ২. Due review-এ চারটি বোতাম + interval preview

- **আগে:** `startSrsReview()` reading MCQ চালাত (`answerQuestion` শুধু Good/Again দিত); `startQuiz()`-এ `opts` প্যারামিটার না থাকায় `gradeSrs` flag-ই ঠিকভাবে বসত না; flashcard UI-তে interval দেখা যেত না।
- **এখন:**
  - `startQuiz(..., opts = {})` ঠিক করা হয়েছে; `gradeSrs` ও `lapsedChars` নতুন `quiz` অবজেক্টে বসে (আগে `quiz` null থাকলেও আর error নয়)।
  - `startSrsReview()` এখন `flashcard` mode + `{ gradeSrs: true }` চালায় — due order অক্ষত, কার্ড আগে মনে করার পর **"উত্তর দেখাও"** বোতাম, তারপরই Again / Hard / Good / Easy বোতাম আসে (উত্তর দেখার আগে কোনো grade বোতাম নেই)।
  - `srsPreviewForChar(char)` read-only helper `calculateNextState` দিয়ে grade 1–4-এর interval হিসাব করে; প্রতিটি বোতামে দেখায়:
    - Again → আসল হিসাব করা interval (যেমন `1 দিন`) + আলাদা নোট `সেশনে আবার আসবে`
    - Hard / Good / Easy → নিজ নিজ হিসাব করা interval (যেমন `17 দিন`, `22 দিন`, `32 দিন`)
  - Regular quiz/mock-এ `gradeSrs` false থাকে; SRS schedule বদলায় না (আগের আচরণ অক্ষত)।

## ৩. একই সেশনে বারবার Again = একটাই lapse

- **আগে:** `submitFlashcardRating()`-এ প্রতিবার `again`-এ `recordSrsAnswer(..., 1)` চলত → প্রতিবার `state.srs` বদল + `reviewLog`-এ নতুন `g:1` lapse।
- **এখন:** `quiz.lapsedChars` (per-session object) যোগ করা হয়েছে; সেশনে প্রথম Again-তেই `recordSrsAnswer` + `lapsedChars[q.char]=true`; পরে একই কার্ডে Again চাপলে `recordSrsAnswer` স্কিপ, শুধু কার্ডটা আবার queue হয়। পুরোনো persisted quiz-এ `lapsedChars` না থাকলে fallback `{}`। `recordSrsAnswer` ও FSRS সূত্র অপরিবর্তিত।

## যাচাই

- **Node harness (stubbed DOM/localStorage দিয়ে):**
  - পুরোনো `fsrsTuned` (w8 ছাড়া) → `FSRS_W[8]` ডিফল্ট `1.8722` ✓
  - optimize → `state.fsrsTuned.w8 = 1.791759` localStorage-এ সেভ; simulate reload-এ `FSRS_W[8]` আবার `1.791759` ✓
  - preview: `{ again: "1 দিন", hard: "17 দিন", good: "22 দিন", easy: "32 দিন" }`, grade-1 direct calculation-এর সাথে মিল ✓
  - প্রথম Again: `reviewLog` 1, `s` 1.3, কার্ড requeue; দ্বিতীয় Again: `reviewLog` 1, `s` 1.3 অপরিবর্তিত, কার্ড আবার requeue ✓
  - due review quiz: `mode: "flashcard"`, `gradeSrs: true`; regular quiz ও mock: `gradeSrs: false`, regular quiz-এ answer দেওয়ার পর `state.srs` অপরিবর্তিত ✓
- **Build:** `node scripts/build-data.js` সফল (Kanji 2377, Vocabulary 8325, Radicals 214)
- **Cache v107:** `index.html` (`?v=107`, 7টি) ও `sw.js` (`kanji-dark-v107`)
- **verify-ruby.js:** 3703 চেক, 0 mismatch — PASSED
- **মানব যাচাই দরকার:** ব্রাউজারে UI দেখে নিশ্চিত করুন — due review-এ "উত্তর দেখাও" → ৪টি বোতামের interval preview, এবং একই সেশনে একই কার্ডে দুইবার Again চাপলে lapse একবারই বাড়ছে।

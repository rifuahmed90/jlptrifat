# ধাপ-৮: Quiz-এর উত্তর ফাঁস ও Mock পরীক্ষার ভুয়া cutoff ঠিক করা

- **পরিবর্তিত ফাইল:** `js/views.js` (promptEn leak removal, mock result rewrite, mock hint), `js/app.js` (distractor generators, `mondaiType` on answers, confirm copy), `css/styles.css` (mock breakdown card), `scripts/verify-build.js` (mock check updated), `js/data.js` (build timestamp), `index.html` + `sw.js` (cache v112)
- **লাইভ টেস্ট:** করা হয়নি; সব ফল Node VM-এ আসল `js/data.js`/`views.js`/`app.js` চালিয়ে গণনা করা।
- **প্রশ্ন/উত্তর/উত্তর-ধরনের হিসাব:** প্রতি mode-এ ৫ লেভেল (N5–N1) × ১২টি seed = 6300 প্রশ্ন-প্রশ্ন (mock-এ 25টি করে)।

## ১. আগে কোন mode-এ কী দেখানো হতো (আগের অবস্থা)

| Mode | প্রশ্নের সময় যা দেখানো হতো | উত্তর ফাঁস ছিল? |
|---|---|---|
| **meaning** (কাঞ্জি → অর্থ) | কাঞ্জি + `sentencePrompt` (নমুনা বাক্য) + `quiz-meta` | না (promptEn নেই)। তবে **অপশনের গঠন** আলাদা ছিল: ৩০৯/৬০০ প্রশ্নে সঠিক উত্তরের `/`-সংখ্যা distractors-এর সাথে মিলত না |
| **reading: all** | বাক্য/কাঞ্জি + `quiz-meta` | না (promptEn নেই); ৪৩/৬০০-এ distractor-এ অবৈধ কানা (`べっん`, `わるっい`…) |
| **reading: on** | কাঞ্জি + **`promptEn` (বাংলা অর্থ)** | **হ্যাঁ — ৬০০/৬০০ প্রশ্নে অর্থ আগেই দেখানো হতো**; ২৩৫/৬০০-এ অবৈধ কানা distractor |
| **reading: kun** | কাঞ্জি + **`promptEn` (বাংলা অর্থ)** | **হ্যাঁ — ৬০০/৬০০**; ৪৩/৬০০-এ অবৈধ কানা |
| **reverse: auto** | `sentencePrompt` বা `promptEn` (অর্থ/উচ্চারণ) | ১/৬০০-এ promptEn; **৭/৬০০-এ সমার্থক distractor** (যেমন 西 → 酉 দুটোরই অর্থ "পশ্চিম") |
| **reverse: meaning** | **`promptEn` (ইংরেজি অর্থ)** | **হ্যাঁ — ৫৯৫/৬০০**; ৫/৬০০ সমার্থক distractor |
| **reverse: katakana** | **`promptEn` (বাংলা+ইংরেজি অর্থ)** | **হ্যাঁ — ৫৯৬/৬০০**; ১০/৬০০ সমার্থক distractor |
| **listening** | শুধু TTS (টেক্সট নেই), reveal pill শুধু উত্তরের পর | না; তবে ৩০৯/৬০০-এ `/`-গঠনের mismatch |
| **flashcard** | ফ্লিপ না করা পর্যন্ত কাঞ্জি বা অর্থের এক পিঠ | না (ডিজাইনমতই) |
| **mock** | `sentencePrompt` + `mondaiType` ব্যাজ | না (promptEn ০); ১৭৪/১৫০০-এ অবৈধ কানা, ২২৩/১৫০০-এ গঠন mismatch, ৭/১৫০০ সমার্থক distractor |

**ফাঁসের জায়গা (ফাইল ও লাইন, ঠিক করার আগে):**
- `js/views.js` — `renderQuizActive()` reverse শাখা (~5190): `promptEn` `<div class="quiz-meta">…` — **ইংরেজি/বাংলা অর্থ আগেই দেখাতো**।
- `js/views.js` — `renderQuizActive()` reading শাখা (~5209): `${q.promptEn ? '<div class="quiz-meta" …>…' : ""}` — **on/kun sub-mode-এ বাংলা অর্থ আগেই দেখাতো**।
- `js/views.js` — `renderQuizResults()` (~5297–5323): ভুয়া cutoff-এর হিসাব ও লেখা (নিচে দেখুন)।
- `js/views.js` — `QUIZ_MODES` mock hint (~112): "বাস্তব JLPT স্কোরকার্ড" দাবি।
- `js/app.js` — `answerQuestion()` (~3543): `quiz.answers.push({...})`-এ `mondaiType` রাখা হতো না, তাই ফলাফলে সেকশনভিত্তিক ভাঙতি সম্ভব ছিল না।

## ২. Mock-এর ভুয়া cutoff — কোথায় হিসাব হতো ও পেজে কী লেখা ছিল

`js/views.js` → `renderQuizResults()` (আগে ~5297–5323):

```js
const scaledScore = isMock ? Math.round((quiz.score / total) * 60) : null;   // 25টিকে 60-এ স্কেল
const passed = isMock ? (scaledScore >= 19 && quiz.score >= 13) : null;      // ← ভুয়া মানদণ্ড
const message = isMock ? (passed ? "合格 · PASSED!" : "不合格 · KEEP PRACTICING") : ...
...
<strong>${isMock ? `${scaledScore}/60` : `${quiz.score}/${total}`}</strong>
...
${passed ? "অভিনন্দন! আপনি JLPT কাট-অফ পাস করেছেন!" : "আরেকটু অনুশীলন প্রয়োজন!"}
JLPT সেকশনাল কাট-অফ: ১৯/৬০ (আপনার স্কোর: ${scaledScore}/60) · পাস মার্ক: ৫০%
```

অর্থাৎ ২৫টি প্রশ্নের নম্বরকে ৬০-এ স্কেল করে ১৯/৬০ ও ৫০% "পাস মার্ক" দেখানো হতো — এটি আসল JLPT-র নিয়ম নয় (আসল JLPT-তে প্রতি সেকশনে আলাদা scaled score ০–৬০ এবং সেকশনভিত্তিক ন্যূনতম নম্বর থাকে, তার সাথে এখানে কোনো সম্পর্ক নেই)।

## ৩. কী বদলেছে

### (ক) উত্তর ফাঁস বন্ধ
1. **`promptEn` আর দেখানো হয় না** — `renderQuizActive()`-এর reverse ও reading শাখা থেকে দুটি লাইন মুছে দেওয়া হয়েছে। অর্থ/অনুবাদ এখন শুধু উত্তরের পর (`quiz-foot`/`sentenceBn`/`listening-reveal-pill`-এ)।
2. **reading distractor-এ অবৈধ কানা ফিল্টার:** নতুন `isPlausibleReadingVariant(s)` — `っ` স্বর/`ん`-এর আগে বা শেষে নয়, `ー` শেষে নয়, এবং **কাঞ্জি অক্ষর থাকলে নয়**। `getReadingVariants`, dakuon/chōon/sokuon/visual ভ্যারিয়েন্ট, tier-6 same-level fallback ও safety fallback — সব জায়গায় প্রয়োগ।
3. **অর্থের গঠন মেলানো:** নতুন `meaningSlashCount` + `meaningStructureKey` (`/` ও `,`-এর সংখ্যা) + `meaningLengthBucket`। `generateMeaningDistractors`-এ `tryAdd(m)` সব tier-এ একই যাচাই করে: গঠন সঠিক উত্তরের মতোই, এবং tier-এর ভেতরে **কাছাকাছি দৈর্ঘ্যের** অর্থ আগে নেওয়া হয় (`ordered()`), যাতে সঠিক উত্তর দৈর্ঘ্যে আলাদা না হয়। শেষে (tier 9) গঠন শিথিল করার শেষ চেষ্টা রাখা আছে, তাই সবসময় ৩টি distractor হয়।
4. **সমার্থক distractor বাদ:** `getConfusableKanji`-এ `sameMeaning()` — যে কাঞ্জির `primaryMeaning` সঠিক উত্তরের সমান, সেটি আর distractor হয় না (homophone tier-এও নয়)। Safety fallback-এও একই নিয়ম।
5. **ফলাফলের জন্য `mondaiType` সংরক্ষণ:** `answerQuestion()` এখন `quiz.answers`-এ `mondaiType: q.mondaiType || ""` রাখে (kana/flashcard quiz-এ খালি থাকতে পারে — ফলাফল তা সহ্য করে)।

### (খ) Mock ফলাফল — ভুয়া cutoff বাদ, সত্য ফলাফল
`renderQuizResults()` নতুন করে লেখা; `MOCK_SECTIONS` + `mockSectionKey()` দিয়ে `quiz.answers`-এর `mondaiType` অনুযায়ী সেকশন-ভাগ:

- **মোট নম্বর ও শতাংশ:** `quiz.score/total` ও `pct` (রিং + `mock-result-score`)।
- **কতটি উত্তর দেওয়া হয়েছে** (`answered/total`, বাকি কতটি)।
- **সেকশনভিত্তিক ফলাফল** (৩টি: `問題１ · 漢字読み`, `問題２ · 表記`, `意味 · Meaning`) — প্রতিটির `সঠিক/মোট · %` ও বার; ৬০%-এর নিচে হলে লাল ও "দুর্বল অংশ" নোটে তালিকা।
- **স্পষ্ট অস্বীকৃতি:** "⚠️ এটি শুধু অনুশীলনের ফলাফল … **এটি আসল JLPT-র পাস/ফেলের মানদণ্ড নয়** — আসল JLPT-তে প্রতি সেকশনে আলাদা scaled score (০–৬০) ও সেকশনভিত্তিক ন্যূনতম নম্বর থাকে, যা এখানে হিসাব করা হয় না।"
- `/60`, `কাট-অফ`, `পাস মার্ক`, `PASSED`, `不合格`, `合格` — সব লেখা বাদ। `scaledScore`/`passed` ভেরিয়েবলও নেই।
- `QUIZ_MODES` mock hint: "২৫টি প্রশ্ন, সময় ২৫ মিনিট — সময় শেষে মোট নম্বর, শতাংশ ও কোন অংশে দুর্বল তা দেখুন।"
- `app.js` mock-submit confirm: "আপনি কি এখনই পরীক্ষা সমাপ্ত করে ফলাফল দেখতে চান?"
- `css/styles.css`: `.mock-result-card`, `.mock-section-row` (ok/weak), `.mock-section-bar`, `.mock-weak-note`, `.mock-disclaimer` — মোবাইল-ফার্স্ট, `var(--surface)`/`var(--border)`/`var(--success)`/`var(--danger)` থিম ভেরিয়েবল ব্যবহার করে।

## ৪. আগে / পরে (Node VM, আসল ডেটা, ১২টি seed)

**মোট (৫ লেভেল × সব mode × ১২ seed = ৬৩০০ প্রশ্ন):**

| সূচক | আগে | পরে |
|---|---|---|
| `promptEn` আগেই দেখানো (উত্তর ফাঁস) | **2874** | **0** |
| অবৈধ কানা distractor | **495** | **0** |
| অর্থের গঠন (`/`) mismatch | **841** | **22** |
| সমার্থক কাঞ্জি distractor | **27** | **0** |

**Mode অনুযায়ী (৫ লেভেল × ১২ seed মিলিয়ে):**

| Mode | মোট | leak আগে→পরে | অবৈধ কানা আগে→পরে | গঠন mismatch আগে→পরে | সমার্থক আগে→পরে |
|---|---|---|---|---|---|
| meaning | 600 | 0 → 0 | 0 → 0 | 309 → 7 | 0 → 0 |
| reading (all) | 600 | 480 → 0 | 43 → 0 | 0 → 0 | 0 → 0 |
| reading: on | 600 | 600 → 0 | 235 → 0 | 0 → 0 | 0 → 0 |
| reading: kun | 600 | 600 → 0 | 43 → 0 | 0 → 0 | 0 → 0 |
| reverse: auto | 600 | 1 → 0 | 0 → 0 | 0 → 0 | 5 → 0 |
| reverse: meaning | 600 | 595 → 0 | 0 → 0 | 0 → 0 | 5 → 0 |
| reverse: katakana | 600 | 596 → 0 | 0 → 0 | 0 → 0 | 10 → 0 |
| listening | 600 | 0 → 0 | 0 → 0 | 309 → 7 | 0 → 0 |
| mock | 1500 | 2 → 0 | 174 → 0 | 223 → 8 | 7 → 0 |

**অবশিষ্ট ২২টি গঠন mismatch (৬৩০০-এর মধ্যে, ০.৩৫%):** শুধু ৩টি কাঞ্জি — 気 (`মন / বাতাস / ভাব`), 高 (`উঁচু / লম্বা / দামি`), 分 (`ভাগ / মিনিট / বোঝা`)। এদের অর্থে `/` তিনটি; পুরো ডেটাসেটে `/`-অংশ ৩টি এমন অর্থ মাত্র ৪টি (N5:৩, N3:১), তাই সঠিক উত্তরের মতো গঠনের ৩টি distractor ডেটাবেসে নেই — tier-9 শেষ-উপায়ে গঠন শিথিল করে ৩টি distractor নিশ্চিত করা হয় (আগের মতোই)। এটি ডেটার সীমা, কোডের নয়।

**Mock ফলাফল HTML যাচাই (N5 mock, 25/25 সঠিক):**

| সূচক | আগে | পরে |
|---|---|---|
| `/60` আছে | true | **false** |
| `কাট-অফ` | true | **false** |
| `পাস মার্ক` | true | **false** |
| `PASSED`/`不合格`/`合格` | true | **false** |
| সেকশন ভাঙতি (`mock-section-row`) | false | **true** (৩টি সারি) |
| JLPT অস্বীকৃতি | false | **true** |
| শতাংশ দেখায় | false | **true** |

**নমুনা (আংশিক ভুল: reverse 0/8, বাকি সব সঠিক):**
`17/25 · সঠিক · 68% · উত্তর দেওয়া হয়েছে 25/25 · 問題１ 10/10 100% · 問題２ 0/8 0% · 意味 7/7 100% · দুর্বল অংশ (৬০%-এর নিচে): 問題２ · 表記 (0/8) · ⚠️ এটি শুধু অনুশীলনের ফলাফল … পাস/ফেলের মানদণ্ড নয় …`

**সতর্কতা / সীমা:**
- শতাংশের হিসাব সবসময় মোট প্রশ্নের (`total`) ভিত্তিতে; মাঝপথে সাবমিট করলে বাকিগুলো "উত্তর দেওয়া হয়নি" হিসেবে ধরা হয়।
- `scripts/verify-build.js`-এর mock চেক নতুন ফলাফল অনুযায়ী আপডেট করা হয়েছে (আগে `/60` থাকা প্রত্যাশা করত)।
- `verify-build.js`-এর অন্য সব চেক আগের মতোই — শেষে "ALL KANJITOMO CHECKS PASSED 100%!"

## ৫. Build / যাচাই

- **Build:** `node scripts/build-data.js` সফল (Kanji 2377, Vocabulary 8325, Radicals 214)
- **Cache v112:** `index.html` (`?v=112`, ৭টি) ও `sw.js` (`kanji-dark-v112`)
- **verify-ruby.js:** Total checked 3703, mismatches 0, parentheses_ruby 0 — PASSED
- **verify-build.js:** সব ১৮টি চেক পাস; mock ফলাফল: `Has fake /60 cutoff: false | Has section breakdown: true | Has JLPT disclaimer: true`
- **মানব যাচাই দরকার:** ব্রাউজারে Mock Exam শেষ করে ফলাফল কার্ড দেখুন — `/60`/কাট-অফ নেই, মোট নম্বর+শতাংশ+৩ সেকশন বার+অস্বীকৃতি আছে কি না; Reading (on/kun) ও Reverse (meaning/katakana) প্রশ্নে উত্তর দেওয়ার আগে কোনো অর্থ/অনুবাদ দেখা যায় কি না; Meaning/Listening-এ অপশনগুলো গঠনে একরকম লাগে কি না।

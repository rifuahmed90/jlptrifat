# ধাপ-৬: twin (জোড়া-কাঞ্জি) quiz ঠিক

- **Commit:** d055734 (push করা হয়নি)
- **Script:** `scripts/apply-step6-twin-groups.js` — এক কমান্ডে apply (`node scripts/apply-step6-twin-groups.js`)
- **পরিবর্তিত ফাইল:** `js/views.js` (দলের ডেটা, level badge/filter, feedback UI), `js/app.js` (quiz partner map/distractor, `confusableQuiz` flag), `js/data.js` (build), `index.html` + `sw.js` (cache v110)

## আগে → পরে

| বিষয় | আগে | পরে |
|---|---|---|
| twin দল | 137 | **135** (অচল/ডুপ্লিকেট ২টি বাদ) |
| `level` label-এর নিয়ম | সবার label অ্যাড-হক (৩১টি কাঞ্জি label-এর সাথে না মেলা) | **`level` = সবচেয়ে সহজ কাঞ্জির level**, নতুন **`levels[]`** = সব unique level |
| twin partner distractor | কোনো নিশ্চয়তা নেই (১১৬/১৩৭ দলে partner ম্যাপে নেই) | **প্রতিটি প্রশ্নে আসল partner নিশ্চিত** |
| উত্তর-পরবর্তী পার্থক্য | নেই | **এক লাইনে পার্থক্য + অর্থ/পাঠ** |

## ১. Distractor নিশ্চয়তা (`js/app.js`)

- `startConfusableQuiz()` এখন `{ confusableQuiz: true, twinPartnerMap, twinTipMap }` পাঠায় `startQuiz()`-এ; group-বাটনের কুইজে ওই দলের সদস্যদের partner map বানায়, all-groups কুইজে প্রতিটি কাঞ্জির নিজস্ব দল থেকে partner নেয়।
- Twin quiz-এ **অপ্রাসঙ্গিক N5 filler কাঞ্জি যোগ না করা** হচ্ছে (আগে ৪টির কম pool হলে N5 কাঞ্জি ঢুকে পড়ত) — তাই শুধু দলের সদস্যরাই প্রশ্ন হয়।
- `startQuiz()`-এর reverse branch-এ twin quiz-এর প্রশ্নে আগে **দলের অন্য সদস্যদের** (তালিকায় থাকা, `byChar`-এ আছে এমন) ৩টা পর্যন্ত distractor হিসেবে নেওয়া হয়; কম হলে বাকি স্লট `getConfusableKanji` fallback দিয়ে ভরে। Regular quiz/mock-এ `confusableQuiz` false — আগের আচরণ অপরিবর্তিত।
- **VM harness যাচাই:** ১৩৫টি দলের গ্রুপ-কুইজে মোট **৩১৮টি প্রশ্ন** পরীক্ষা — প্রতিটিতেই `options`-এ আসল partner থাকেছে (**0 ব্যর্থ**), `twinTipBn` খালি ০। All-groups কুইজেও partner অনুপস্থিত ০।

## ২. উত্তর-পরবর্তী পার্থক্য feedback (`js/app.js`, `js/views.js`)

- প্রশ্ন অবজেক্টে `twinTipBn` ও `twinChars` যোগ হয়েছে।
- উত্তর দেওয়ার পর `quiz-foot`-এর ঠিক নিচে `twin-diff-feedback` ব্লকে এক লাইনে দেখায়: `💡 পার্থক্য: <দলের আকার-পার্থক্য tip> — <প্রতিটি কাঞ্জি (অর্থ · পাঠ)>`। সঠিক বা ভুল দুই ক্ষেত্রেই দেখায়।
- VM harness-এ `renderQuizActive()` আউটপুটে `twin-diff-feedback` ও পার্থক্য লেখা রেন্ডার হয়েছে (যাচাই)।

## ৩. Level label ডেটা থেকে ঠিক

- `level` = দলের সবচেয়ে সহজ কাঞ্জির JLPT level (N5 < N4 < N3 < N2 < N1); `levels[]` = unique level (সহজ → কঠিন ক্রমে)।
- `level` মান বদলেছে **৪টি দলে**: `時待持特` N4→N5, `政整正` N3→N4, `青晴清静情` N3→N4, `象像` N3→N2; বাকি দলগুলোতে `levels[]` যোগ হয়েছে।
- Mixed-level দল: **২১টি** (`levels.length > 1`); পুনঃযাচাইয়ে `level === levels[0]` (সহজ) — mismatch **0**।
- পেজে badge-এ range: একাধিক level থাকলে `N5–N1`, `N4–N1`, `N4–N2` ইত্যাদি (min–max), একটাই থাকলে `N2` (নতুন `groupLevelLabel()` helper)। লেভেল ফিল্টার chip ও গণনা এখন `levels[]`-এর সদস্যপদ অনুযায়ী — যাতে range-ওয়ালা দল সব প্রাসঙ্গিক level ফিল্টারে দেখা যায়।

## ৪. বাদ পড়া দল (২টি)

1. **`bo_nu_ju_n1` (`戊`, `戌`, `戎`)** — 戊/戌/戎-এর কোনো kanji এন্ট্রি নেই (`data/kanji_n*.json`-এ শুধু component)। তাই অচল দলটি বাদ দেওয়া হয়েছে (পেজে খালি কার্ড/ভুল fallback কুইজ বন্ধ হলো)।
2. **`chigau_machigau_n3`** — তালিকায় ছিল `chars: ["違", "違"]` (একই অক্ষর দুইবার; আসলে `違う` বনাম `間違う`-এর একই কাঞ্জির পাঠ-পাঠের নোট, দেখতে ভিন্ন দুটি কাঞ্জি নয়)। অন্য জোড়া কাঞ্জি অবশ্যই distractor থাকবে নিয়মের কারণে ডুপ্লিকেট-অক্ষর দলটি বাদ — রিপোর্টে স্পষ্টভাবে জানানো হলো।

## Build / যাচাই

- **Build:** `node scripts/build-data.js` সফল (Kanji 2377, Vocabulary 8325, Radicals 214)
- **Cache v110:** `index.html` (`?v=110`, 7টি) ও `sw.js` (`kanji-dark-v110`)
- **verify-ruby.js:** 3703 চেক, 0 mismatch — PASSED
- **মানব যাচাই দরকার:** ব্রাউজারে একটা ২-কাঞ্জির দল (`土士`) ও একটা বড় দলে twin কুইজ খেলে partner-নিশ্চয়তা, উত্তরের পর পার্থক্য লাইন ও range badge দেখে নিশ্চিত করুন; অতিরিক্ত `違違` দল বাদ দেওয়ার সিদ্ধান্ত auditor যাচাই করুন।

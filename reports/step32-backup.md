# ধাপ-৩২: Progress Export / Import (JSON ব্যাকআপ)

- **Commit:** `1bd63e5` (পুশ: auditor অনুমোদনের পর)
- **Cache v140:** `index.html` (`?v=140`, ৮টি) ও `sw.js` (`kanji-dark-v140`)
- **Script:** `scripts/apply-step32-backup.js` — এক কমান্ডে apply

## ১. এক ক্লিকে Export
- Profile («আরও») পেজে **«ব্যাকআপ ডাউনলোড»** বোতাম → `exportProgressJson()`
- এক ক্লিকে `kanjitomo-progress-YYYY-MM-DD.json` ডাউনলোড (Blob + `<a download>`)
- ফাইলে আছে: `format`, `version`, `exportedAt`, **`srs`, `learned`, `favorites`, `notes`, `reviewLog`, `prefs`**, সাথে `practicedCounts`, `quiz`, `best`, `days`, `userName`
- FSRS-6 default ২১ ওজন স্পর্শ করা হয়নি; কোনো progress key বদলানো হয়নি

## ২. Import + নিশ্চিতকরণ + মার্জ নিয়ম
- Profile-এ **«ব্যাকআপ ইমপোর্ট»** → hidden `<input type="file" accept=".json">` → `parseProgressBackup()` (ফরম্যাট/JSON যাচাই, অসঙ্গতিতে বাংলা error snackbar)
- **ইমপোর্টের আগে `<dialog id="progress-import-dialog">`**-এ ফাইলের গণনা (শেখা কাঞ্জি, SRS রেকর্ড, রিভিউ, নোট) + স্পষ্ট মার্জ নিয়ম দেখিয়ে «বাতিল / ইমপোর্ট করুন» নিশ্চিতকরণ
- **মার্জ নিয়ম («বেশি অগ্রগতি জিতবে», `mergeStates` পুনর্ব্যবহার):**
  | ফিল্ড | নিয়ম |
 |---|---|
  | `srs` | প্রতিটি কাঞ্জিতে **বেশি stability জিতবে**; সমান হলে সাম্প্রতিক `lastReview` জিতবে |
  | `learned`, `favorites`, `days` | দুটোর **ইউনিয়ন** (কিছু মুছে যায় না) |
  | `reviewLog` | ইউনিয়ন, সময় অনুযায়ী সর্ট, শেষ ৪০০টি |
  | `notes` | **বিদ্যমান নোট থাকবে**; খালি থাকলে ইমপোর্টকৃত নোট বসবে |
  | `prefs` | ইমপোর্টকৃত সেটিংস প্রয়োগ হবে |
  | `practicedCounts` | সর্বোচ্চ মান; `best` সর্বোচ্চ; `quiz` যোগ |

## build / verify
- `node scripts/build-data.js` — সফল (Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214)
- `node scripts/verify-ruby.js` — ৩৭০৩ চেক, ০ mismatch — **PASSED**
- `node scripts/verify-build.js` — **`✓ ALL KANJITOMO CHECKS PASSED 100%`** (নতুন Step 32 চেক: export keys, parse, merge নিয়ম ৫টা, বোতাম ও dialog)
- `node --check` — `app.js`, `views.js`_clean

**মানব যাচাই দরকার (auditor):** লাইভে বোতাম দুটার কার্যকারিতা, JSON ডাউনলোড, ফাইল ইমপোর্টের নিশ্চিতকরণ ডায়ালগ ও মার্জ ফলাফল। Builder লাইভ সাইট test করেনি।

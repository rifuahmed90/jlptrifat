# ধাপ-৭: Search ঠিক করা (macron, vocabulary, ক্রম)

- **Commit:** 03027be (push করা হয়নি)
- **পরিবর্তিত ফাইল:** `js/views.js` (search helpers + ক্রম), `js/data.js` (build timestamp), `index.html` + `sw.js` (cache v111)
- **লাইভ টেস্ট:** করা হয়নি; সব ফল Node VM-এ আসল `js/data.js`/`views.js`/`app.js` চালিয়ে গণনা করা।

## কী বদলেছে

1. **`normalizeSearchText()`:** দুই পক্ষে lowercase + macron fold (`ō→o`, `ū→u`, `ā→a`, `ē→e`, `ī→i`)। নতুন cache key `_searchNorm` ব্যবহার করা হয়েছে, তাই পুরোনো `_searchBlob` ক্যাশে পুরোনো অ-সংশোধিত স্ট্রিং থাকে না।
2. **Romaji → kana:** `romajiToHiragana()` এখন macron-কে কানা বানানোর আগে দীর্ঘ স্বরে রূপান্তর করে (`ō→ou`, `ū→uu`, `ā→aa`, `ī→ii`, `ē→ei`) — `tōkyō` এখন `とうきょう` হয় (আগে `tky` হতো)।
3. **Kanji search (`scoreKanji`, `searchBlob`, `filteredKanji`):**
   - `searchBlob`-এ `k.onRomaji`/`k.kunRomaji` যোগ, পুরো ব্লক normalized।
   - ক্রম: হুবহু মিল (score 60000, হরফ হুবহু 100000) → শুরুতে মিল (30000) → মাঝখানে মিল (10000)।
   - **সার্চ query থাকলে `browseFilter === "goal"`-এর goal-level সীমা তুলে দেওয়া** — query খালি থাকলে আগের goal ফিল্টার অক্ষত (যাচাই: default goal count 80 অপরিবর্তিত)।
4. **Words search (`wordMatchTier`, `filteredWords`):**
   - শুধু মূল ফিল্ডে খোঁজে: `word`, `reading` (kana), `romaji`, `meaning` (English), `meaningEn` (English), `meaning_bn` (বাংলা)।
   - ক্রম: **হুবহু মিল (tier 0) → শুরুতে মিল (tier 1) → মাঝখানে মিল (tier 2)**; একই tier-এ WORD_LIST-এর মূল ক্রম (stable sort)। `meaning`/`meaningEn` বা কমা/স্ল্যাশ-আলাদা অর্থ-টোকেন হুবহু মিল tier 0 পায় — তাই 東京 আগে আসে।
5. **ছোট English query (১–২ অক্ষর):** শুধু English অর্থ ফিল্ড বা কমা/স্ল্যাশ-আলাদা অর্থ-টোকেনের **হুবহু মিল** দেখায় — substring/romaji/kana মিল নয়। যেমন `I` → শুধু 私 (অর্থ "I, Me") আসে।

## আগে / পরে পরীক্ষার টেবিল (Node VM, আসল ডেটা)

| Query | জায়গা | আগে | পরে |
|---|---|---|---|
| `tokyo` | Kanji (default goal N5) | `[東, 行]` (京 goal-এ বাদ) | **`[東, 京, 行, 銀]`** (东 ও 京 প্রথমে) |
| `tōkyō` | Kanji (default goal N5) | **`[]` (0টি)** | **`[東, 京, 行, 銀]`** |
| `とうきょう` | Kanji (default goal N5) | `[東, 行]` (京 বাদ) | **`[東, 京, 行]`** |
| `東京` | Kanji (default goal N5) | `[東, 行]` (京 বাদ) | **`[東, 京, 行]`** |
| `Tōkyō` (বড় হাত) | Kanji (default goal N5) | `[]` | **`[東, 京, 行, 銀]`** |
| `tokyo` | Words | 9টি, 東京 শীর্ষে নয় (আগে `下り, 上京...`) | **9টি — প্রথমেই `東京 (Tokyo)`** |
| `tōkyō` | Words | **`0টি`** | **9টি — প্রথমেই `東京 (Tokyo)`**, পরে `東京行き` |
| `とうきょう` | Words | 2টি (`東京`, `東京行き`) | 2টি (`東京`, `東京行き`) |
| `東京` | Words | 2টি (`東京`, `東京行き`) | 2টি (`東京`, `東京行き`) |
| `টোকিও` (বাংলা অর্থ) | Words | 8টি, 東京 শীর্ষে নয় (`下り, 上京...`) | **7টি — প্রথমেই `東京`** (পরে `上京...`) |
| `Tokyo` (English) | Words | 9টি, 東京 শীর্ষে নয় | 9টি — **প্রথমেই `東京`** |
| `পানি` (বাংলা) | Words | 69টি, প্রথমে `飲む, 会社, 戸` | **66টি — প্রথমে `水 (water)`**, তারপর `水道`, `水筒` |
| `water` (English) | Words | 30টি (`水` প্রথমে কাকতালীয়) | 30টি — প্রথমে `水 (water)`, তারপর `水道`, `水準` |
| `book` (English) | Words | 33টি (প্রথমে `ノート`) | 33টি — **প্রথমে `本 (book)`** |
| `I` / `i` (ছোট English) | Words | **7292টি** (substring শোরগোল) | **1টি — শুধু `私 (I, Me)`** |

**অতিরিক্ত যাচাই:**
- Words tier ক্রম (`tokyo`, `পানি`, `book`, `water`) monotonic (tier 0→1→2 কখনো উল্টে যায় না) — PASS।
- Kanji score ক্রম (`tokyo`, `tōkyō`, `গাছ`, `tree`) monotonic — PASS।
- `romajiToHiragana` আগে: `tōkyō→tky`, `tokyo→ときょ`, `ōsaka→さか`; পরে `tōkyō` কানা-হিসাব `とうきょう` হয়ে যায়।

## Build / যাচাই

- **Build:** `node scripts/build-data.js` সফল (Kanji 2377, Vocabulary 8325, Radicals 214)
- **Cache v111:** `index.html` (`?v=111`, 7টি) ও `sw.js` (`kanji-dark-v111`)
- **verify-ruby.js:** 3703 চেক, 0 mismatch — PASSED
- **মানব যাচাই দরকার:** ব্রাউজারে Kanji ও Words উভয় search box-এ `tokyo`/`tōkyō` ও বাংলা/English অর্থ লিখে ক্রম ও ছোট অক্ষরের ফল দেখে নিশ্চিত করুন।

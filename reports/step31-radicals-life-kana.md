# ধাপ-৩১: Radicals · Life track · Kana

- **Commit:** `72a5e78` (পুশ: auditor অনুমোদনের পর)
- **Cache v139:** `index.html` (`?v=139`, ৮টি) ও `sw.js` (`kanji-dark-v139`)
- **Script:** `scripts/apply-step31.js` — এক কমান্ডে apply

## ১. Radicals — ০-কাঞ্জি যাচাই ও #086 灬 অবস্থান
| গণনা | আগে → পরে |
|---|---|
| ০-কাঞ্জি র‍্যাডিক্যাল | **১২ → ৯** |
| ভাঙা কাঞ্জি লিংক | **০ → ০** (যাচাই: বাকি ৯টির কোনো কাঞ্জি JLPT ডেকেই নেই: `#114 禸 #179 韭 #191 鬥 #197 鹵 #204 黹 #205 黽 #206 鼎 #208 鼠 #214 龠`) |
| প্রমাণিত উপাদান-লিংক যোগ | **৬** — `#90 爿` (寝/将/壮), `#97 瓜` (孤/弧), `#193 鬲` (隔); `build-data.js`-এ component-glyph pass |
| `#086 火/灬` অবস্থান | `hen` → **`ashi`** (`data/radicals.json` + `BUSHU_POSITIONS`); `getRadicalPosition()`-এ `灬` → `ashi` override (নিচে) |

## ২. Life track — ভুল ফিল্টার ও ফাঁস নোট
| গণনা | আগে → পরে |
|---|---|
| `wordDomainMap` এন্ট্রি (`reference/life-domains.json`) | **৫০৩ → ৪৯৫** (−৮টা ভুল `hospital` ট্যাগ) |
| hospital `wordIds` | **৪২ → ৩৪** |
| কম্পাইলড Life `taggedWordsTotal` | **৬১৩ → ৬০৫**; hospital **৫৮ → ৫০**; মোট শব্দ **৬৩২ → ৬২৪** |
| কাঞ্জি লিংকের hospital ট্যাগ / ফাঁস নোট | **৫ → ০** (N3: 論文, 処理, 害, 損害; N4: 死, 不安) |

সরানো ৮টা ভুল শব্দ: `大好き`, `面白い`, `論文`, `処理`, `害`, `損害`, `不安`, `死` — এগুলোর «হাসপাতালে / স্বাস্থ্যে» নোটও মুছা হয়েছে।

## ৩. Kana — ছোট や ও stroke সংখ্যা
| বিষয় | আগে → পরে |
|---|---|
| যুক্তবর্ণে ছোট কানা | **৩৩/৩৩ সঠিক** (`きゃ` = き + ছোট `ゃ`, `キャ` = キ + ছোট `ャ`) — যাচাইকৃত, পরিবর্তন প্রয়োজন হয়নি |
| `startKanaQuiz()`-এ stroke | হার্ডকোডেড **`strokes: 2`** (সব কানার জন্য ভুল) → **বাদ**; `renderQuizActive()`-এ `strokes` না থাকলে stroke অংশ দেখানো হয় না |

**মানব যাচাই / সীমাবদ্ধতা:** রিপোতে কানার সঠিক stroke-সংখ্যার কোনো প্রামাণ্য উৎস নেই (AGENTS নিয়ম ১ অনুযায়ী অনুমান করে সংখ্যা বসানো হয়নি)। কানা stroke যোগ করতে হলে প্রথমে প্রামাণ্য উৎস সংগ্রহ করতে হবে। আপনি «১৪টা» বলেছিলেন, প্রকৃত সংখ্যা ছিল **১২** (এখন ৯); কোনো লিংক ভাঙা ছিল না।

## build / verify
- `node scripts/build-data.js` — সফল (Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214)
- `node scripts/verify-ruby.js` — ৩৭০৩ চেক, ০ mismatch — **PASSED**
- `node scripts/verify-build.js` — **`✓ ALL KANJITOMO CHECKS PASSED 100%`** (নতুন Step 31 চেকসহ)
- `Scripts/verify-build.js`-এ Life গণনা ও cache v139 প্রত্যাশা হালনাগাদ

**মানব যাচাই দরকার (auditor):** Radicals পেজে `#086` অবস্থান, Life-track হাসপাতাল শব্দ/বাক্য তালিকা, Kana কুইজে stroke লাইন অনুপস্থিতি। Builder লাইভ সাইট test করেনি।

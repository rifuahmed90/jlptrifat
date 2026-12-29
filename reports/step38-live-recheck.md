# Step 38 — পুনরায় লাইভ যাচাই (v147, ২০২৬-১২-২৮)

মালিকের অনুরোধে গতকালের (২০২৬-১২-২৭) লাইভ টেস্টে পাওয়া সমস্যাগুলো আবার যাচাই করা হয়েছে।
লাইভ সাইট: `https://rifuahmed90.github.io/jlptrifat/` — `styles.css?v=147`, `sw.js` → `kanji-dark-v147`।
**কোনো কোড/ডেটা বদলানো হয়নি; cache version বাড়ানো হয়নি; commit/push করা হয়নি।**

## ⚠️ আগে ভুল / অসঙ্গতি (নিয়ম ১৪)

### ১. «な-বিশেষণ» ফিল্টারের সংখ্যা রিপোর্টের সাথে মেলেনি
- `reports/step38-small-bugs.md`-এ লেখা: «উভয় ট্যাগের শব্দই (মোট `782`) ফিল্টারে আসে»।
- **লাইভ ফল:** চিপ একটাই দেখায় (ঠিক আছে), কিন্তু চিপে চাপ দিলে `#word-count`-এ আসে **`146 words`**, `782` নয়।

| মাপ | সংখ্যা |
|---|---|
| `js/data-vocab.js`-এ raw `na_adjective` + `adj-na` occurrence | `75 + 707 = 782` (শব্দ নয়, substring-count) |
| ওই দুই ট্যাগসহ **ইউনিক শব্দ** | `482` |
| বর্তমান `matchesWordPos()` ফিল্টারে আসা শব্দ | `146` |
| বাদ পড়া শব্দ (`482 − 146`) | `336` |

- **কারণ:** `js/views.js`-এর `matchesWordPos()` শুধু `;` দিয়ে `pos` ভাগ করে; কিন্তু compiled `WORD_LIST`-এ বহু POS `,` দিয়ে লেখা (যেমন `adj-na, n` = `156`টি, `n, adj-na` = `48`টি)। তাই whole-string `na_adjective` / `adj-na` ছাড়া বাকি সব মিস হয়।
- **সম্ভাব্য ফিক্স (অনুমোদনের অপেক্ষায়, এখনো প্রয়োগ করা হয়নি):** `matchesWordPos()`-এ `[;,]` দিয়ে ভাগ করে trim + `WORD_POS_ALIASES` প্রয়োগ; তারপর সংখ্যা `482` আসা উচিত। রিপোর্টের `782`-ও সংশোধন করতে হবে (সেটি ইউনিক শব্দের সংখ্যা নয়)।

### ২. ছোট কসমেটিক: ওভারফ্লো না থাকলেও chip fade
- `.scroll-hint-chips`-এ ডানপাশের fade mask সবসময় প্রয়োগ হয়। ডেস্কটপ `1280×800`-এ Browse-এর JLPT chip সারি `scrollWidth − clientWidth = 0` কিন্তু fade mask আছে। কার্যকরী সমস্যা নয়, চাইলে overscroll-নির্ভর class দিয়ে সীমিত করা যায়।

## ✅ যা যা ঠিক আছে (গতকালের সব ফিক্স)

| ধাপ / ফিক্স | যাচাইয়ের ফল |
|---|---|
| Step 36 · মোবাইল Home ক্রম | `home-next-card → home-stat-strip → hero-card → home-more-fold` ✅ |
| Step 36 · ডেস্কটপ Home (v145) | `display:block`, একই ক্রম, `overflowX = 0` ✅ |
| Step 36 · «শিখুন» ট্যাব sticky | `z-index 20`, `position: sticky`; sheet 400px স্ক্রল করার পর `elementFromPoint` → `.sheet-tab-btn.active` ✅ |
| Step 36 · যমজ কাঞ্জি | `話`-এর «বর্তমান» কার্ডে কাঞ্জি ১ বার + ৪টি আলাদা যমজ (`語 読 認 詩`) ✅ |
| Step 36 · কনসোল / overflow | ১৩টি ভিউতে `390×844` ও `1280×800` — সব `overflowX = 0`, কনসোল error `0` ✅ |
| Step 37 · Grammar furigana | `770` উদাহরণ, `badRuby = 0`; `20px` বেস / `line-height 43px`, `ruby-align:center`; স্ক্রিনশটে `私は学生です。`, `これは本です।` ঠিকভাবে অ্যালাইন ✅ (সাবধান: `body.kanji-size-large` থাকায় `rt` `13.5px !important`, `11.5px` নয় — তবে পড়তে ভালো) |
| Step 37 · N3 সার্চ ক্লিয়ার | `N3` → `学` খোঁজা (৪টি) → ক্লিয়ার/Exit search → `72/72` কার্ড `opacity 1`, `visibility` স্বাভাবিক ✅ |
| Step 37 · CSS টোকেন | লাইভ অডিট: `93 defined`, `3 missing` — সবগুলোর fallback আছে (`kc-delay`, `sk-delay`, `font-mono`); fallback-হীন `0` ✅ |
| Step 37 · «বাংলা অর্থ সামনে» | ফ্রন্টে «নদী» + «এই অর্থের কাঞ্জি ও উচ্চারণ মনে করুন», কাঞ্জি লিক নেই; রিভিলে `川` + On/Kun ✅ |
| Step 38 · Flashcard reveal | `390×844`-এ ৪টি rating বোতাম `y = 412–510px` (ভিউপোর্ট `844px`), এক স্ক্রিনে ফিট ✅ |
| Step 38 · Chip scroll hint | Browse JLPT/Topic, Words POS, Quiz category, Radicals — সব জায়গায় fade mask ও thin scrollbar সক্রিয় ✅ |
| Step 38 · TTS toast | লোডে toast নেই (`opacity 0`, খালি); «শুনুন» চাপলে «জাপানি ভয়েস পাওয়া যায়নি…» ১ বার আসে ✅ |
| Step 38 · «な-বিশেষণ» চিপ ডুপ্লিকেট | `2 → 1` ✅ (কিন্তু ফিল্টার সংখ্যা উপরে ভুল, ঠিক হয়নি) |
| Step 38 · Radicals স্ট্রোক | `1画`–`8画`, `9+画` (বাংলা `৯+画` নেই) ✅ |
| Step 38 · হোমে ডুপ্লিকেট streak | Home-এ topbar `.streak-pill` `display:none` (অন্য ৭টি ভিউতে `১` বার দেখায়) ✅ |
| Step 38 · Quiz toast ক্লিয়ার | `snackbar('TEST_TOAST')` → `setView('quiz')` → `.show` class সরানো ✅ |

## স্থানীয় যাচাই
- `node scripts/verify-ruby.js`: `3703` checked, `0` mismatches, `0` parentheses ruby — **PASSED**
- `node scripts/verify-build.js`: **ALL KANJITOMO CHECKS PASSED 100%!** (`cache147: true`)
- ডেটা/FSRS: কোনো পরিবর্তন নেই (Kanji `2376`, Vocabulary `8136`, Grammar `275`, Radicals `214`, FSRS weights `21`)।

## যাচাইয়ের স্ক্রিনশট (অস্থায়ী, workspace-এ রাখা হয়েছে)
- `tmp-live-flashcard-mobile.png`
- `tmp-live-grammar-mobile.png`, `tmp-live-grammar-ruby.png`
- `tmp-live-home-desktop.png`

## পরের কাজ (মালিকের সিদ্ধান্ত প্রয়োজন)
1. `matchesWordPos()`-এ `[;,]` ভাগ + alias ফিক্স করা হবে কি? (হ্যাঁ হলে Step 39 হিসেবে ছোট নমুনা/পরিবর্তন → build → cache v148 → verify → report → commit)
2. অওভারফ্লো-নির্ভর chip fade polish করতে হবে কি?
3. বাকি সব পয়েন্ট ঠিক আছে — auditor-এর চূড়ান্ত যাচাই বাকি।

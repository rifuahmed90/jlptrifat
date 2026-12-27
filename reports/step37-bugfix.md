# Step 37 — বাগ ফিক্স রিপোর্ট

## কী বদলেছে (কোনো ডেটা/FSRS বদলানো হয়নি)

1. **Grammar furigana ভুল অক্ষরে বসা (`css/styles.css`, `js/views.js`):**
   - `data/grammar.json`-এর ৭৭০টি উদাহরণই যাচাই করা হয়েছে: `badTag: 0, badBase: 0`।
   - `js/views.js`-এ Grammar উদাহরণ `<div style="font-size:15px;line-height:1.5">` বদলে `class="grammar-ex-jp"` করা হয়েছে।
   - `css/styles.css`-এ `.grammar-ex-jp` (`font-size: 20px; line-height: 2.15;`), `.grammar-ex-jp ruby` (`ruby-align: center; ruby-position: over; margin: 0 0.08em;`), ও `.grammar-ex-jp ruby rt` (`font-size: 11.5px !important; line-height: 1.1; letter-spacing: 0;`) যোগ করা হয়েছে — যাতে ফুরিগানা ও মূল কাঞ্জির অনুপাত ঠিক থাকে এবং `minFont11_5` নিয়মও বজায় থাকে।

2. **Library N3 search clear-এ কার্ড অদৃশ্য (`css/styles.css`, `js/views.js`):**
   - `css/styles.css`-এ `.kanji-card` থেকে `content-visibility: auto; contain-intrinsic-size: 96px;` সরানো হয়েছে (Chromium-এ `opacity: 0` অ্যানিমেশনের সাথে মিলে কার্ড অদৃশ্য আটকে যাওয়ার কারণ)।
   - `.kanji-card.kc-reveal`-এ `animation-fill-mode: both` এর বদলে `backwards` (`0.2s`) করা হয়েছে।
   - `js/views.js`-এ `renderKanjiGrid()`-এর শুরুতেই pending `kanjiHydrateTimer` ক্লিয়ার করার গার্ড যোগ করা হয়েছে, যাতে সার্চ ক্লিয়ারের পর পুরোনো টাইমার গ্রিড ওভাররাইট না করে।

3. **অনুপস্থিত CSS টোকেন যোগ ও পূর্ণ অডিট (`css/styles.css`):**
   - `:root`-এ যোগ করা হয়েছে: `--radius-xl: 20px`, `--radius-md: 16px`, `--bg-deep-rgb: 13, 16, 21`, `--text-1: var(--text)`, `--bg-soft: var(--surface-2)`।
   - পুরো `css/styles.css` ও `css/responsive.css` স্ক্যান ফলাফল:
     - আগে: `88` defined, `8` missing (`5` fallback-হীন, `3` fallback-সহ)।
     - পরে: `93` defined, `3` missing (`0` fallback-হীন; বাকি ৩টি fallback-সহ নিরাপদ: `--kc-delay` fallback `0ms`, `--sk-delay` fallback `0ms`, `--font-mono` fallback `monospace`)।

4. **«বাংলা অর্থ সামনে» টগল recall-এর সাথে সংযুক্ত (`js/views.js`, `scripts/verify-build.js`):**
   - `renderQuizActive()`-এ `frontIsMeaning` (`flashcardFrontMode === "meaning"`) এখন সত্যিই কাজ করে:
     - ফ্রন্টে বাংলা অর্থ ও `"এই অর্থের কাঞ্জি ও উচ্চারণ মনে করুন"` দেখায় (কাঞ্জি/রিডিং লিক করে না)।
     - উত্তর দেখানোর পর ব্যাকে কাঞ্জি (`flashcard-char`) দেখায়।
   - `scripts/verify-build.js`-এ Step 33 চেক আপডেট করা হয়েছে (`kanjiOnlyFront` ডিফল্ট `kanji` মোডে + নতুন `meaningFrontWired` চেক)।

5. **ক্যাশ ভার্সন v146 (`index.html`, `sw.js`, `scripts/verify-build.js`):**
   - `index.html`: সব `?v=145` → `?v=146`
   - `sw.js`: `kanji-dark-v145` → `kanji-dark-v146`
   - `scripts/verify-build.js`: হার্ডকোডেড `145` চেক → `146`

## সংখ্যা (আগে / পরে)
- Kanji: `2376` / `2376` (অপরিবর্তিত)
- Vocabulary: `8136` / `8136` (অপরিবর্তিত)
- Grammar: `275` / `275` (অপরিবর্তিত, `770` উদাহরণে `0` খারাপ ruby ট্যাগ)
- Radicals: `214` / `214` (অপরিবর্তিত)
- FSRS default weights: `21` / `21` (অপরিবর্তিত)
- CSS undefined vars (no fallback): `5` / `0`

## যাচাই ফলাফল
- `node scripts/build-data.js`: পাস (`js/data-core.js`, `js/data-kanji-extra.js`, `js/data-vocab.js`, `js/data-grammar.js`)
- `node scripts/verify-ruby.js`: পাস (`3703` checked, `0` mismatches, `0` parentheses ruby)
- `node scripts/verify-build.js`: পাস (`ALL KANJITOMO CHECKS PASSED 100%!`)
- CSS variable audit: `CSS_AUDIT_DEFINED: 93 MISSING_TOTAL: 3 MISSING_NO_FALLBACK: 0`

## লাইভ/হিউম্যান যাচাইয়ের জন্য নোট
- Grammar ট্যাবে `私は学生です。` ও `これは本です。` সহ দীর্ঘ উদাহরণ বাক্যে `<ruby>` অ্যালাইনমেন্ট দেখবেন।
- Library-তে `N3` ফিল্টার → সার্চ → ক্লিয়ার করে সব ৭২টি কার্ড দৃশ্যমান থাকে কিনা দেখবেন।
- Flashcards সেটআপে `«বাংলা অর্থ সামনে»` সিলেক্ট করে ফ্রন্টে বাংলা অর্থ ও উত্তরের পর ব্যাকে কাঞ্জি আসে কিনা দেখবেন।

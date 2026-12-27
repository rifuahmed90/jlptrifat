# Step 38 — ছোট বাগ ফিক্স রিপোর্ট

## কী বদলেছে (কোনো ডেটা/FSRS বদলানো হয়নি)

1. **Flashcard reveal-এর পর rating বোতাম এক স্ক্রিনে ফিট (`css/styles.css`):**
   - `.flashcard-box.revealed`-এর `min-height: 0` ও `padding: 16px 16px 14px` করা হয়েছে।
   - revealed অবস্থায় `.flashcard-char` (`52px`), `.flashcard-meaning` (`20px`), `.flashcard-readings` (`13px`, `padding: 6px 10px`) কমপ্যাক্ট করা হয়েছে।
   - `.flashcard-rate-row`-এ `margin-top: 10px; gap: 6px` ও বাটন `height: 44px` করা হয়েছে যাতে উত্তর ও ৪টি রেটিং বোতাম এক স্ক্রিনে দেখা যায়।

2. **Chip সারির ডানদিকে scroll hint (`css/styles.css`, `js/views.js`):**
   - ডান-প্রান্তের fade mask ও পাতলা scrollbar এখন `.view > .filter-block .chips.scroll-hint-chips`-এর পাশাপাশি `.scroll-hint-chips`, `.quiz-category-scroll`, ও `.bushu-filter-scroll`-এও প্রয়োগ করা হয়েছে।
   - Browse-এর JLPT/Topic chip সারি ও Words-এর Part of speech chip সারিতে `scroll-hint-chips` ক্লাস যোগ করা হয়েছে।

3. **TTS toast লোডে বন্ধ (`js/app.js`):**
   - পেজ লোডে `warnIfNoJapaneseVoice()`-এর স্বয়ংক্রিয় `snackbar(...)` সরানো হয়েছে।
   - ব্যবহারকারী নিজে অডিও চালাতে চাপলে (`speakJapanese` / `speakJapaneseSlow`) জাপানি ভয়েস না থাকলে তখনই কেবল একবার টোস্ট দেখাবে।

4. **Words POS-এ «な-বিশেষণ» ডুপ্লিকেট ফিক্স (`js/views.js`):**
   - ডেটা না বদলিয়েই `WORD_POS_ALIASES` (`na_adjective` + `adj-na`, `js/data-vocab.js`-এ যথাক্রমে `75` ও `707`টি) ও `PARTS_OF_SPEECH_CHIPS` যোগ করা হয়েছে।
   - ফলে `«な-বিশেষণ»` চিপ একবারই দেখায়, কিন্তু উভয় ট্যাগের শব্দই (মোট `782`) ফিল্টারে আসে।

5. **Radicals স্ট্রোক ফিল্টার সংখ্যা এক ভাষায় (`js/views.js`):**
   - `৯+画` পরিবর্তন করে `9+画` করা হয়েছে (`1画`–`8画`, `9+画` সব একই ফরম্যাটে)।

6. **হোমে ডুপ্লিকেট Streak সরানো (`js/app.js`, `css/styles.css`):**
   - `render()`-এ `document.body.dataset.view = viewName;` সেট করা হয়েছে।
   - `body[data-view="home"] .streak-pill { display: none; }` — হোমে `home-stat-strip`-এর «দিনের ধারা» একটাই দেখায়; অন্য সব পেজে topbar-এর streak pill থাকে।

7. **Quiz toast mode/view বদলালে মুছে ফেলা (`js/app.js`):**
   - `hideSnackbar()` হেল্পার যোগ করে `setView()`, `startQuiz()`, ও `case "quiz-mode"`-এ কল করা হয়েছে।

8. **ক্যাশ ভার্সন v147 (`index.html`, `sw.js`, `scripts/verify-build.js`):**
   - `index.html`: সব `?v=146` → `?v=147`
   - `sw.js`: `kanji-dark-v146` → `kanji-dark-v147`
   - `scripts/verify-build.js`: হার্ডকোডেড `146` → `147`

## সংখ্যা (আগে / পরে)
- Kanji: `2376` / `2376` (অপরিবর্তিত)
- Vocabulary: `8136` / `8136` (অপরিবর্তিত)
- Grammar: `275` / `275` (অপরিবর্তিত)
- Radicals: `214` / `214` (অপরিবর্তিত)
- FSRS default weights: `21` / `21` (অপরিবর্তিত)
- Words POS `«な-বিশেষণ»` চিপ সংখ্যা: `2` / `1`

## যাচাই ফলাফল
- `node scripts/build-data.js`: পাস
- `node scripts/verify-ruby.js`: পাস (`3703` checked, `0` mismatches, `0` parentheses ruby)
- `node scripts/verify-build.js`: পাস (`ALL KANJITOMO CHECKS PASSED 100%!`)

## লাইভ/হিউম্যান যাচাইয়ের জন্য নোট
- মোবাইল (`390×844`) ও ডেস্কটপে Flashcard reveal করার পর ৪টি rating বোতাম এক স্ক্রিনে দেখা যাচ্ছে কিনা।
- Browse, Words, Quiz ও Radicals-এর chip সারিতে ডানপাশে scroll fade ঠিকভাবে আসছে কিনা।
- পেজ লোডে কোনো TTS toast আসছে কিনা (শুধু স্পিকার চাপলেই আসা উচিত)।
- হোমে streak একবার, অন্য পেজে topbar-এ একবার দেখায় কিনা।

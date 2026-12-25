# ধাপ-১০: লাইভ টেস্টের ৫টি ছোট UI খুঁত + `上京` ডুপ্লিকেট শব্দ merge

- **Commit:** `94e9523` (push করা হয়নি; রিপোর্ট পরে `docs` commit-এ যোগ)
- **পরিবর্তিত ফাইল:** `css/styles.css`, `js/views.js`, `scripts/apply-step10-merge-ujoukyou.js` (নতুন, একবারই চালানো), `data/kanji_n3.json`, `data/kanji_n4.json`, `scripts/verify-build.js`, `index.html` + `sw.js` (cache v115), `js/data-core.js`, `js/data-vocab.js`
- **লাইভ টেস্ট:** করা হয়নি (AGENTS.md অনুযায়ী); সব যাচাই আসল ডেটা/কোড Node VM-এ চালিয়ে করা।

## ১. পাঁচটি খুঁতের কারণ ও সমাধান

| # | কারণ (ফাইল : লাইন) | কী বদলানো হলো |
|---|---|---|
| ১ | `js/views.js:1688-1691` `.results-meta`-র "Tap 🔊 to listen"; `css/styles.css:1094-1101`-এ `gap`/`flex-wrap`/`nowrap` না থাকায় সরু জায়গায় `#word-count`-এর পাশে ভেঙে যেত | `.results-meta`-তে `gap: 8px; flex-wrap: wrap;` + হিন্টে `.results-meta-hint { white-space: nowrap; flex: 0 0 auto; display: inline-flex; }` — জায়গা কমলে পুরো হিন্ট পরের লাইনে নামে, মাঝখানে ভাঙে না |
| ২ | `js/views.js:1669` Topic chips (১৯টি); `css/styles.css:1058-1069` `.chips`-এ `overflow-x:auto` + স্ক্রলবার সম্পূর্ণ লুকানো; `css/styles.css:5906-5910` `.filter-block .chips`-এ `padding:4px 0` → শেষ chip গোলাকার প্রান্তে কাটা, স্ক্রলের ইঙ্গিত নেই | Topic সারিতে `.scroll-hint-chips`: ডানে `padding-right: 28px` + হালকা right-edge fade (`mask-image`) + ৪px পাতলা স্ক্রলবার; পেজে horizontal overflow আসে না |
| ৩ | `js/views.js:1739-1768` ৭টি `.bushu-mini-pill`; `css/styles.css:3215-3219` `minmax(135px, 1fr)` + `css/styles.css:3252-3257` `.bushu-tag-text strong`-এ `nowrap; overflow:hidden; text-overflow:ellipsis` → "ওপর-বাম ঝোলা (Tare)" ইত্যাদি কাটা | Ellipsis সরিয়ে ২ লাইনে `white-space:normal; line-height:1.3; overflow-wrap:anywhere`, গ্রিড `minmax(140px, 1fr)`, pill-এ `align-items:flex-start` — ৩৬০px-এ ২ কলাম ফিট থাকে, কোনো লেবেল কাটা পড়ে না |
| ৪ | `data/kanji_n4.json:28815-28830` (`w_n4_0179`) ও `data/kanji_n3.json:53674-53686` (`w_n3_0739`) — একই `上京`-এর দুই এন্ট্রি; `scripts/build-data.js:26-44` `id` দিয়ে রাখায় দুটোই `VOCAB`-এ থাকত | নিচে §২ |
| ৫ | `js/app.js:5737-5742` search input-এ `body.search-focus-active` যোগ করে; `css/styles.css:5836-5840` সেই ক্লাসে `.bottom-nav` লুকিয়ে দিত (`translate(-50%,120%)`, `opacity:0`) | ওই hide rule সরানো হয়েছে; `.app-shell`-এর আগের `padding-bottom: calc(96px + var(--safe-bottom))` (`styles.css:152`) থাকায় ফলাফলের শেষ কার্ডও nav দিয়ে ঢাকা পড়ে না; ডেস্কটপ sidebar-এর ভুল translate-ও ঠিক হয়েছে |

## ২. `上京` merge (ডেটা হারানোর পরীক্ষা)

একটি Node স্ক্রিপ্ট `scripts/apply-step10-merge-ujoukyou.js` **এক কমান্ডে** (`node scripts/apply-step10-merge-ujoukyou.js`) চালানো হয়েছে। স্ক্রিপ্ট আগে যাচাই করেছে: দুই এন্ট্রির `word`, `reading`, `romaji`, `word_ruby`, `tts`, `jlpt` হুবহু একই; `w_n3_0739` কোনো কাঞ্জির `vocabulary` লিংকে নেই; দুই ফাইলই আগে থেকেই exact 2-space JSON (ট্রেইলিং নিউলাইন ছাড়া) → তাই অন্য কোনো ফিল্ড বা ফরম্যাট বদলায়নি।

`w_n3_0739` সরিয়ে **`w_n4_0179` রাখা হয়েছে** (কারণ `k_n4_0061` 上-এর লিংক + `situation_tags: ["travel"]`, `situation_bn` এতে আছে)। `w_n3_0739`-এর প্রতিটি ভিন্ন মান `; ` দিয়ে যোগ করা হয়েছে — কোনো অর্থ/তথ্য হারানো যায়নি:

| ফিল্ড | আগে (`w_n4_0179`) | পরে |
|---|---|---|
| `meaning_bn` | `টোকিওতে যাওয়া` | `টোকিওতে যাওয়া; টোকিও যাওয়া (রাজধানীতে যাওয়া)` |
| `meaning_en` | `Going To Tokyo` | `Going To Tokyo; proceeding to the capital (Tokyo)` |
| `type` | `On` | `On; n` |
| `part_of_speech` | `noun` | `noun; n, vs, vi` |

`js/views.js:1593`-এ `pos` ফিল্টার এখন `;`-দ্বারা আলাদা টোকেনে মিল করে, এবং `wordListMarkup()` ট্যাগে প্রথম টোকেন (`বিশেষ্য`) দেখায় — তাই merged এন্ট্রি `noun` ফিল্টারেও আগের মতোই আসে।

**আগে → পরে গণনা:**

| হিসাব | আগে (v114) | পরে (v115) |
|---|---|---|
| `VOCAB` / `WORD_LIST` / `DATA_META.words` | 8,325 | **8,324** |
| `kanji_n3.json` vocabulary | 1,659 | **1,658** |
| `kanji_n4.json` vocabulary | 1,180 | 1,180 (১ এন্ট্রির ৪ ফিল্ড আপডেট) |
| ইউনিক শব্দ / ডুপ্লিকেট শব্দ-গ্রুপ | 7,906 / 399 | 7,906 / **398** |
| কাঞ্জি / ব্যাকরণ / র‍্যাডিকেল / উদাহরণ বাক্য | 2,377 / 275 / 214 / 3,703 | অপরিবর্তিত |

**Search প্রভাব (ধাপ-৭ গাইডলাইন অক্ষত):** Kanji search-এর ১৩টি কোয়েরি অপরিবর্তিত। Words-এ `tokyo` ৯→**৮**, `tōkyō` ৯→**৮**, `Tōkyō` ৯→**৮**, `টোকিও` ৭→**৬** (প্রতিটিতে ঠিক একটা `上京` কমেছে); বাকি কোয়েরি অপরিবর্তিত। `index.html`-এর About ডায়ালগে `৮,৩২৫ শব্দ` → `৮,৩২৪ শব্দ` করা হয়েছে।

**বাকি ৩৯৮টি ডুপ্লিকেট শব্দ-গ্রুপ ধাপ-১১-এর জন্য রাখা হয়েছে** — সেখানে প্রথমে পুরো তালিকা ও merge নিয়ম দিয়ে অনুমোদন নেওয়া হবে।

## ৩. Service Worker ও Build / যাচাই

- **`sw.js`:** `CACHE_NAME = 'kanji-dark-v115'`; ৫টি precache entry `?v=115`। `index.html`-এ ৮টি `?v=115`। loader `document.currentScript.src` থেকে স্বয়ংক্রিয়ভাবে `?v=115` ব্যবহার করে।
- **`node scripts/apply-step10-merge-ujoukyou.js`** ✓ (একবার চালানো)
- **`node scripts/build-data.js`** ✓ (Kanji 2377, Vocabulary 8324, Grammar 275, Radicals 214, Examples 3703)
- **`node scripts/verify-ruby.js`** ✓ 3703 checked, 0 mismatch, 0 parentheses ruby
- **`node scripts/verify-build.js`** ✓ ২০টি চেক পাস (নতুন চেক ২০: 上京 ১টি, `w_n3_0739` অনুপস্থিত, বাংলা/ইংরেজি/POS সব মান সংরক্ষিত, `noun` ফিল্টারে 上京 আছে, CSSfix মার্কারসহ); ১৩+১৩ search parity ০ মিসম্যাচ; core-only/failure/retry অবস্থা অক্ষত।
- **মানব যাচাই দরকার:** ৩২০–৩৬০px মোবাইলে Words হিন্ট, Topic chips-এর fade/s্ক্রল, Radical position-guide লেবেল, Kanji search চলাকালে নিচের nav দৃশ্যমানতা; Words-এ `上京` একবার আসছে কি না ও তার বাংলা/ইংরেজি অর্থ দুটোই দেখা যাচ্ছে কি না; অফলাইনে v115 ক্যাশে সব ঠিক আছে কি না।

**পরের ধাপ:** অনুমোদনের পর `master → main` push; তারপর ধাপ-১১ (বাকি ৩৯৮ ডুপ্লিকেট গ্রুপ) — আগে পুরো তালিকা ও merge নিয়ম জানিয়ে অনুমোদন নেব।

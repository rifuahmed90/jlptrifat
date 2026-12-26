# ধাপ-২৮: Words ডেটা সংশোধন — প্রয়োগ রিপোর্ট

- **অনুমোদন:** নমুনা রিপোর্ট `reports/step28-words-fix-sample.md` (commit `22dd77a`) — ৫টি সিদ্ধান্তই মালিক অনুমোদন করেছেন।
- **এক স্ক্রিপ্ট, এক কমান্ড:** `node scripts/apply-step28-words-fix.js` — সব preflight যাচাই পাসের পর এক পাসে প্রয়োগ; আগে/পরের গণনা নিচে।
- **Cache:** `v136` → `v137` (`index.html` ৮টি, `sw.js` ১টি, `scripts/verify-build.js`-এর ৩টি প্রত্যাশা)।
- **পুশ:** `git push origin master:main` — মালিকের নির্দেশে সম্পন্ন (নিচে commit hash)।

---

## ১. কী বদলানো হলো

### (ক) POS — ১৯টি ভুল + ১৩৭টি খালি = ১৫৬টি
- **১৯টি ভুল:** `adj-pn` ৭ (あの, この, その, どの, こんな, 大きな, 小さな), `conj` ৪ (しかし, じゃ, そうして, でも), `prt` ২ (など, より), `adj-na` ১ (いかが), `noun` ৪ (国際, 最初, パート, グランド), `adv` ১ (せめて)।
- **১৩৭টি খালি** (N4 ১২৬, N2 ৫, N1 ৬): noun ৯১ · conj ৭ · adverb ৭ · phrase ৭ · na_adjective ৫ · adj-pn ৪ · verb ৪ · proper_noun ৪ · pronoun ৩ · counter ৩ · `n` ১ (悪口, সহোদর-মিল) · suffix ১ (ちゃん)।
- **UI-তে নতুন POS-এর বাংলা নাম** (`data/kanji_n5.json` → `taxonomy.part_of_speech` এবং `js/views.js` fallback):
  - `adj-pn` → নির্দেশক (বিশেষ্যের আগে)
  - `conj` → সংযোজক
  - `prt` → অব্যয় / পার্টিকেল
  - `adj-na` → な-বিশেষণ
  - `suffix` → প্রত্যয়
  - মোট POS লেবেল ১০ → ১৫; নতুন কোডগুলো এখন Words ফিল্টার চিপ ও শব্দ-কার্ডে বাংলা নামেই দেখাবে।

### (খ) অর্থ — ৩১টি ইংরেজি + ৮টি বাংলা
- **৩১টি আবর্জনা `meaning_en`** পরিষ্কার (অনুমোদিত তালিকা হুবহু): `カード` "card, curd" → `card` · `グラス` → `glass` · `ロケット` → `rocket` · `ダム` "dumb" → `dam` · `せっけん` "economy" → `soap` · `せめて` "offense, method of attack" → `at least` · `拡張` থেকে `escape (ESC)` বাদ · `グラン্ড/グランド`-এর `grand`, `(electrical) ground` রাখা ইত্যাদি।
- **৮টি `meaning_bn`**: অনুমোদিত তালিকার ৭টি দূষিত বাংলা (ライター → লাইটার, クラブ → ক্লাব, ホール → হল, バン → ভ্যান (গাড়ি), ボール → বল (খেলার), ビル → ভবন, あんまり → খুব একটা না, তেমন না) **+** ৩১টি আবর্জনা গ্রুপের `せっけん` (মিতব্যয়িতা / সাশ্রয় → সাবান)। সবগুলোই নমুনা টেবিলে দেখানো হয়েছে।

### (গ) `kanji_form` — ২১৬টি কানা-শব্দে তথ্য হিসেবে
- `word` (প্রচলিত কানা রূপ) **অপরিবর্তিত**; `reading`, `meaning_bn`, `meaning_en`, `word_ruby`, `tts` অপরিবর্তিত।
- লেভেল: N5 ৬৩ · N4 ৫২ · N3 ৩৯ · N2 ৫৮ · N1 ৪ = **২১৬**; একাধিক রূপে ` / ` (যেমন うち → `家 / 内`)।
- `scripts/build-data.js` এখন `kanji_form` থাকলে `kanjiForm` হিসেবে `js/data-vocab.js`-এ পাঠায় (শুধু ২১৬টি এন্ট্রিতে; বাকিদের ফিল্ড যোগ হয়নি)।
- `js/views.js` → `wordListMarkup()` শব্দের পাশে `<span class="word-kanji" title="কাঞ্জি রূপ">(…)</span>` দেখায়; পুরনো ডেটায় ফিল্ড না থাকলে কিছুই দেখাবে না (backward-safe)।

---

## ২. আগে / পরের গণনা

| বিষয় | আগে | পরে |
|---|---:|---:|
| POS ভুল (নির্দিষ্ট ১৯ আইডি পুরনো মানে) | ১৯ | **০** |
| POS খালি | ১৩৭ (N4 ১২৬, N2 ৫, N1 ৬) | **০** |
| মোট `part_of_speech` পরিবর্তন | — | **১৫৬** |
| আবর্জনা `meaning_en` | ৩১ | **০** |
| দূষিত/ভুল `meaning_bn` | ৮ | **০** |
| `kanji_form` ফিল্ডযুক্ত শব্দ | ০ | **২১৬** |
| `TAXONOMY.partsOfSpeech` কোড | ১০ | **১৫** |
| মোট VOCAB (build) | ৮,১৩৬ | **৮,১৩৬** |
| Cache | v136 | **v137** |

**সোর্স JSON ফিল্ড-ভিত্তিক অডিট** (`git show HEAD` বনাম বর্তমান, ৫টি `data/kanji_*.json`):
`kanji_form` ২১৬ · `part_of_speech` ১৫৬ · `meaning_en` ৩১ · `meaning_bn` ৮ · `taxonomy` ১ — **এ ছাড়া কোনো ফিল্ড বদলায়নি**; vocabulary সংখ্যা অপরিবর্তিত।

---

## ৩. Build ও Verify

| ধাপ | ফল |
|---|---|
| `node scripts/apply-step28-words-fix.js` | PASS (preflight + postflight সবগুলো মিলেছে) |
| `node scripts/build-data.js` | PASS — Kanji ২,৩৭৬ · Vocabulary ৮,১৩৬ · Grammar ২৭৫ · Radicals ২১৪ |
| `node scripts/verify-ruby.js` | PASS — checked ৩,৭০৩, mismatches ০ |
| `node scripts/verify-build.js` | PASS — `✓ ALL KANJITOMO CHECKS PASSED 100%` (cache137: true ×৩) |

অতিরিক্ত যাচাই: compiled `js/data-vocab.js`-এ `kanjiForm` ২১৬টি; `あさって` → `明後日` · `せっけん` → `石鹸` / `soap` / `সাবান` · `あの` → `adj-pn` / "নির্দেশক (বিশেষ্যের আগে)"; `wordListMarkup()` থেকে `word-kanji` span ও বাংলা POS লেবেল নিশ্চিত।

---

## ৪. পরিবর্তিত ফাইল

- `scripts/apply-step28-words-fix.js` (নতুন, এক-কমান্ড প্রয়োগ স্ক্রিপ্ট)
- `data/kanji_n5.json`, `data/kanji_n4.json`, `data/kanji_n3.json`, `data/kanji_n2.json`, `data/kanji_n1.json`
- `js/views.js`, `scripts/build-data.js`, `js/data-core.js`, `js/data-vocab.js`
- `index.html`, `sw.js`, `scripts/verify-build.js`

---

## ৫. মানুষ/auditor যাচাই বাকি

1. **লাইভ সাইট:** শব্দ-কার্ডে `(কাঞ্জি রূপ)` ও নতুন POS বাংলা লেবেল, এবং Words POS ফিল্টার চিপগুলো লাইভে ঠিকমতো দেখাচ্ছে কি।
2. **এই ধাপে করা হয়নি (পরের ধাপ):** n5↔n4 ডুপ্লিকেট `id` ২৩০টি; ২১৬টির মধ্যে ২৪টির কাঞ্জি রূপ ডেটায় অন্য এন্ট্রি হিসেবে আগেই আছে; ১৮ জোড়ায় একই reading-এ কানা ও কাঞ্জি এন্ট্রি আলাদা আছে (merge সিদ্ধান্ত বাকি)।
3. **পূর্ব-বিদ্যমান:** ডেটায় JMdict-স্টাইল POS কোড (`n`, `adv`, `exp` ইত্যাদি) আছে, যেগুলোর বাংলা নাম `TAXONOMY`-তে নেই — এই ধাপের তালিকার বাইরে, অপরিবর্তিত।

---

## ৬. Commit

- প্রয়োগ ও রিপোর্ট commit: `e41925e`
- রিপোর্টে commit hash যোগ: `PLACEHOLDER_HASH_COMMIT`
- Push: `git push origin master:main`

# ধাপ-৩৫: Dialog dedupe · Home একটাই প্রথম পথ · কাঞ্জি শিটের ৩ ট্যাব

- **Commit:** `c2e1935` (পুশ: `git push origin master:main`)
- **Cache v143:** `index.html` (`?v=143`, ৮টি) ও `sw.js` (`kanji-dark-v143`)
- **ফাইল:** `index.html`, `sw.js`, `css/styles.css`, `js/views.js`, `js/app.js`, `js/data-core.js` (build timestamp), `scripts/verify-build.js`

## ১. `progress-import-dialog` ডুপ্লিকেট ৪ → ১
`index.html`-এ একই `id="progress-import-dialog"` ৪ বার ছিল; ৩টি ডুপ্লিকেট ব্লক মুছে ১টিই রাখা হয়েছে। ইমপোর্টের `getElementById` ও মার্জ নিয়ম অপরিবর্তিত।

| মাপ | আগে | পরে |
|---|---|---|
| `id="progress-import-dialog"` | ৪ | ১ |

## ২. Home: সবার আগে বড় «আজকের রিভিশন · N due» বোতাম
`renderHome()`-এর একদম প্রথম ব্লক `homeNextActionMarkup()`:
- **due > 0:** `data-action="start-srs-review"` সহ বড় বোতাম «আজকের রিভিশন · N due» (পুরোনো FSRS কিউই ব্যবহার করে; FSRS ওয়েট/ফর্মুলা অটুট)।
- **due = ০:** «নতুন ৩টি শিখুন» (`data-action="start-new-lesson"`, প্রথম unlearned কাঞ্জি শিট খোলে; কোনো SRS গ্রেড নয়)।
- বাকি সব কার্ড (অ্যাকাউন্ট বার, হিরো, স্ট্যাট, সাপ্তাহিক দুর্বল বিন্দু, SRS ড্যাশবোর্ড, Life track, প্রগ্রেস রিং, Up next, Levels) একটি বন্ধ `<details class="home-more-fold">`-এর ভেতরে ভাঁজা; summary «আরও দেখুন · অগ্রগতি, আজকের কাঞ্জি ও টুলস»।
- **অটো-বদলানো hero বন্ধ:** `heroAutoRotate` ডিফল্ট `false`, hero-র `Auto · অন/অফ` টগল বোতাম সরানো (ম্যানুয়াল «বদলান» রইল)। `setupHeroAutoRotate()` এখন কোনো টাইমার চালু করে না।

| মাপ | আগে | পরে |
|---|---|---|
| `heroAutoRotate` ডিফল্ট | `true` | `false` |
| `data-action="toggle-hero-auto"` বোতাম | ১ | ০ |
| Home-এ প্রথম বড় CTA | ০ | ১ (due-নির্ভর) |
| ভাঁজা `<details>` | ০ | ১ |
| Home `<section>` (ভাঁজের ভেতরসহ) | ৫ | ৭ |

## ৩. Kanji detail: ৩ ট্যাব + pitch শব্দের পাশে
`sheetMarkup(k)`-এর হিরোর নিচে `role="tablist"` সহ **«মূল» / «শিখুন» / «তথ্য»** ট্যাব এবং `data-sheet-panel` প্যানেল যুক্ত (ডিফল্ট «মূল»; `sheetTab` দিয়ে refresh-এ সক্রিয় ট্যাব টিকে থাকে, নতুন কাঞ্জি খুললে «মূল»-এ ফেরে):

| ট্যাব | বিষয়বস্তু |
|---|---|
| **মূল** | অর্থ ও প্রধান পাঠ (সাধারণ হিরো), **১টি প্রধান শব্দ** (পিচসহ), **১টি উদাহরণ বাক্য**, `usageBn`, SRS স্ট্যাটাস কার্ড |
| **শিখুন** | স্ট্রোক অ্যানিমেশন/বড় বোর্ড, ভিউ সুইচার, ভিজ্যুয়াল মেমোরি সূত্র ও গল্প, ব্যক্তিগত নোট, র‍্যাডিক্যাল ও তার পরিবার, Memory story |
| **তথ্য** | সব উচ্চারণ (On/Kun), reading-tip, ধ্বনি-সংকেত/সাউন্ড ফ্যামিলি, যমজ কাঞ্জি, okurigana বনাম jukugo, derived family, সব বাক্য, সব শব্দ |

- **Pitch শব্দের পাশে:** `vocabRowMarkup(v, k)` হেল্পারে `pitchAccentMarkup(v)` রাখা হয়েছে; «মূল»-এর ১ শব্দ, «তথ্য»-র সব শব্দ এবং word-builder-এর ওকুরিগানা/জুগোকু শব্দের পাশে পিচ দেখায়।
- স্ট্রোক ভিউয়ার (`initStrokeViewer`) শুধু «শিখুন» ট্যাব দেখা থাকলে চালু হয়, ফলে লুকোনো ক্যানভারের সাইজ সমস্যা হয় না।
- পুরোনো সব `data-action` ও SRS/কুইজ পথ অপরিবর্তিত; কোনো ডেটা বা FSRS ফিল্ড বদলানো হয়নি।

| মাপ | আগে | পরে |
|---|---|---|
| `data-action="sheet-tab"` বোতাম | ০ | ৩ |
| `data-sheet-panel` প্যানেল র‍্যাপার | ০ | ৯ (মূল ৩, শিখুন ৩, তথ্য ৩; ডিফল্ট ৬ hidden) |
| `pitchAccentMarkup(v)` কল সাইট | ১ | ৩ |

## ৪. build / verify
- `node scripts/build-data.js` — সফল: Kanji **২৩৭৬** (Level 80, Level 167, N3 386, N2 398, N1 1345), Vocabulary **৮১৩৬**, Grammar **২৭৫**, Radicals **২১৪**, Kanji examples **৩৭০৩**; `js/data-core.js`-এ শুধু `generated` timestamp বদলেছে।
- `node scripts/verify-ruby.js` — **৩৭০৩** চেক, **০** mismatch, **PASSED**।
- `node scripts/verify-build.js` — **✓ ALL KANJITOMO CHECKS PASSED 100%!** নতুন «32. Step 35 Layers Check»-এ ১২টি চেক (CTA ক্রম, due/নতুন ফলব্যাক, ৩ ট্যাব, ৩ প্যানেল, মূল/শিখুন/তথ্য বিষয়বস্তু, pitch, অটো বন্ধ, dialog=১, cache v143) সব `true`। পুরোনো ক্যাশ চেক v142→v143 করা হয়েছে।
- `node --check js/views.js`, `node --check js/app.js` — সফল; ৬টি কাঞ্জি শিটে `<div>` ট্যাগ ব্যালেন্স (যেমন 休: ১৫৫/১৫৫) ও Home ট্যাগ ব্যালেন্স যাচাইকৃত।

## ৫. মানব যাচাই দরকার (auditor)
- লাইভ সাইটে Home-এর বড় বোতাম, due=০ অবস্থায় «নতুন ৩টি শিখুন», ভাঁজা অংশ খোলার আচরণ।
- কাঞ্জি শিটে ৩ ট্যাব বদল, «শিখুন»-এ স্ট্রোক অ্যানিমেশন/লেখার বোর্ড, নোট সেভ বা প্রিয় করার পর সক্রিয় ট্যাব টিকে থাকা।
- পুরোনো saved state (localStorage/Firebase) লোড ও ইমপোর্ট ডায়ালগ একবারই খোলা।
- মোবাইলে কোনো অনুভূমিক overflow নেই।

বিল্ডার লাইভ সাইট test করেনি।

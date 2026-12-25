# রিপোর্ট সূচি (INDEX)

মোট রিপোর্ট: **১৯টি** (কালানুক্রমিক সাজানো: ২০২৬-১২-২৪ থেকে ২০২৬-১২-২৫)।

| ক্রম | তারিখ | ধাপ | রিপোর্ট | কী করা হয়েছে |
|---:|---|---|---|---|
| ১ | 2026-12-24 | পূর্ববর্তী (N3 অর্থ ঠিক) | [n3-meaning-fix.md](n3-meaning-fix.md) | `data/kanji_n3.json`-এ ৩৭টি কাঞ্জি ও ৩২৯টি শব্দের (মোট ৩৬৬টি) বাংলা অর্থ ও `meaning_display` হালনাগাদ করা হয়েছে (`v101`)। |
| ২ | 2026-12-25 | ব্যাচ-১ | [batch1-stories.md](batch1-stories.md) | N3-এর প্রথম ১০০টি কাঞ্জির (`k_n3_0012`–`k_n3_0214`) `story_bn` ও `components` আপডেট; টেমপ্লেট গল্প ২৭২ → ১৭২ (`v102`)। |
| ৩ | 2026-12-25 | ব্যাচ-২ | [batch2-stories.md](batch2-stories.md) | N3-এর পরের ১০০টি কাঞ্জির (`k_n3_0215`–`k_n3_0315`) `story_bn` ও `components` আপডেট; টেমপ্লেট গল্প ১৭২ → ৭২ (`v104`)। |
| ৪ | 2026-12-25 | ব্যাচ-৩ | [batch3-stories.md](batch3-stories.md) | N3-এর বাকি ৭২টি কাঞ্জির (`k_n3_0316`–`k_n3_0387`) `story_bn` ও `components` আপডেট; টেমপ্লেট গল্প ৭২ → ০ (`v105`)। |
| ৫ | 2026-12-25 | ধাপ-২ | [step2-n3-completeness.md](step2-n3-completeness.md) | N3 কাঞ্জির `on_romaji`/`kun_romaji`, ৬২৬টি শব্দের `word_ruby` এবং ৬৫৬+৫৮টি উদাহরণ বাক্যের `reading` সম্পূর্ণ করা হয়েছে। |
| ৬ | 2026-12-25 | ধাপ-৩ | [step3-fsrs.md](step3-fsrs.md) | FSRS-6-এর তিনটি ঘাটতি ঠিক: auto-tuned ওজন স্থায়ী সেভ, due review-এ ৪ বোতাম ও interval preview, এবং প্রতি সেশনে বারবার Again = একটাই lapse। |
| ৭ | 2026-12-25 | ধাপ-৪ | [step4-radicals.md](step4-radicals.md) | ২১৪টি র‍্যাডিকেলের (`data/radicals.json`) `strokes`, `reading`, `romaji`, `meaning_bn`, `meaning_en` ও `position` সম্পূর্ণ এবং ভুল চীনা variant বাদ (`v108`)। |
| ৮ | 2026-12-25 | ধাপ-৫ | [step5-sound-family.md](step5-sound-family.md) | sound family থেকে ভুল `音` পরিবার ও অনুপস্থিত `叛` বাদ দিয়ে ৪২টি পরিবার ও ২১৭টি কাঞ্জিতে নরম `tipBn` ও সঠিক ব্যতিক্রম সংখ্যা বসানো হয়েছে (`v109`)। |
| ৯ | 2026-12-25 | ধাপ-৬ | [step6-twin-quiz.md](step6-twin-quiz.md) | ১৩৫টি twin দলে আসল partner distractor নিশ্চিত, উত্তর-পরবর্তী পার্থক্য feedback, এবং ডেটা থেকে সঠিক `level`/`levels[]` বসানো হয়েছে (`v110`)। |
| ১০ | 2026-12-25 | ধাপ-৭ | [step7-search.md](step7-search.md) | Search-এ macron fold (`tōkyō` → `とうきょう`), goal-level সীমা শিথিল, হুবহু → শুরুতে → মাঝখানে ক্রম এবং ছোট English কোয়েরি ফিল্টার ঠিক (`v111`)। |
| ১১ | 2026-12-25 | ধাপ-৮ | [step8-quiz-leak-mock-cutoff.md](step8-quiz-leak-mock-cutoff.md) | কুইজের উত্তর ফাঁস (`promptEn`) বন্ধ, অবৈধ কানা/গঠন-অমিল distractor ঠিক, এবং mock পরীক্ষার ভুয়া `/60` cutoff বাদ দিয়ে আসল স্কোর ও সেকশন ভাঙতি দেখানো (`v112`)। |
| ১২ | 2026-12-25 | ধাপ-৯(ক) | [step9-data-split-a.md](step9-data-split-a.md) | ১১ MB মনোলিথ `js/data.js` ভেঙে `data-core.js` (৪.৯৭ MB) ও lazy `data-kanji-extra.js` (৬.১৯ MB) করা হয়েছে (`v113`)। |
| ১৩ | 2026-12-25 | ধাপ-৯(খ) | [step9-data-split-b.md](step9-data-split-b.md) | `VOCAB` ও `GRAMMAR` আলাদা on-demand chunk (`data-vocab.js`, `data-grammar.js`) করে প্রথম লোডের `data-core.js` ১.৪১ MB-তে নামানো হয়েছে (`v114`)। |
| ১৪ | 2026-12-25 | ধাপ-১০ | [step10-ui-fixes.md](step10-ui-fixes.md) | লাইভ টেস্টের ৫টি ছোট UI খুঁত (results-meta, topic chips স্ক্রল ইঙ্গিত, bushu লেবেল, search focus-এ bottom-nav) ঠিক ও `上京` ডুপ্লিকেট merge (`v115`)। |
| ১৫ | 2026-12-25 | ধাপ-১১ | [step11-duplicate-words.md](step11-duplicate-words.md) | ২৮২টি ডুপ্লিকেট শব্দ merge করে effective `VOCAB` ৮,৩২৪ → ৮,০৩০ করা হয়েছে; ১১৬টি homograph অক্ষত ও ০টি ভাঙা কাঞ্জি লিংক (`v116`)। |
| ১৬ | 2026-12-25 | ধাপ-১২ | [step12-primary-reading.md](step12-primary-reading.md) | শব্দ ও উদাহরণ-বাক্যের প্রমাণের ভিত্তিতে ১,৩৬৬টি কাঞ্জির `primaryReading` নির্ধারণ ও Browse/Detail UI-তে দেখানো হয়েছে (`v117`)। |
| ১৭ | 2026-12-25 | ধাপ-১৩ | [step13-pitch-accent.md](step13-pitch-accent.md) | UniDic 2.1.2 (BSD 3-Clause) থেকে হুবহু মিলে ৭,১৫৮টি শব্দে (৮৯.১%) `pitchAccent`, উঁচু-নিচু দাগ ও সেটিংস টগল যোগ করা হয়েছে (`v118`)। |
| ১৮ | 2026-12-25 | ধাপ-১৪(ক) | [step14-life-track.md](step14-life-track.md) | বিদ্যমান ডেটা ট্যাগ করে ৭ ক্ষেত্রের Life track (৫০৪ শব্দ, ৫২৮ বাক্য) ও ক্ষেত্রভিত্তিক FSRS রিভিশন ভিউ যোগ করা হয়েছে (`v119`)। |
| ১৯ | 2026-12-25 | ধাপ-১৫ | [step15-life-words.md](step15-life-words.md) | JMdict (CC BY-SA 4.0) থেকে ১১০টি নতুন শব্দ ও ruby-যাচাইকৃত বাক্য Life track-এ যোগ (`VOCAB` ৮,০৩০ → ৮,১৪০, উদাহরণ ৩,৭০৩ → ৩,৮১৩, `v120`)। |

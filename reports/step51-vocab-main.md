# Step 51: vocabulary «তথ্য» থেকে «মূল» ট্যাবে

**Date**: 2026-12-31
**Cache**: v159 → v160
**Scope**: শুধু `js/views.js`-এর শিট ট্যাব ইনলাইন কনটেন্ট। **Data/FSRS/progress/palette token কোথাও হাত দেওয়া হয়নি; live test করা হয়নি।**
**আগে**: Step 50 (`aa0bc1b`) `git push origin master:main` করে `main`-এ পৌঁছানো হয়েছে (`7955fec..aa0bc1b`)।

## কী বদলেছে

### 1. মূল ট্যাবের ক্রম (`js/views.js`)
`প্রধান শব্দ · ১টি` → `উদাহরণ বাক্য · ১টি` → **`সব শব্দ · Nটি`** (নতুন `all-vocab-panel`)।
- নতুন সেকশনে `vocab.map((v) => vocabRowMarkup(v, k)).join("")` দিয়ে সব শব্দ সরাসরি `.vocab-list`-এ দেখানো হয় — **কোনো `<details>` / collapse নেই**।
- কার্ডের চেহারা/রঙ/spacing অপরিবর্তিত: একই `.detail-panel`, `.panel-head`, `.vocab-list`, `vocabRowMarkup()` ব্যবহার।

### 2. তথ্য ট্যাব থেকে vocabulary সরানো
- পুরনো `Vocabulary · N words` সেকশন ও `<details class="more-vocab" open>` সম্পূর্ণ সরানো হয়েছে।
- `!vocab.length && k.example` fallback `example-card`-ও সরানো হয়েছে → একই শব্দ আর দুই ট্যাবে দেখাবে না।
- তথ্যে এখন আছে: `advanced-readings` (খোলা), `sound-clue-panel`, `sheet-lookalike-panel`, `okurigana-panel`, `derived-family-panel` (শিখুন), এবং **সব উদাহরণ বাক্য** (`Example sentences`)।

> নোট: তথ্য ট্যাবের `okurigana-panel` একটি ভিন্ন পেডাগজিকাল তুলনা (ওকুরিগানা বনাম জুকugo শব্দ), ভোকাবুলারি তালিকা নয় — সেটি অপরিবর্তিত রাখা হয়েছে।

## Count before / after

| আইটেম | আগে | পরে |
|---|---|---|
| মূল ট্যাবে vocabulary সেকশন | ১টি (প্রধান শব্দ) | ২টি (প্রধান শব্দ + সব শব্দ, খোলা) |
| মূল ট্যাবে `<details>` | ০ | ০ |
| তথ্য ট্যাবে vocabulary সেকশন | ১টি (`more-vocab` সহ) | ০ |
| তথ্য ট্যাবে `<details class="more-vocab">` | ১ (`open`) | ০ |
| তথ্য ট্যাবে উদাহরণ বাক্য | সব | সব (অপরিবর্তিত) |
| Cache | v159 | v160 |
| Kanji / Vocabulary / Grammar / Radicals / Examples | 2376 / 8136 / 275 / 214 / 3703 | অপরিবর্তিত |

## যাচাইয়ের ফলাফল

| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB ✅ |
| `node scripts/verify-ruby.js` | Total checked: 3703, Mismatches: 0, Parentheses ruby: 0 ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` ✅ |

**Step 51 Vocabulary On Main Check** (৫টি কাঞ্জি `験/六/休/語/漢`, vocabCounts `[5, 7, 4, 5, 5]`):
```
checked: 5, mainHasAllVocab: true, mainOrder: true, mainNoCollapse: true,
infoNoVocab: true, infoKeepsCore: true, lookalikeStillInInfo: true, cache160: true
```
`getVocab`/`vocabRowMarkup` দিয়ে মূল ট্যাবে `vocabCount + 1`টি `vocab-row` (১ প্রধান + সব), তথ্য ট্যাবে `0`টি — যাচাই করা হয়েছে।

Cache sync: `index.html` 8 × `?v=160`; `sw.js` `kanji-dark-v160` + 5 × `?v=160`।

## অপরিবর্তিত
`data/*.json`, FSRS-6 21 weight/অ্যালগরিদম, localStorage/Firebase progress, কুইজ, সব `data-action`, `:root` palette/spacing/font token, vocabulary কার্ডের CSS।

## মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- মূল ট্যাবে ক্রম ও সব শব্দ খোলা দেখা যাচ্ছে কিনা; তথ্য ট্যাবে কোনো শব্দের পুনরাবৃত্তি নেই কিনা; দুই ট্যাবের স্ক্রল/ওভারল্যাপ ঠিক আছে কিনা।

## Commit
- `eef769e` — feat(step51): move full vocabulary to main tab, remove from info tab, cache v160
- `step51-report` — এই রিপোর্টে commit হ্যাশ যোগ (`git push origin master:main` করা হয়েছে)

# Step 50: তথ্য ট্যাবে লুকানো অংশ unhide

**Date**: 2026-12-31
**Cache**: v158 → v159
**Scope**: শুধু «তথ্য» ট্যাবের দুটি collapsed `<details>` ডিফল্টে খোলা; কোনো data/FSRS/progress/palette token পরিবর্তন নেই; live test করা হয়নি।

## ছবিতে যা দেখানো হয়েছে
1. «সব উচ্চারণ দেখুন (Show all readings)» — `<details class="advanced-readings">` collapsed ছিল → এখন `open`।
2. «আরও শব্দ দেখুন (Show N more words)» — `<details class="more-vocab">` collapsed ছিল → এখন `open` (তথ্য ট্যাবের সব শব্দ একসাথে দেখা যাবে)।

## ভোকাবুলারি কোথায় আছে (প্রশ্নের উত্তর)
- **মূল ট্যাব**: শুধু ১টি প্রধান শব্দ + ১টি প্রধান উদাহরণ বাক্য (দ্রুত দেখার জন্য)।
- **তথ্য ট্যাব**: সব উদাহরণ বাক্য + **সব ভোকাবুলারি** (প্রধান শব্দ + বাকি শব্দ)।
- অর্থাৎ ভোকাবুলারি আগে থেকেই তথ্য ট্যাবে আছে; শুধু বাকি শব্দগুলো «আরও শব্দ দেখুন»-এর ভেতরে লুকানো ছিল। এখন সেগুলো খোলা থাকবে। ভোকাবুলারি মূল ট্যাবে সরানো বা ডুপ্লিকেশন বাদ দেওয়া হবে কি না — সেটি মালিকের অনুমোদন সাপেক্ষে পরের ধাপ।

## Count before / after
| আইটেম | আগে | পরে |
|---|---|---|
| `<details class="advanced-readings">` | collapsed | `open` |
| `<details class="more-vocab">` | collapsed | `open` |
| তথ্য ট্যাবের অন্যান্য `<details>` (`sound-clue-panel`, `okurigana-panel`) | `open` | `open` (অপরিবর্তিত) |
| Cache | v158 | v159 |
| Kanji / Vocabulary / Grammar / Radicals / Examples | 2376 / 8136 / 275 / 214 / 3703 | অপরিবর্তিত |

## যাচাই
| কমান্ড | ফলাফল |
|---|---|
| `node scripts/build-data.js` | Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703 ✅ |
| `node scripts/verify-ruby.js` | Total checked 3703, mismatches 0 ✅ |
| `node scripts/verify-build.js` | `✓ ALL KANJITOMO CHECKS PASSED 100%!` — Step 50: `readingsOpen: true, moreVocabOpen: true, noClosedReadings: true, noClosedMoreVocab: true, cache159: true` ✅ |

Cache sync: `index.html` 8 × `?v=159`; `sw.js` `kanji-dark-v159` + 5 × `?v=159`।

## মানুষের চোখে যাচাইপ্রয়োজন (auditor)
- তথ্য ট্যাবে সব উচ্চারণ ও সব শব্দ প্রথম থেকেই দৃশ্যমান, স্ক্রল/ওভারল্যাপ ঠিক আছে কিনা।

## Commit
- `51b05a8` — fix(step50): open readings and full vocabulary by default on info tab, cache v159 (push এখনো করা হয়নি — অনুমোদনের অপেক্ষায়)

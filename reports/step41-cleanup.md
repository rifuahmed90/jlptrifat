# Step 41: Repo cleanup — কাজের ফাইল সরানো

**Date**: 2026-12-30
**Cache**: v151 → v152

## ⚠️ সংখ্যার অসঙ্গতি (আগেই জানানো হচ্ছে)
`data/backup/`-এ_task-এ **2 ফাইল** বলা হয়েছিল, কিন্তু আসলে **3 টি ফাইল** ছিল:
- `data/backup/grammar.pre-full.json`
- `data/backup/kanji_n3.pre-refine-topics.json`
- `data/backup/kanji_n3.pre-situations.json`

টার্গেট ডিরেক্টরি `data/backup/` সম্পূর্ণ সরানো হয়েছে (সব 3 টি ফাইল)। বাকি সব গণনা কাজের Expectations-এর সাথে মিলেছে।

## মুছে ফেলা হয়েছে (136 ফাইল, 8.59 MB / 9,011,954 bytes)
| টার্গেট | ফাইল সংখ্যা |
|---|---|
| `data/backup/` | 3 (ধাপের বিবরণ উপরে) |
| `scripts/bn_work/` | 118 |
| root `n1-*.json` worklist | 4 (`n1-auto-map.json`, `n1-empty-worklist.json`, `n1-translations-unified.json`, `n1-translations.json`) |
| root `n2-*.json` worklist | 10 (`n2-empty-remaining.json`, `n2-human-check.json`, `n2-human-tag-report.json`, `n2-notag-list.json`, `n2-notag-pool.json`, `n2-partial-list.json`, `n2-partial-plans.json`, `n2-partial-runs.json`, `n2-partial-singles.json`, `n2-ruby-bulk-report.json`) |
| `n3-notag-dump.json` | 1 |
| **মোট** | **136** |

## আগে / পরে ফাইল সংখ্যা ও মোট আকার (tracked files)
| | ফাইল সংখ্যা | মোট আকার |
|---|---|---|
| **আগে** | 339 | 52.37 MB (54,918,965 bytes) |
| **মুছে ফেলা** | −136 | −8.59 MB (−9,011,954 bytes) |
| **পরে** | 203 | 43.78 MB (45,907,011 bytes) |

(এই রিপোর্ট যোগের পর 204 ফাইল।)

## রাখা হয়েছে (অপরিবর্তিত)
`data/*.json` (14 ফাইল), `js/`, `reports/`, `reference/`, build/verify script (`scripts/build-data.js`, `verify-build.js`, `verify-ruby.js` ইত্যাদি), `AGENTS.md`, `DESIGN.md`, `CLAUDE.md`।

কোনো build/verify স্ক্রিপ্ট মুছে ফেলা ফাইলের ওপর নির্ভর করে না (`scripts/fill-n1-bulk.js`, `fill-n2-ruby-bulk.js`, `refine-n3-topics.js`-এ historical reference আছে, কিন্তু এগুলো build/verify চেইনে নেই)।

## Cache +1
- `index.html`: সব `?v=152`
- `sw.js`: `CACHE_NAME = 'kanji-dark-v152'` + asset `?v=152`
- `scripts/verify-build.js`: সব cache check `v152`/`cache152`

## যাচাই
- `node scripts/build-data.js`: Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, examples 3703, 12077 KB — ✅
- `node scripts/verify-ruby.js`: 3703 checked, 0 mismatches, 0 parentheses ruby — ✅
- `node scripts/verify-build.js`: `✓ ALL KANJITOMO CHECKS PASSED 100%!` (সব Step 35/36/43 check `true`, `cache152: true`) — ✅
- ডেটা, FSRS-6 weights/অ্যালগরিদম ও live আচরণ অপরিবর্তিত; `js/data-*.js` `origin/main` অবস্থায় আছে।

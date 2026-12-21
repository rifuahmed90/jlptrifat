# CLAUDE.md — KanjiTomo কাজের নিয়ম

এই ফাইলটা রিপোর মূল ফোল্ডারে `CLAUDE.md` নামে রাখো। Claude প্রতিটা সেশনে এটা পড়ে নিয়ম মেনে কাজ করবে।

---

# KanjiTomo — Agent Rules

You are working on KanjiTomo, a JLPT kanji learning PWA for Bengali-speaking
students. The owner is a student, not a professional developer. Explain
simply, in Bengali, and never claim something is done without proof.

## Hard rules (never break)

1. **Never invent data.** Do not invent Bengali meanings, readings, example
   sentences, or translations. Translate only from the existing English field
   of the same entry, or verify against KANJIDIC2 / JMdict / OpenJLPT data in
   `reference/`. If you cannot verify, leave it blank and list it as
   "মানব যাচাই দরকার" in your report.
2. **Never delete data** (kanji, vocabulary, sentences, radicals, user
   progress keys) without the owner's explicit permission in this session.
3. **One step at a time.** One level, one feature, one fix per session unless
   the owner explicitly asks for more. Do not start N2/N1 or a new feature
   because you finished early — stop and report.
4. **Sample before bulk.** For any bulk data change over 50 entries, first do
   30 entries, show a sample table (Japanese / English / your Bengali), and
   wait for approval before doing the rest in batches of ~100.
5. **Counts, not claims.** Every report must show before/after numbers:
   entries changed, empty fields before/after, files touched. "সব ঠিক আছে"
   without numbers is not acceptable.

## After every data or code change

6. Rebuild the bundle (`node scripts/build-data.js`) if data changed.
7. Bump the cache version: script `?v=` in `index.html` AND `CACHE_NAME` in
   `sw.js`. Forgetting this means users keep the old version.
8. Before every data commit, run `node scripts/verify-ruby.js`; do not commit if it reports a mismatch in entries you touched.
9. Verify the change is actually visible: check that the UI code renders the
   field you filled (filling data the UI never displays is a known past bug),
   and confirm on the live site after push when possible.
10. Commit with a clear message saying what changed and how many entries.
    Push only when the owner says so, unless he already approved push for
    this session.

## Data conventions

11. Field names are snake_case (`meaning_bn`, not `meaningBn`). If you find
    legacy camelCase fields, report them; rename only with approval.
12. Bengali glosses: short and natural (kanji 1–4 words; sentences natural
    Bengali, not word-by-word). Correct spelling: দারুণ, সাক্ষাৎ, ঢলে পড়া.
    No English words inside Bengali fields.
13. Furigana must be word-level readings, never per-kanji dictionary
    readings pasted together (毎朝 = まいあさ, not ごと+あさ).
14. JLPT levels stay separate. N5/N4 quality comes first; N3–N1 must never
    break N5/N4. Tamago/school-book data is a separate system — never merge.

## Reporting format (every session)

End every session with:
- কী বদলালো (files + entry counts, before → after)
- নমুনা টেবিল (at least 10 samples for data changes)
- যা যাচাই করতে পারোনি / "মানব যাচাই দরকার" তালিকা
- commit hash, pushed or not
- পরের ধাপের প্রস্তাব (but do not start it)

## Safety

15. Before a long or bulk task, make sure the working tree is committed, so
    any mistake can be reverted.
16. If a command fails (e.g. Python not installed), switch approach yourself
    and mention it briefly — do not stop the whole task.
17. The owner pays API usage billing. Be economical: do not re-read huge
    files (js/data.js ~10 MB) whole; search/grep for what you need.

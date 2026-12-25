# AGENTS.md — jlptrifat

Bengali-first JLPT learning web app (N5–N1 kanji, vocabulary, grammar, SRS).
Live: GitHub Pages from `main`. Local work happens on `master`, pushed as `git push origin master:main`.

## Roles
- Builder agent (you): read and edit code/data files only. Do NOT live-test the website — verification is done by the auditor.
- Auditor: verifies live site + raw repo after push, reports faults with proof.
- Owner (Rifat): decides. One step at a time; wait for approval before scaling or starting the next step.

## Hard rules
1. Never guess data. If a reading/meaning is not in the data, leave it empty and list it in the report.
2. Data changes go through ONE Node script, applied in ONE command. No line-by-line edits (no repeated sed).
3. Change only the fields the task names. Preserve JSON indent (2 spaces) and all other fields exactly.
4. Japanese character forms only — never Chinese simplified (开 贝 云 关 讠 etc.).
5. Bangla text must be natural and simple. No broken/invented Bangla, no English words inside Bangla stories.
6. Kanji stories (story_bn): a visual scene from the components to the core meaning, plus one sound-hint line at the end ("ডানপাশের অংশ 'X' ধ্বনি দেয়"). Meaning part and sound part must have correct roles. Rare parts: describe by position in Bangla, never invent a shape.
7. FSRS-6: never change the 21 default weights or the algorithm formulas. User progress (localStorage/Firebase) must never break — old saved data must still load.
8. Quiz/mock must never change the SRS schedule. Only due review grades SRS.
9. Count before and after. Report exact numbers; if a count does not match the task's expectation, stop and report instead of proceeding.
10. নতুন বিষয়/ডেটা (শব্দ, বাক্য, অর্থ) তৈরি করা যাবে, কিন্তু প্রথমে ছোট নমুনা দিতে হবে; auditor নমুনা যাচাই করে অনুমোদন দিলে তবেই বড় ব্যাচ। নমুনা ছাড়া সরাসরি বড় ব্যাচ নয়।
11. ডেটা যাচাইয়ে শুধু `id` নয়, natural key-তেও ডুপ্লিকেট গুনবে — KANJI: `char`, VOCAB: `(word+reading)` ও `word`, GRAMMAR: `pattern`, RADICALS: `number` ও `char`। `meaning_bn`/`story_bn`-এ বাংলা অক্ষর আছে কিনা, `reading`-এ কাঞ্জি/ল্যাটিন ঢুকেছে কিনা, `reference` ফাইলের stale `id` আছে কিনা — এগুলোও যাচাই করবে।
12. প্রতিটা ধাপে আগে/পরের সংখ্যা মিলিয়ে রিপোর্টে দেবে; অসঙ্গতি হলে থেমে জানাবে।
13. নিজের কাজের যাচাই নিজে শেষ কথা নয় — auditor যাচাই করবে।
14. ভুল পেলে রিপোর্টের শুরুতেই লিখবে, লুকাবে না।

## Every task ends with
1. `node scripts/build-data.js`
2. Cache version +1 in BOTH `index.html` (`?v=N`) and `sw.js` (`kanji-dark-vN`)
3. `node scripts/verify-ruby.js` — must pass
4. Report in `reports/<step-name>.md`: what changed, counts before/after, build/verify results, commit hash, anything needing human verification
5. Commit. Do NOT push — push happens only after auditor approval.

## Design (UI/UX)
- Bangla-first: Bangla meaning is primary, English secondary.
- Compact layout, low eye strain: kanji with on/kun + romaji, meaning, then words, then sentences.
- Learning flow may swipe; reference/detail uses tabs. Only deep info starts collapsed.
- Review cards: show the card first, "উত্তর দেখাও" reveals the answer, then Again/Hard/Good/Easy with the computed interval on each button.
- Dark theme; keep existing colors and spacing unless the task says otherwise.
- Mobile first: nothing may overflow horizontally.

## Data layout
- `data/kanji_n1..n5.json` — kanji + vocabulary per level (kanji_n3.json: 387 kanji, 1659 words)
- `data/n1..n5.json`, `data/radicals.json` (214 radicals), grammar data
- `js/data.js` — compiled output of build-data.js; never edit by hand
- `reports/` — one report per step; read the latest before starting new work

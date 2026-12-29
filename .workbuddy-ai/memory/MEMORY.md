# jlptrifat — project conventions

- AGENTS.md Hard rule 10 (added 2026-12-25, commit `4ea7c9e`): নতুন বিষয়/ডেটা (শব্দ, বাক্য, অর্থ) তৈরি করা যাবে, কিন্তু প্রথমে ছোট নমুনা দিতে হবে; auditor নমুনা যাচাই করে অনুমোদন দিলে তবেই বড় ব্যাচ। নমুনা ছাড়া সরাসরি বড় ব্যাচ নয়।
- Workflow: one step at a time, approval-gated; write report under `reports/`, build + cache version bump + verify-ruby + verify-build, commit on `master`, push only on explicit `git push origin master:main` instruction.

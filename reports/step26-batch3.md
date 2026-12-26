# ধাপ-২৬ (ব্যাচ-৩, শেষ): Grammar বাংলা ব্যাখ্যা ও উদাহরণ অনুবাদ সম্পূর্ণ

- **Commit:** `c1ecad8` (পুশ: `origin master:main`)
- **Cache:** `v135` → **`v136`** (`index.html`-এ ৮ জায়গায় `?v=136`, `sw.js`-এ `kanji-dark-v136`)
- **Script:** `scripts/apply-step26-batch3.js` + `scripts/step26-batch3-content.json` (এক কমান্ডে apply)
- **পুশ:** `git push origin master:main`

## ০. আগে/পরে সংখ্যা (নিয়ম ৯ ও ১২)

| মাপ | আগে (ব্যাচ-২ শেষে) | পরে (ব্যাচ-৩ শেষে) | পার্থক্য |
|---|---:|---:|---:|
| Grammar মোট প্যাটার্ন | ২৭৫ | ২৭৫ | ০ |
| বাংলা ব্যাখ্যা (`explanationBn`) আছে | ১৯৮ | **২৭৫** | +৭৭ |
| বাংলা ব্যাখ্যা নেই | ৭৭ (সব N3) | **০** | −৭৭ |
| উদাহরণ মোট | ৭৭০ | ৭৭০ | ০ |
| উদাহরণে `meaning_bn` আছে | ৫৩৯ | **৭৭০** | +২৩১ |
| উদাহরণে `meaning_bn` খালি | ২৩১ | **০** | −২৩১ |
| ডুপ্লিকেট `id` / `pattern` | ০ / ০ | ০ / ০ | ০ |

**ধাপ-২৬-এর তিন ব্যাচ মিলিয়ে:** ব্যাখ্যা ২৮ → ২৭৫ (অনুমোদিত নমুনা ১০ + ব্যাচ-১ ৮০ + ব্যাচ-২ ৮০ + ব্যাচ-৩ ৭৭); উদাহরণের বাংলা ৩২ → ৭৭০ (নমুনা ৩০ + ২৩৮ + ২৩৯ + ২৩১)। এখন **প্রতিটি প্যাটার্নের বাংলা ব্যাখ্যা আছে এবং প্রতিটি উদাহরণের বাংলা অনুবাদ আছে**।

## ১. কী বসানো হলো

ডেটার ক্রমে বাকি **৭৭টি N3** প্যাটার্ন — `g_ref_ippou-da` থেকে `g_ref_zurai` পর্যন্ত।
- প্রতিটির `explanationBn` — ধাপ-২৫-এ অনুমোদিত নমুনার ধাঁচে, ওই প্যাটার্নের বিদ্যমান `meaning_bn`, `formation`, `explanationEn` ও উদাহরণের ভিত্তিতে (নিয়ম ১)।
- ওই ৭৭টির সব **২৩১টি** খালি উদাহরণের `meaning_bn` — বাংলা অনুবাদ (নিয়ম ৫: কোনো ল্যাটিন/ইংরেজি শব্দ নেই)।
- শুধু `explanationBn` ও `examples[].meaning_bn` বদলেছে — অন্য কোনো ফিল্ড নয় (স্ক্রিপ্টে প্রতি এন্ট্রির কী ও মান তুলনা করে যাচাই)।

**ব্যাচ-৩-এর ৭৭টি id:**
`g_ref_ippou-da`, `g_ref_ippou-de`, `g_ref_kakeru`, `g_ref_kara-ni-kakete`, `g_ref_kara-to-itte`, `g_ref_kawari-ni`, `g_ref_ki-ga-suru`, `g_ref_kiru-kirenai`, `g_ref_kke`, `g_ref_koso`, `g_ref_koto-da`, `g_ref_koto-ni-natte-iru`, `g_ref_koto-ni-shite-iru`, `g_ref_koto-wa-nai`, `g_ref_kuse-ni`, `g_ref_mama`, `g_ref_marude-you-da`, `g_ref_masu-you-ni`, `g_ref_mo-ba-mo`, `g_ref_mono-da`, `g_ref_mono-dakara-mono-de`, `g_ref_mono-de-wa-nai`, `g_ref_mono-mon`, `g_ref_muki-muke`, `g_ref_nai-koto-wa-nai`, `g_ref_nanka-nante`, `g_ref_naosu`, `g_ref_ni-chigai-nai`, `g_ref_ni-kanshite-ni-kansuru`, `g_ref_ni-kawatte`, `g_ref_ni-kimatte-iru`, `g_ref_ni-kurabete`, `g_ref_ni-shitagatte`, `g_ref_ni-shite-mo`, `g_ref_ni-shite-wa`, `g_ref_ni-taishite`, `g_ref_ni-totte`, `g_ref_ni-tsuite`, `g_ref_ni-tsurete`, `g_ref_ni-yoru-to-ni-yoreba`, `g_ref_ppoi`, `g_ref_sae`, `g_ref_sae-ba`, `g_ref_saichuu-ni`, `g_ref_sou-ni-nai-sou-mo-nai`, `g_ref_ta-totan-ta-totan-ni`, `g_ref_tabi-ni`, `g_ref_tara-ta`, `g_ref_tatte-datte`, `g_ref_te-bakari-iru`, `g_ref_te-hajimete`, `g_ref_te-shou-ga-nai-te-shikata-ga-nai`, `g_ref_te-tamaranai`, `g_ref_teki`, `g_ref_to-iu-koto-da`, `g_ref_to-iu-no-wa`, `g_ref_to-iu-yori`, `g_ref_to-shite`, `g_ref_to-shite-mo`, `g_ref_to-sureba-to-shitara`, `g_ref_to-tomo-ni`, `g_ref_toka-hearsay`, `g_ref_tokoro-datta`, `g_ref_tokoro-ni-tokoro-e-tokoro-o`, `g_ref_toori-ni-doori-ni`, `g_ref_tsuide-ni`, `g_ref_tte`, `g_ref_uchi-ni`, `g_ref_wake-da`, `g_ref_wake-de-wa-nai`, `g_ref_wake-ga-nai`, `g_ref_wari-ni-wari-ni-wa`, `g_ref_you-na-you-ni-like`, `g_ref_you-ni-iu-you-ni-tanomu`, `g_ref_you-to-suru`, `g_ref_zu-ni`, `g_ref_zurai`

## ২. মান যাচাই (স্ক্রিপ্টে স্বয়ংক্রিয়)

- ৭৭টি নতুন ব্যাখ্যায় বাংলা অক্ষর আছে, ল্যাটিন অক্ষর নেই।
- ২৩১টি অনুবাদে বাংলা অক্ষর আছে; ল্যাটিন অক্ষর বা জাপানি অক্ষর ঢোকেনি; প্রতিটির সংখ্যা মূল `examples` অ্যারেলের সাথে মিলেছে।
- ব্যাচ-১/২-এর কোনো এন্ট্রি বা অন্য কোনো ফিল্ড এ ধাপে বদলায়নি।

**নমুনা — ব্যাচ-৩ থেকে ১০টি উদাহরণ অনুবাদ (auditor-এর যাচাইয়ের জন্য):**

| id | জাপানি | `meaning_bn` (নতুন) |
|---|---|---|
| `g_ref_ippou-da` | この町の人口は、減る一方だ。 | এই শহরের জনসংখ্যা কমতেই চলেছে। |
| `g_ref_koso` | 今年こそ、たばこをやめるつもりだ。 | এ বছরই নিশ্চিতভাবে সিগারেট ছাড়ার পরিকল্পনা। |
| `g_ref_ni-shitagatte` | 高く登るに従って、気温が下がっていった。 | যত উপরে উঠছিলাম, তত তাপমাত্রা নামছিল। |
| `g_ref_sae-ba` | このアプリさえあれば、どこでも日本語の勉強ができる。 | এই অ্যাপটা থাকলেই যেকোনো জায়গায় জাপানি পড়া যায়। |
| `g_ref_saichuu-ni` | 料理をしている最中に、停電になった。 | রান্না করার ঠিক মাঝখানে বিদ্যুৎ চলে গেল। |
| `g_ref_tokoro-datta` | 目覚ましが鳴らなくて、危うく飛行機に乗り遅れるところだった。 | অ্যালার্ম বাজেনি, একটু হলেই প্লেন মিস হয়ে যেত। |
| `g_ref_uchi-ni` | 音楽を聞いているうちに、いつの間にか眠ってしまった。 | গান শুনতে শুনতে কখন ঘুমিয়ে পড়েছি টেরই পাইনি। |
| `g_ref_wake-da` | 窓が全部開いている。どうりで寒いわけだ。 | সব জানালা খোলা। তাই তো এত ঠান্ডা। |
| `g_ref_you-to-suru` | ドアを開けようとしたが、鍵がかかっていて開かなかった。 | দরজা খুলতে গিয়েছিলাম, কিন্তু তালা দেওয়া ছিল, খুলল না। |
| `g_ref_zu-ni` | 彼は誰にも相談せずに、会社を辞めてしまった。 | সে কাউকে না জানিয়েই চাকরি ছেড়ে দিল। |

## ৩. build / verify ফল

| কমান্ড | ফল |
|---|---|
| `node scripts/apply-step26-batch3.js` | সফল — ১৯৮ → ২৭৫ ব্যাখ্যা, ৫৩৯ → ৭৭০ উদাহরণে বাংলা; ভেতরের সব যাচাই পাস |
| `node scripts/build-data.js` | সফল — Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, Kanji examples 3703 |
| Cache version | `v135` → `v136` — `index.html` ৮ জায়গা, `sw.js` ১ জায়গা; `scripts/verify-build.js`-এর প্রত্যাশাও `v136`-এ হালনাগাদ |
| `node scripts/verify-ruby.js` | ৩৭০৩ চেক, ০ mismatch, ০ parentheses ruby — **PASSED** |
| `node scripts/verify-build.js` | **✓ ALL KANJITOMO CHECKS PASSED 100%** (renderGrammar cards true, renderConfusable group cards true) |

## ৪. মানব যাচাই / বাকি

1. **লাইভ যাচাই দরকার:** Grammar পেজে N3-এর কোনো প্যাটার্ন (যেমন `〜一方だ`, `〜さえ〜ば`, `〜わけだ`, `〜ずに`) খুলে বাংলা ব্যাখ্যা ও উদাহরণের বাংলা অনুবাদ; এবং N5/N4/N3 মিলিয়ে ব্যাখ্যা/অনুবাদ কোথাও ফাঁকা বা ইংরেজি fallback দেখাচ্ছে কি না।
2. **ধাপ-২৬ সম্পূর্ণ:** তিন ব্যাচে ২৭৫/২৭৫ ব্যাখ্যা ও ৭৭০/৭৭০ উদাহরণ অনুবাদ পূর্ণ; Look-Alike ১২৭ গ্রুপ (ধাপ-২৬ ব্যাচ-১-এ ঠিক করা) অপরিবর্তিত।
3. **আগের রিপোর্টের খোলা নোট:** ৩০টি প্যাটার্নে `explanationEn` নেই, ২৮টিতে `tags` নেই (ডেটার পুরনো ঘাটতি, এই ধাপের কাজ নয়); merge করা Look-Alike বড় গ্রুপের `tipBn`-এ নতুন ঢোকা কাঞ্জির উল্লেখ নেই — মালিক চাইলে আলাদা ধাপে ঠিক করা যাবে।

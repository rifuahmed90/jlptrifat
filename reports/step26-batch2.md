# ধাপ-২৬ (ব্যাচ-২): Grammar বাংলা ব্যাখ্যা ও উদাহরণ অনুবাদ

- **Commit:** `f30b957` (পুশ: `origin master:main`)
- **Cache:** `v134` → **`v135`** (`index.html`-এ ৮ জায়গায় `?v=135`, `sw.js`-এ `kanji-dark-v135`)
- **Script:** `scripts/apply-step26-batch2.js` + `scripts/step26-batch2-content.json` (এক কমান্ডে apply)
- **পুশ:** `git push origin master:main`

## ০. আগে/পরে সংখ্যা (নিয়ম ৯ ও ১২)

| মাপ | আগে (ব্যাচ-১ শেষে) | পরে (ব্যাচ-২ শেষে) | পার্থক্য |
|---|---:|---:|---:|
| Grammar মোট প্যাটার্ন | ২৭৫ | ২৭৫ | ০ |
| বাংলা ব্যাখ্যা (`explanationBn`) আছে | ১১৮ | **১৯৮** | +৮০ |
| বাংলা ব্যাখ্যা নেই | ১৫৭ | **৭৭** (সব N3) | −৮০ |
| উদাহরণ মোট | ৭৭০ | ৭৭০ | ০ |
| উদাহরণে `meaning_bn` আছে | ৩০০ | **৫৩৯** | +২৩৯ |
| উদাহরণে `meaning_bn` খালি | ৪৭০ | **২৩১** | −২৩৯ |

**ব্যাচ-২-এর পর বাকি (ব্যাচ-৩-এর জন্য):** বাংলা ব্যাখ্যা **৭৭**টি (সব N3) ও উদাহরণের `meaning_bn` খালি **২৩১**টি।

## ১. কী বসানো হলো

ডেটার ক্রমে বাকি ১৫৭টির প্রথম ৮০টি প্যাটার্ন: **N4 ৬৭টি (বাকি সব N4) + N3 ১৩টি** — `g_ref_hodo-nai` থেকে `g_ref_hodo-wa-nai` পর্যন্ত।
- প্রতিটির `explanationBn` — ধাপ-২৫-এ অনুমোদিত নমুনার ধাঁচে, ওই প্যাটার্নের বিদ্যমান `meaning_bn`, `formation`, `explanationEn` ও উদাহরণের ভিত্তিতে (নিয়ম ১)।
- ওই ৮০টির সব **২৩৯টি** খালি উদাহরণের `meaning_bn` — বাংলা অনুবাদ (নিয়ম ৫: কোনো ল্যাটিন/ইংরেজি শব্দ নেই)।
- শুধু `explanationBn` ও `examples[].meaning_bn` বদলেছে — অন্য কোনো ফিল্ড নয় (স্ক্রিপ্টে প্রতি এন্ট্রির কী ও মান তুলনা করে যাচাই)।

**ব্যাচ-২-এর ৮০টি id:**
`g_ref_hodo-nai`, `g_ref_hou-ga-ii`, `g_ref_ka-dou-ka`, `g_ref_kana-kashira`, `g_ref_kata`, `g_ref_kedo-keredomo`, `g_ref_kenjougo`, `g_ref_koto-ga-aru`, `g_ref_koto-ga-dekiru`, `g_ref_koto-ni-naru`, `g_ref_koto-ni-suru`, `g_ref_ku-suru-ni-suru`, `g_ref_made-ni`, `g_ref_mitai`, `g_ref_n-desu-no-desu`, `g_ref_nado`, `g_ref_nai-to-ikenai-nakucha`, `g_ref_naide`, `g_ref_nakanaka-nai`, `g_ref_nasai`, `g_ref_no-koto-nominalizer`, `g_ref_node`, `g_ref_noni-although`, `g_ref_o-ni-naru`, `g_ref_o-suru`, `g_ref_oki-ni`, `g_ref_ou-you`, `g_ref_rashii`, `g_ref_reru-rareru-passive`, `g_ref_sa`, `g_ref_sasete-kudasai`, `g_ref_serareru-saserareru`, `g_ref_seru-saseru`, `g_ref_shi`, `g_ref_shika-nai`, `g_ref_sonkeigo`, `g_ref_sou-da-appearance`, `g_ref_sugiru`, `g_ref_ta-bakari`, `g_ref_tagaru`, `g_ref_tame-ni`, `g_ref_tara-dou`, `g_ref_te-ageru`, `g_ref_te-aru`, `g_ref_te-hoshii`, `g_ref_te-iku`, `g_ref_te-kudasaru-te-itadaku`, `g_ref_te-kuremasen-ka-te-itadakemasen-ka`, `g_ref_te-kureru`, `g_ref_te-kuru`, `g_ref_te-miru`, `g_ref_te-mo-kamawanai`, `g_ref_te-morau`, `g_ref_te-oku`, `g_ref_te-shimau-chau`, `g_ref_to-iu-say`, `g_ref_to-omou`, `g_ref_toka-toka`, `g_ref_toki`, `g_ref_tokoro-da`, `g_ref_tsumori`, `g_ref_yasui-nikui`, `g_ref_yotei`, `g_ref_you-da`, `g_ref_you-ni`, `g_ref_you-ni-suru`, `g_ref_you-to-omou`, `g_ref_au`, `g_ref_ba-hodo`, `g_ref_ba-ii`, `g_ref_baai-wa`, `g_ref_beki-da-beki-de-wa-nai`, `g_ref_buri`, `g_ref_darake`, `g_ref_furi-o-suru`, `g_ref_gachi`, `g_ref_gimi`, `g_ref_goto-ni`, `g_ref_hodo`, `g_ref_hodo-wa-nai`

## ২. মান যাচাই (স্ক্রিপ্টে স্বয়ংক্রিয়)

- ৮০টি নতুন ব্যাখ্যায় বাংলা অক্ষর আছে, ল্যাটিন অক্ষর নেই।
- ২৩৯টি অনুবাদে বাংলা অক্ষর আছে, ল্যাটিন অক্ষর নেই; প্রতিটির সংখ্যা মূল `examples` অ্যারেলের সাথে মিলেছে।
- ব্যাচ-১-এর কোনো এন্ট্রি বা অন্য কোনো ফিল্ড এ ধাপে বদলায়নি।

**নমুনা — ব্যাচ-২ থেকে ১০টি উদাহরণ অনুবাদ (auditor-এর যাচাইয়ের জন্য):**

| id | জাপানি | `meaning_bn` (নতুন) |
|---|---|---|
| `g_ref_hodo-nai` | 今年の夏は去年ほど暑くない。 | এ বছরের গ্রীষ্ম গত বছরের মতো গরম নয়। |
| `g_ref_kenjougo` | お手紙、拝見しました。 | আপনার চিঠি পড়ে নিয়েছি। |
| `g_ref_ta-bakari` | 買ったばかりの傘をなくしてしまった。 | এইমাত্র কেনা ছাতাটা হারিয়ে ফেলেছি। |
| `g_ref_te-aru` | ビールなら冷蔵庫に入れてあるよ。 | বিয়ার চাইলে ফ্রিজে রেখে দিয়েছি। |
| `g_ref_serareru-saserareru` | 会社の飲み会で歌を歌わされた。 | অফিসের পার্টিতে গান গাইতে বাধ্য করা হলো। |
| `g_ref_ba-hodo` | 日本語は、勉強すればするほど面白くなる。 | জাপানি ভাষা যত পড়া যায়, তত মজার হয়। |
| `g_ref_darake` | 急いで書いたレポートは、間違いだらけだった。 | তাড়াহুড়ো করে লেখা রিপোর্টে ভুলে ভরা ছিল। |
| `g_ref_hodo-wa-nai` | 健康ほど大切なものはないと、病気になって気づいた。 | অসুস্থ হয়ে বুঝলাম, স্বাস্থ্যের চেয়ে গুরুত্বপূর্ণ কিছু নেই। |
| `g_ref_you-ni` | 忘れないように、手にメモを書いた。 | ভুলে না যেতে হাতে একটা নোট লিখে রাখলাম। |
| `g_ref_tokoro-da` | ちょうど今、駅に着いたところです。 | এইমাত্র স্টেশনে পৌঁছেছি। |

## ৩. build / verify ফল

| কমান্ড | ফল |
|---|---|
| `node scripts/apply-step26-batch2.js` | সফল — ১১৮ → ১৯৮ ব্যাখ্যা, ৩০০ → ৫৩৯ উদাহরণে বাংলা; ভেতরের সব যাচাই পাস |
| `node scripts/build-data.js` | সফল — Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, Kanji examples 3703 |
| Cache version | `v134` → `v135` — `index.html` ৮ জায়গা, `sw.js` ১ জায়গা; `scripts/verify-build.js`-এর প্রত্যাশাও `v135`-এ হালনাগাদ |
| `node scripts/verify-ruby.js` | ৩৭০৩ চেক, ০ mismatch, ০ parentheses ruby — **PASSED** |
| `node scripts/verify-build.js` | **✓ ALL KANJITOMO CHECKS PASSED 100%** |

## ৪. মানব যাচাই / বাকি কাজ

1. **লাইভ যাচাই দরকার:** Grammar পেজে ব্যাচ-২-এর কোনো প্যাটার্ন (যেমন `g_ref_te-aru`, `g_ref_ba-hodo`, `g_ref_hodo-wa-nai`) খুলে বাংলা ব্যাখ্যা ও উদাহরণের বাংলা অনুবাদ।
2. **ব্যাচ-৩ (শেষ):** বাকি ৭৭টি N3 প্যাটার্নের ব্যাখ্যা ও ২৩১টি উদাহরণের অনুবাদ — অনুমোদনের পরে।
3. এই ধাপে Look-Alike বা অন্য কোনো ডেটায় হাত দেওয়া হয়নি।

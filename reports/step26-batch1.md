# ধাপ-২৬ (ব্যাচ-১): Grammar বাংলা ব্যাখ্যা ও উদাহরণ অনুবাদ + Look-Alike শিরোনাম/merge

- **Commit:** `db661f1` (পুশ: `origin master:main`)
- **Cache:** `v133` → **`v134`** (`index.html`-এ ৮ জায়গায় `?v=134`, `sw.js`-এ `kanji-dark-v134`)
- **Script:** `scripts/apply-step26-batch1.js` + `scripts/step26-batch1-content.json` (এক কমান্ডে apply)
- **পুশ:** `git push origin master:main` (মালিকের নির্দেশে)

## ০. আগে/পরে সংখ্যা (নিয়ম ৯ ও ১২)

| মাপ | আগে | পরে | পার্থক্য |
|---|---:|---:|---:|
| Grammar মোট প্যাটার্ন | ২৭৫ | ২৭৫ | ০ |
| বাংলা ব্যাখ্যা (`explanationBn`) আছে | ২৮ | **১১৮** | +৯০ (অনুমোদিত নমুনা ১০ + ব্যাচ-১ ৮০) |
| বাংলা ব্যাখ্যা নেই | ২৪৭ | **১৫৭** | −৯০ |
| উদাহরণ মোট | ৭৭০ | ৭৭০ | ০ |
| উদাহরণে `meaning_bn` আছে | ৩২ | **৩০০** | +২৬৮ (নমুনা ৩০ + ব্যাচ-১ ২৩৮) |
| উদাহরণে `meaning_bn` খালি | ৭৩৮ | **৪৭০** | −২৬৮ |
| Look-Alike গ্রুপ | ১৩৫ | **১২৭** | −৮ (near-duplicate merge) |
| Look-Alike আলাদা কাঞ্জি | ২৭৩ | ২৭৩ | ০ |
| শিরোনাম ঠিক করা | — | ২৭ | (২৯টির মধ্যে ২টি merge-এ বাদ) |

বাকি (ব্যাচ-২ ও ৩-এর জন্য): বাংলা ব্যাখ্যা নেই **১৫৭**টি (N4 ৬৭, N3 ৯০); উদাহরণের `meaning_bn` খালি **৪৭০**টি।

---

## ১. Grammar — ব্যাচ-১

### ১.১ কী বসানো হলো

1. **ধাপ-২৫-এ অনুমোদিত ১০টি নমুনা** হুবহু অনুমোদিত লেখায় বসানো হলো (ব্যাখ্যা ১০ + উদাহরণ অনুবাদ ৩০):
   `g_ref_desu`, `g_ref_da`, `g_ref_amari-nai`, `g_ref_ga-aru-ga-iru`, `g_ref_dake`, `g_ref_me`, `g_ref_zutsu`, `g_ref_kamo-shirenai`, `g_ref_bakari-de-naku`, `g_ref_dake-de-naku`
2. **ব্যাচ-১-এর ৮০টি নতুন প্যাটার্ন** (ডেটার ক্রমে বাকি ২৩৭টির প্রথম ৮০টি): N5 ৬৫টি (বাকি সব N5) + N4 ১৫টি (`g_ref_ageru-kureru-morau` থেকে `g_ref_hazu-ga-nai` পর্যন্ত)। প্রতিটির `explanationBn` এবং ওই ৮০টির সব **২৩৮টি** উদাহরণের খালি `meaning_bn` পূরণ।

শুধু `explanationBn` ও `examples[].meaning_bn` বদলেছে — অন্য কোনো ফিল্ড নয় (স্ক্রিপ্টে প্রতি এন্ট্রির কী ও মান তুলনা করে যাচাই করা হয়েছে)।

**ব্যাচ-১-এর ৮০টি id:**
`g_ref_ato-de`, `g_ref_de-place`, `g_ref_de-wa-arimasen-ja-nai`, `g_ref_deshita`, `g_ref_deshou`, `g_ref_e`, `g_ref_ga-hoshii`, `g_ref_ga-jouzu-ga-heta`, `g_ref_ga-subject`, `g_ref_ga-suki-ga-kirai`, `g_ref_goro`, `g_ref_ka-or`, `g_ref_koko-soko-asoko-doko`, `g_ref_kono-sono-ano-dono`, `g_ref_kore-sore-are-dore`, `g_ref_ku-nai-katta-ku-nakatta`, `g_ref_ku-naru-ni-naru`, `g_ref_kurai-gurai`, `g_ref_kute-de`, `g_ref_mada-te-inai`, `g_ref_made`, `g_ref_mae-ni`, `g_ref_masen`, `g_ref_masen-deshita`, `g_ref_masen-ka`, `g_ref_mashita`, `g_ref_mashou`, `g_ref_mashou-ka`, `g_ref_masu`, `g_ref_mo`, `g_ref_mou-ta`, `g_ref_na-na-adjective`, `g_ref_nagara`, `g_ref_nai`, `g_ref_naide-kudasai`, `g_ref_nakereba-naranai-nakute-wa-ikenai`, `g_ref_nakute-mo-ii`, `g_ref_nani-ka-dare-ka-doko-ka`, `g_ref_nani-mo-nai-dare-mo-nai`, `g_ref_ne`, `g_ref_ni-iku`, `g_ref_ni-suru`, `g_ref_ni-time`, `g_ref_no`, `g_ref_no-hou-ga-yori`, `g_ref_no-naka-de-ga-ichiban`, `g_ref_o`, `g_ref_o-kudasai`, `g_ref_ta`, `g_ref_ta-koto-ga-aru`, `g_ref_tai`, `g_ref_tari-tari-suru`, `g_ref_te`, `g_ref_te-iru`, `g_ref_te-kara`, `g_ref_te-mo-ii`, `g_ref_te-wa-ikenai`, `g_ref_to-and`, `g_ref_to-iu-named`, `g_ref_to-to-dochira-ga`, `g_ref_wa`, `g_ref_ya`, `g_ref_yo`, `g_ref_yori`, `g_ref_zenzen-nai`, `g_ref_ageru-kureru-morau`, `g_ref_aida-aida-ni`, `g_ref_ba-yokatta`, `g_ref_bakari`, `g_ref_chuu-juu`, `g_ref_darou`, `g_ref_dasu`, `g_ref_de-gozaimasu`, `g_ref_e-ro`, `g_ref_eru-rareru-potential`, `g_ref_ga-suru`, `g_ref_garu`, `g_ref_hajimeru-owaru-tsuzukeru`, `g_ref_hazu-da`, `g_ref_hazu-ga-nai`

### ১.২ ব্যাখ্যার মান যাচাই (স্ক্রিপ্টে স্বয়ংক্রিয়)

- ৮০টি নতুন ব্যাখ্যায় বাংলা অক্ষর আছে, ল্যাটিন অক্ষর নেই (নিয়ম ৫)।
- ২৩৮টি অনুবাদে বাংলা অক্ষর আছে, ল্যাটিন অক্ষর নেই; প্রতিটির দৈর্ঘ্য মূল `examples` অ্যারেলের সাথে মিলেছে।
- প্রতিটি ব্যাখ্যা ও অনুবাদ ওই প্যাটার্নের বিদ্যমান `meaning_bn`, `formation`, `explanationEn` ও উদাহরণের ভিত্তিতে লেখা — নতুন অর্থ বানানো হয়নি (নিয়ম ১)।

### ১.৩ নমুনা — ব্যাচ-১ থেকে ১০টি উদাহরণ অনুবাদ (auditor-এর যাচাইয়ের জন্য)

| id | জাপানি | `meaning_bn` (নতুন) |
|---|---|---|
| `g_ref_ato-de` | 晩ご飯を食べた後で、散歩をします。 | রাতের খাবার খাওয়ার পরে হাঁটতে যাই। |
| `g_ref_te-iru` | 姉は結婚しています。 | বড় বোনের বিয়ে হয়ে গেছে। |
| `g_ref_ta-koto-ga-aru` | 私は馬に乗ったことがありません。 | আমি কখনো ঘোড়ায় চড়িনি। |
| `g_ref_hazu-ga-nai` | かぎはちゃんとかけたから、ドアが開いているはずがない。 | আমি ভালো করে তালা দিয়েছি, তাই দরজা খোলা থাকা সম্ভবই নয়। |
| `g_ref_garu` | 祖母は孫に会えなくて寂しがっている。 | দাদি নাতিদের সাথে দেখা করতে না পেরে মন খারাপ করে আছেন। |
| `g_ref_ba-yokatta` | あんなこと、言わなければよかった。 | ওরকম কথা বলতাম না। |
| `g_ref_mada-te-inai` | まだ昼ご飯を食べていません。 | এখনো দুপুরের খাবার খাইনি। |
| `g_ref_zenzen-nai` | 弟は全然勉強しません。 | ছোট ভাই একদমই পড়ে না। |
| `g_ref_e-ro` | がんばれ！あと少しだ！ | চালিয়ে যাও! আর একটু বাকি! |
| `g_ref_hazu-da` | おかしいな。かぎはここに置いたはずなのに。 | আশ্চর্য! চাবিটা এখানেই রাখার কথা ছিল। |

---

## ২. Look-Alike — শিরোনাম ঠিক ও near-duplicate merge

### ২.১ ৮টি near-duplicate merge (ছোট গ্রুপ বাদ, বড় গ্রুপ রাখা)

| বাদ দেওয়া গ্রুপ (কাঞ্জি) | রাখা বড় গ্রুপ (কাঞ্জি) | কমন |
|---|---|---|
| `kuchi_nichi_moku_n5` {日, 白, 百} | `hi_shiro_hyaku_me` {日, 白, 百, 目} | ৩/৩ |
| `hito_ningen_n5` {人, 入} | `hito_hairu_hachi` {人, 入, 八} | ২/২ |
| `migi_hidari_n5` {左, 右} | `migi_hidari_ishi` {右, 左, 石, 名} | ২/২ |
| `ten_ten_hitotsu_n5` {上, 下} | `ue_shita_tomaru` {上, 下, 止, 正} | ২/২ |
| `to_hiraku_n4` {問, 開} | `kiku_tou_aida_aku_shimeru` {聞, 問, 間, 開, 閉} | ২/২ |
| `kau_bai_n4` {買, 売} | `kau_uru_yomu` {買, 売, 読} | ২/২ |
| `oku_un_michi_tsuu_n4` {送, 運, 道, 通} | `michi_tooru_susumu` {道, 通, 進, 送, 運} | ৪/৪ |
| `toku_motsu_matsu_n4` {特, 持, 待} | `toki_matsu_motsu_toku` {時, 待, 持, 特} | ৩/৩ |

- গ্রুপ ১৩৫ → **১২৭**; আলাদা কাঞ্জি ২৭৩ → ২৭৩ (কোনো কাঞ্জি হারায়নি)।
- merge-এর পর ওভারল্যাপ জোড়া ৩৬ → **২৮** (সবগুলোই ১টি কাঞ্জি কমন, subset **০**); একাধিক গ্রুপে থাকা কাঞ্জি ৪৩ → **২৩**।
- `他`-গ্রুপ ৪টি (`jisho_tazuneru_n3`, `kemuri_en_n3`, `uchi_soto_n3`, `koukai_hanashi_n3`) নির্দেশ অনুযায়ী **রাখা হয়েছে**।

### ২.২ ২৭টি শিরোনাম ঠিক (২৯টির মধ্যে `kuchi_nichi_moku_n5` ও `ten_ten_hitotsu_n5` merge-এ বাদ)

| গ্রুপ | আগের শিরোনাম | নতুন শিরোনাম |
|---|---|---|
| `dai_tai_inu` | বড়, মোটা ও কুকুর | বড়, মোটা, কুকুর ও আকাশ |
| `ushi_uma_nen` | গরু, দুপুর ও বছর | গরু, দুপুর, বছর ও অর্ধেক |
| `migi_hidari_ishi` | ডান, বাম ও পাথর | ডান, বাম, পাথর ও নাম |
| `tou_dou_n2` | রাজনৈতিক দল ও প্রশস্ত হল | দল ও গোষ্ঠী |
| `sensei_sei_umu_n5` | জন্ম, আগে ও নাম | আগে/সামনে ও নাম |
| `haha_bobo_n5` | মা, প্রতি-সপ্তাহ ও মেয়ে | মা ও নারী/মেয়ে |
| `ame_kuki_kin_n5` | বৃষ্টি ও জাপান | বৃষ্টি ও দেশ |
| `akarui_kisha_n4` | উজ্জ্বল ও সংবাদপত্র | উজ্জ্বল/আলো ও কাগজ |
| `shitsu_kashi_n4` | মান ও ঋণ | গুণমান ও ধার দেওয়া |
| `hajimari_dai_n4` | শুরু ও ভিত্তি | শুরু ও মঞ্চ/স্ট্যান্ড |
| `umi_beach_n3` | সাগর ও পানিতে ভেলা | বন্দর ও সাঁতার |
| `machibiki_bangou_n3` | অপেক্ষার সংখ্যা | সুর/তদন্ত ও নম্বর |
| `hou_houshiki_n3` | আইন ও পদ্ধতি | আইন/পদ্ধতি ও অবস্থা/চিঠি |
| `kaze_kaze_n3` | পাল তোলা ও নৌকা | সূর্য/আলো ও জাহাজ/নৌকা |
| `kyoku_mawari_n3` | গান ও বাঁক | গান/সুর ও আসন |
| `jisho_tazuneru_n3` | অভিধান ও শব্দ | ছেড়ে দেওয়া/শব্দ ও অন্যান্য |
| `kemuri_en_n3` | ধোঁয়া ও ধূমপান | ধোঁয়া ও অন্যান্য |
| `hikari_tsuki_n3` | আলো ও সূর্যের আলো | আলো/উজ্জ্বলতা ও সূর্য |
| `tomodachi_hanashi_n3` | পৌঁছানো ও বেশি | পৌঁছানো/দক্ষ ও ভিতরে ঢোকা |
| `modoru_tasu_n3` | ফিরে যাওয়া ও হারিয়ে যাওয়া | ফিরে আসা ও পড়ে যাওয়া/উল্টানো |
| `uchi_soto_n3` | ভেতরে ও বাইরে | ভিতরে ও অন্যান্য |
| `koukai_hanashi_n3` | প্রত্যাখ্যান ও অন্য | অন্যান্য ও পৌঁছানো/দক্ষ |
| `taku_hako_n3` | বাড়ি ও ডাকঘর | বাড়ি ও দপ্তর/ব্যুরো |
| `gai_kou_n1` | হতাশা ও আবেগ | অনুতাপ ও বিস্ময় |
| `san_po_n1` | পালকি ও দোকান | ফ্রেম ও দোকান |
| `michi_tooru_susumu` | রাস্তা, যাতায়াত, এগিয়ে যাওয়া ও পাঠানো | রাস্তা, যাতায়াত, এগিয়ে যাওয়া, পাঠানো ও বহন |
| `sei_totonoeru` | রাজনীতি বনাম গুছিয়ে সাজানো | রাজনীতি, ব্যবস্থাপনা ও সঠিক |

- ৫টি মৃদু/সন্দেহজনক শিরোনাম (`gatsu_tsuki_nen_n5`, `i_omoi_n4`, `atama_kao_n3`, `gensho_genjitsu_n3`, `joukyou_genjou_n3`) নির্দেশ না থাকায় **অপরিবর্তিত**।
- `js/views.js`-এর `CONFUSABLE_GROUPS` ব্লকে মোট পরিবর্তন: ৮টি গ্রুপ বাদ + ২৭টি `titleBn` — অন্য কিছু নয়। `tipBn`, `level`, `levels`, `chars`, `id` অপরিবর্তিত।

---

## ৩. build / verify ফল

| কমান্ড | ফল |
|---|---|
| `node scripts/apply-step26-batch1.js` | সফল — উপরের সংখ্যাগুলোই প্রিন্ট করেছে; ভেতরের সব যাচাই পাস |
| `node scripts/build-data.js` | সফল — Kanji 2376, Vocabulary 8136, Grammar 275, Radicals 214, Kanji examples 3703 |
| Cache version | `v133` → `v134` — `index.html` ৮ জায়গা, `sw.js` ১ জায়গা; `scripts/verify-build.js`-এর প্রত্যাশাও `v134`-এ হালনাগাদ |
| `node scripts/verify-ruby.js` | ৩৭০৩ চেক, ০ mismatch, ০ parentheses ruby — **PASSED** |
| `node scripts/verify-build.js` | **✓ ALL KANJITOMO CHECKS PASSED 100%** (renderGrammar cards true, renderConfusable group cards true) |

## ৪. মানব যাচাই / বাকি কাজ (auditor ও মালিক)

1. **লাইভ যাচাই দরকার:** Grammar পেজে ব্যাচ-১-এর কোনো প্যাটার্ন (যেমন `〜てください`-জাতীয় `g_ref_te` বা `g_ref_hazu-ga-nai`) খুলে বাংলা ব্যাখ্যা ও উদাহরণের বাংলা অনুবাদ; Look-Alike পেজে গ্রুপ সংখ্যা **১২৭** ও ঠিক করা শিরোনামগুলো (যেমন `#73` বন্দর ও সাঁতার, `#90` ছেড়ে দেওয়া/শব্দ ও অন্যান্য)।
2. **merge করা গ্রুপের `tipBn`:** বড় গ্রুপের টিপে নতুন ঢোকা কাঞ্জির (যেমন `migi_hidari_ishi`-তে 名, `michi_tooru_susumu`-তে 運) উল্লেখ নেই — নির্দেশ অনুযায়ী `tipBn` বদলানো হয়নি। দরকার হলে পরের ধাপে বলা যাবে।
3. **বাকি ব্যাচ:** ব্যাচ-২ ও ব্যাচ-৩-এ ১৫৭টি প্যাটার্নের ব্যাখ্যা (N4 ৬৭, N3 ৯০) ও ৪৭০টি উদাহরণের অনুবাদ — অনুমোদন/যাচাইয়ের পরে একই ধাঁচে।
4. **অতিরিক্ত খুঁত (আগের রিপোর্ট থেকে):** `g_ref_me` ও `g_ref_zutsu`-এ এখন ব্যাখ্যা বসে গেছে; ৩০টি প্যাটার্নে `explanationEn` নেই ও ২৮টিতে `tags` নেই — আলাদা ধাপ।

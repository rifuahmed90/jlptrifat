/* Step 15: Life track new words from JMdict (EDRDG, CC BY-SA 4.0).
   Run: node scripts/apply-step15-life-words.js
   Word, reading and English gloss come ONLY from reference/jmdict-step15.json
   (extracted verbatim from official JMdict_e.gz). Bangla meanings and example
   sentences are authored here; every sentence has furigana ruby + Bangla
   translation. Pitch comes ONLY from an exact UniDic aType match in
   reference/step15-unidic-pitch.json. Output: data/life-words.json */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const jmdict = readJson("reference/jmdict-step15.json");
const pitches = readJson("reference/step15-unidic-pitch.json");
const lifeRef = readJson("reference/life-domains.json");
const domainIds = new Set(lifeRef.domains.map((d) => d.id));

/* JMdict sense index where the general first gloss is not the daily-life sense. */
const SENSE_INDEX = {
  引出し: 1,   // withdrawal (of money from an account)
  リビング: 1, // living room
  発熱: 1,     // (attack of) fever
  送り状: 1,   // consignment note, receipt of shipment
  控え: 2,     // duplicate, copy, stub
  有給: 1,     // paid vacation, paid holiday, paid leave
};

/* Authored Bangla meaning + one natural daily-life sentence (furigana ruby + Bangla). */
const AUTHORED = {
  "値段": {"bn": "দাম", "jp_ruby": "この<ruby>値段<rt>ねだん</rt></ruby>は ちょっと <ruby>高<rt>たか</rt></ruby>いです。", "sent_bn": "এই দামটা একটু বেশি।"},
  "レシート": {"bn": "রিসিট (কেনাকাটার প্রমাণপত্র)", "jp_ruby": "<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>のあと、<ruby>店員<rt>てんいん</rt></ruby>にレシートを もらいました。", "sent_bn": "কেনাকাটার পর দোকানদারের কাছ থেকে রিসিট নিয়েছি।"},
  "お釣り": {"bn": "খুচরা / ফেরত টাকা", "jp_ruby": "<ruby>千<rt>せん</rt></ruby><ruby>円<rt>えん</rt></ruby>を だして、お<ruby>釣<rt>つ</rt></ruby>りを もらいました。", "sent_bn": "এক হাজার ইয়েন দিয়ে ফেরতের টাকা নিয়েছি।"},
  "クレジットカード": {"bn": "ক্রেডিট কার্ড", "jp_ruby": "お<ruby>金<rt>かね</rt></ruby>が ないので、クレジットカードで <ruby>払<rt>はら</rt></ruby>いました。", "sent_bn": "নগদ টাকা না থাকায় ক্রেডিট কার্ডে পেমেন্ট করেছি।"},
  "領収書": {"bn": "আনুষ্ঠানিক রিসিট (পেমেন্টের প্রমাণপত্র)", "jp_ruby": "<ruby>会社<rt>かいしゃ</rt></ruby>の <ruby>経費<rt>けいひ</rt></ruby>のために、<ruby>領収書<rt>りょうしゅうしょ</rt></ruby>を もらいました。", "sent_bn": "অফিসের খরচের জন্য আনুষ্ঠানিক রিসিট নিয়েছি।"},
  "卸売": {"bn": "পাইকারি বিক্রি", "jp_ruby": "この <ruby>店<rt>みせ</rt></ruby>は <ruby>卸売<rt>おろしうり</rt></ruby>が おおいです。", "sent_bn": "এই দোকানে পাইকারি বিক্রি বেশি।"},
  "支払い": {"bn": "পেমেন্ট / টাকা দেওয়া", "jp_ruby": "レジで <ruby>支払<rt>しはら</rt></ruby>いを しました。", "sent_bn": "ক্যাশ কাউন্টারে পেমেন্ট করেছি।"},
  "値札": {"bn": "দামের লেবেল", "jp_ruby": "<ruby>値札<rt>ねふだ</rt></ruby>を みてから <ruby>買<rt>か</rt></ruby>います。", "sent_bn": "দামের লেবেল দেখে তারপর কিনব।"},
  "割引券": {"bn": "ছাড়ের কুপন", "jp_ruby": "<ruby>割引券<rt>わりびきけん</rt></ruby>を もって <ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>に いきました。", "sent_bn": "ছাড়ের কুপন নিয়ে কেনাকাটায় গেছি।"},
  "品揃え": {"bn": "পণ্যের সাজানো / পছন্দের বৈচিত্র্য", "jp_ruby": "この <ruby>店<rt>みせ</rt></ruby>は <ruby>品揃<rt>しなぞろ</rt></ruby>えが いいです。", "sent_bn": "এই দোকানে পণ্যের সাজানো ভালো।"},
  "袋詰め": {"bn": "ব্যাগে ভরে দেওয়া", "jp_ruby": "<ruby>店員<rt>てんいん</rt></ruby>が <ruby>袋詰<rt>ふくろづ</rt></ruby>めを してくれました。", "sent_bn": "দোকানদার জিনিসগুলো ব্যাগে ভরে দিলেন।"},
  "決済": {"bn": "পেমেন্ট নিষ্পত্তি", "jp_ruby": "スマホで <ruby>決済<rt>けっさい</rt></ruby>が できます。", "sent_bn": "ফোন দিয়ে পেমেন্ট করা যায়।"},
  "現金払い": {"bn": "নগদ টাকায় পেমেন্ট", "jp_ruby": "<ruby>現金払<rt>げんきんばら</rt></ruby>いに します。", "sent_bn": "নগদ টাকায় দেব।"},
  "棚卸し": {"bn": "মালের হিসাব / ইনভেন্টরি", "jp_ruby": "きょうは <ruby>店<rt>みせ</rt></ruby>で <ruby>棚卸<rt>たなおろ</rt></ruby>しを しました。", "sent_bn": "আজ দোকানে মালের হিসাব নিয়েছি।"},
  "買い物かご": {"bn": "কেনাকাটার ঝুড়ি", "jp_ruby": "<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>かごを もって <ruby>店<rt>みせ</rt></ruby>に いります。", "sent_bn": "কেনাকাটার ঝুড়ি নিয়ে দোকানে যাই।"},
  "サービス料": {"bn": "সার্ভিস চার্জ", "jp_ruby": "<ruby>サービス料<rt>サービスりょう</rt></ruby>が <ruby>別<rt>べつ</rt></ruby>に かかります。", "sent_bn": "সার্ভিস চার্জ আলাদাভাবে লাগবে।"},
  "税込": {"bn": "ট্যাক্সসহ (দাম)", "jp_ruby": "この <ruby>値段<rt>ねだん</rt></ruby>は <ruby>税込<rt>ぜいこみ</rt></ruby>です。", "sent_bn": "এই দামটা ট্যাক্সসহ।"},
  "税抜": {"bn": "ট্যাক্স বাদে (দাম)", "jp_ruby": "<ruby>税抜<rt>ぜいぬき</rt></ruby>の <ruby>値段<rt>ねだん</rt></ruby>を かいておきます。", "sent_bn": "ট্যাক্স বাদে দামটা লিখে রাখি।"},
  "医院": {"bn": "ছোট ক্লিনিক / ডাক্তারখানা", "jp_ruby": "ちかくの <ruby>医院<rt>いいん</rt></ruby>で <ruby>診察<rt>しんさつ</rt></ruby>を うけました。", "sent_bn": "কাছের ক্লিনিকে ডাক্তার দেখিয়েছি।"},
  "処方箋": {"bn": "ওষুধের প্রেসক্রিপশন", "jp_ruby": "<ruby>医者<rt>いしゃ</rt></ruby>から<ruby>処方箋<rt>しょほうせん</rt></ruby>を もらって、<ruby>薬局<rt>やっきょく</rt></ruby>へ<ruby>行<rt>い</rt></ruby>きます。", "sent_bn": "ডাক্তারের কাছ থেকে প্রেসক্রিপশন নিয়ে ওষুধের দোকানে যাই।"},
  "看護師": {"bn": "নার্স", "jp_ruby": "<ruby>看護師<rt>かんごし</rt></ruby>が <ruby>体温<rt>たいおん</rt></ruby>を はかってくれました。", "sent_bn": "নার্স আমার তাপমাত্রা মেপে দিলেন।"},
  "健康診断": {"bn": "স্বাস্থ্য পরীক্ষা", "jp_ruby": "きのう <ruby>会社<rt>かいしゃ</rt></ruby>の <ruby>健康診断<rt>けんこうしんだん</rt></ruby>を うけました。", "sent_bn": "গতকাল অফিসের স্বাস্থ্য পরীক্ষা করিয়েছি।"},
  "保証書": {"bn": "ওয়ারেন্টি কার্ড / লিখিত গ্যারান্টি", "jp_ruby": "<ruby>薬局<rt>やっきょく</rt></ruby>で <ruby>買<rt>か</rt></ruby>った <ruby>体温計<rt>たいおんけい</rt></ruby>の <ruby>保証書<rt>ほしょうしょ</rt></ruby>を とっておきます。", "sent_bn": "ওষুধের দোকানে কেনা থার্মোমিটারের ওয়ারেন্টি কার্ডটা রেখে দিচ্ছি।"},
  "救急": {"bn": "জরুরি চিকিৎসা", "jp_ruby": "<ruby>救急<rt>きゅうきゅう</rt></ruby>の <ruby>受付<rt>うけつけ</rt></ruby>に いきました。", "sent_bn": "জরুরি বিভাগের রিসেপশনে গেছি।"},
  "検温": {"bn": "তাপমাত্রা মাপা", "jp_ruby": "<ruby>看護師<rt>かんごし</rt></ruby>が <ruby>検温<rt>けんおん</rt></ruby>を しました。", "sent_bn": "নার্স তাপমাত্রা মেপেছেন।"},
  "問診": {"bn": "ডাক্তারের প্রশ্নোত্তর / রোগের ইতিহাস জানা", "jp_ruby": "<ruby>医者<rt>いしゃ</rt></ruby>の <ruby>問診<rt>もんしん</rt></ruby>に <ruby>答<rt>こた</rt></ruby>えました。", "sent_bn": "ডাক্তারের প্রশ্নের উত্তর দিয়েছি।"},
  "投薬": {"bn": "ওষুধ দেওয়া / সেবন", "jp_ruby": "この <ruby>薬<rt>くすり</rt></ruby>は いちにち <ruby>三回<rt>さんかい</rt></ruby> <ruby>投薬<rt>とうやく</rt></ruby>します。", "sent_bn": "এই ওষুধটা দিনে তিনবার খেতে হবে।"},
  "病棟": {"bn": "হাসপাতালের ওয়ার্ড", "jp_ruby": "<ruby>病棟<rt>びょうとう</rt></ruby>の <ruby>面会<rt>めんかい</rt></ruby>に いきました。", "sent_bn": "হাসপাতালের ওয়ার্ডে দেখা করতে গেছি।"},
  "救急車": {"bn": "অ্যাম্বুলেন্স", "jp_ruby": "<ruby>救急車<rt>きゅうきゅうしゃ</rt></ruby>を よびました。", "sent_bn": "অ্যাম্বুলেন্স ডেকেছি।"},
  "診断書": {"bn": "ডাক্তারি প্রমাণপত্র", "jp_ruby": "<ruby>会社<rt>かいしゃ</rt></ruby>に だす <ruby>診断書<rt>しんだんしょ</rt></ruby>を もらいました。", "sent_bn": "অফিসে জমা দেওয়ার জন্য ডাক্তারি প্রমাণপত্র নিয়েছি।"},
  "診察券": {"bn": "হাসপাতালের রেজিস্ট্রেশন কার্ড", "jp_ruby": "<ruby>診察券<rt>しんさつけん</rt></ruby>を もって <ruby>病院<rt>びょういん</rt></ruby>に いきます。", "sent_bn": "রেজিস্ট্রেশন কার্ড নিয়ে হাসপাতালে যাই।"},
  "車いす": {"bn": "হুইলচেয়ার", "jp_ruby": "<ruby>病院<rt>びょういん</rt></ruby>で <ruby>車<rt>くるま</rt></ruby>いすを かりました。", "sent_bn": "হাসপাতাল থেকে হুইলচেয়ার ধার করেছি।"},
  "発熱": {"bn": "জ্বর ওঠা", "jp_ruby": "きのうから <ruby>発熱<rt>はつねつ</rt></ruby>が あります。", "sent_bn": "গতকাল থেকে জ্বর আছে।"},
  "体調": {"bn": "শরীরের অবস্থা / স্বাস্থ্য", "jp_ruby": "きょうは <ruby>体調<rt>たいちょう</rt></ruby>が いいです。", "sent_bn": "আজ শরীরের অবস্থা ভালো।"},
  "口座": {"bn": "(ব্যাংক) অ্যাকাউন্ট", "jp_ruby": "<ruby>銀行<rt>ぎんこう</rt></ruby>で あたらしい <ruby>口座<rt>こうざ</rt></ruby>を つくりました。", "sent_bn": "ব্যাংকে নতুন অ্যাকাউন্ট খুলেছি।"},
  "振込": {"bn": "টাকা পাঠানো / ট্রান্সফার", "jp_ruby": "<ruby>銀行<rt>ぎんこう</rt></ruby>から お<ruby>金<rt>かね</rt></ruby>を <ruby>振<rt>ふ</rt></ruby>り<ruby>込<rt>こ</rt></ruby>みました。", "sent_bn": "ব্যাংক থেকে টাকা ট্রান্সফার করেছি।"},
  "引出し": {"bn": "(ব্যাংক থেকে টাকা) তোলা", "jp_ruby": "<ruby>銀行<rt>ぎんこう</rt></ruby>で お<ruby>金<rt>かね</rt></ruby>の <ruby>引<rt>ひ</rt></ruby>き<ruby>出<rt>だ</rt></ruby>しを しました。", "sent_bn": "ব্যাংকে টাকা তুলেছি।"},
  "手数料": {"bn": "সার্ভিস ফি / কমিশন", "jp_ruby": "<ruby>振込<rt>ふりこみ</rt></ruby>の <ruby>手数料<rt>てすうりょう</rt></ruby>が かかりました。", "sent_bn": "ট্রান্সফারের জন্য সার্ভিস ফি লেগেছে।"},
  "入金": {"bn": "টাকা জমা দেওয়া / জমা", "jp_ruby": "<ruby>口座<rt>こうざ</rt></ruby>に <ruby>入金<rt>にゅうきん</rt></ruby>しました。", "sent_bn": "অ্যাকাউন্টে টাকা জমা করেছি।"},
  "出金": {"bn": "টাকা তোলা", "jp_ruby": "ATMで <ruby>出金<rt>しゅっきん</rt></ruby>します。", "sent_bn": "এটিএম থেকে টাকা তুলব।"},
  "口座番号": {"bn": "অ্যাকাউন্ট নম্বর", "jp_ruby": "<ruby>口座番号<rt>こうざばんごう</rt></ruby>を <ruby>記入<rt>きにゅう</rt></ruby>します。", "sent_bn": "অ্যাকাউন্ট নম্বর লিখব।"},
  "郵便番号": {"bn": "পোস্টাল কোড", "jp_ruby": "<ruby>郵便番号<rt>ゆうびんばんごう</rt></ruby>を おしえてください。", "sent_bn": "পোস্টাল কোডটা বলুন প্লিজ।"},
  "受取人": {"bn": "প্রাপক", "jp_ruby": "<ruby>受取人<rt>うけとりにん</rt></ruby>の <ruby>名前<rt>なまえ</rt></ruby>を かきます。", "sent_bn": "প্রাপকের নাম লিখি।"},
  "送り状": {"bn": "পাঠানোর রশিদ / কনসাইনমেন্ট নোট", "jp_ruby": "<ruby>小包<rt>こづつみ</rt></ruby>に <ruby>送り状<rt>おくりじょう</rt></ruby>を はります。", "sent_bn": "পার্সেলে পাঠানোর রশিদ লাগাই।"},
  "郵便受け": {"bn": "মেইলবক্স", "jp_ruby": "<ruby>郵便受<rt>ゆうびんうけ</rt></ruby>けに <ruby>手紙<rt>てがみ</rt></ruby>が はいっていました。", "sent_bn": "মেইলবক্সে চিঠি ছিল।"},
  "キャッシュカード": {"bn": "ক্যাশ কার্ড / এটিএম কার্ড", "jp_ruby": "<ruby>キャッシュカード<rt>キャッシュカード</rt></ruby>と <ruby>通帳<rt>つうちょう</rt></ruby>を もって いきます。", "sent_bn": "ক্যাশ কার্ড ও পাসবুক নিয়ে যাই।"},
  "為替レート": {"bn": "বিনিময় হার", "jp_ruby": "きょうの <ruby>為替レート<rt>かわせレート</rt></ruby>を みました。", "sent_bn": "আজকের বিনিময় হার দেখেছি।"},
  "履歴書": {"bn": "সিভি / জীবনবৃত্তান্ত", "jp_ruby": "<ruby>面接<rt>めんせつ</rt></ruby>の まえに <ruby>履歴書<rt>りれきしょ</rt></ruby>を かきました。", "sent_bn": "ইন্টারভিউয়ের আগে সিভি লিখেছি।"},
  "有給": {"bn": "বেতনসহ ছুটি / পেইড লিভ", "jp_ruby": "<ruby>有給<rt>ゆうきゅう</rt></ruby>で やすみを とりました。", "sent_bn": "বেতনসহ ছুটি নিয়েছি।"},
  "職場": {"bn": "কর্মস্থল / অফিস", "jp_ruby": "あたらしい <ruby>職場<rt>しょくば</rt></ruby>に なじんできました。", "sent_bn": "নতুন কর্মস্থলে মানিয়ে নিচ্ছি।"},
  "社員": {"bn": "কোম্পানির কর্মচারী", "jp_ruby": "この <ruby>会社<rt>かいしゃ</rt></ruby>には <ruby>社員<rt>しゃいん</rt></ruby>が おおいです。", "sent_bn": "এই কোম্পানিতে কর্মচারী বেশি।"},
  "打ち合わせ": {"bn": "আলোচনা / পূর্ব-বৈঠক", "jp_ruby": "<ruby>上司<rt>じょうし</rt></ruby>と あした <ruby>会議<rt>かいぎ</rt></ruby>の <ruby>打ち合わせ<rt>うちあわせ</rt></ruby>が あります。", "sent_bn": "আগামীকাল বসের সাথে মিটিং নিয়ে আলোচনা আছে।"},
  "福利厚生": {"bn": "কর্মচারী কল্যাণ সুবিধা", "jp_ruby": "<ruby>福利厚生<rt>ふくりこうせい</rt></ruby>が しっかりしています。", "sent_bn": "কর্মচারী কল্যাণ সুবিধা ভালো আছে।"},
  "就活": {"bn": "চাকরির খোঁজ", "jp_ruby": "あした <ruby>就活<rt>しゅうかつ</rt></ruby>で <ruby>面接<rt>めんせつ</rt></ruby>を うけます。", "sent_bn": "আগামীকাল চাকরির খোঁজে ইন্টারভিউ দেব।"},
  "内定": {"bn": "(চাকরির) প্রাথমিক গ্রহণ / অফার", "jp_ruby": "<ruby>内定<rt>ないてい</rt></ruby>を もらいました。", "sent_bn": "চাকরির অফার পেয়েছি।"},
  "退勤": {"bn": "কাজ শেষ করে অফিস ছেড়ে যাওয়া", "jp_ruby": "きょうは はやく <ruby>退勤<rt>たいきん</rt></ruby>します。", "sent_bn": "আজ তাড়াতাড়ি অফিস ছেড়ে যাব।"},
  "給与明細": {"bn": "বেতনের বিবরণী / পেইস্লিপ", "jp_ruby": "<ruby>給与明細<rt>きゅうよめいさい</rt></ruby>を かくにんしました。", "sent_bn": "বেতনের বিবরণী দেখে নিয়েছি।"},
  "有給休暇": {"bn": "বেতনসহ ছুটি", "jp_ruby": "らいしゅう <ruby>有給休暇<rt>ゆうきゅうきゅうか</rt></ruby>を とります。", "sent_bn": "পরের সপ্তাহে বেতনসহ ছুটি নেব।"},
  "部署": {"bn": "বিভাগ / ডিপার্টমেন্ট", "jp_ruby": "この <ruby>部署<rt>ぶしょ</rt></ruby>は にぎやかです。", "sent_bn": "এই বিভাগটা প্রাণবন্ত।"},
  "面接官": {"bn": "ইন্টারভিউকারী", "jp_ruby": "<ruby>面接官<rt>めんせつかん</rt></ruby>の <ruby>質問<rt>しつもん</rt></ruby>に <ruby>答<rt>こた</rt></ruby>えました。", "sent_bn": "ইন্টারভিউকারীর প্রশ্নের উত্তর দিয়েছি।"},
  "職務経歴書": {"bn": "কাজের অভিজ্ঞতার বিবরণী / রিজিউমে", "jp_ruby": "<ruby>職務経歴書<rt>しょくむけいれきしょ</rt></ruby>も いっしょに だします。", "sent_bn": "কাজের অভিজ্ঞতার বিবরণীও সঙ্গে জমা দেব।"},
  "残業代": {"bn": "ওভারটাইম ভাতা", "jp_ruby": "きのうの <ruby>残業代<rt>ざんぎょうだい</rt></ruby>が はいりました。", "sent_bn": "গতকালের ওভারটাইম ভাতা পেয়েছি।"},
  "始業": {"bn": "কাজ শুরুর সময়", "jp_ruby": "<ruby>始業<rt>しぎょう</rt></ruby>は <ruby>九時<rt>くじ</rt></ruby>です。", "sent_bn": "কাজ শুরু নটায়।"},
  "終業": {"bn": "কাজ শেষের সময়", "jp_ruby": "<ruby>終業<rt>しゅうぎょう</rt></ruby>は <ruby>六時<rt>ろくじ</rt></ruby>です。", "sent_bn": "কাজ শেষ ছটায়।"},
  "退社": {"bn": "কোম্পানি ছেড়ে যাওয়া / পদত্যাগ", "jp_ruby": "<ruby>会社<rt>かいしゃ</rt></ruby>を <ruby>退社<rt>たいしゃ</rt></ruby>する <ruby>予定<rt>よてい</rt></ruby>です。", "sent_bn": "কোম্পানি ছেড়ে যাওয়ার পরিকল্পনা আছে।"},
  "遅延": {"bn": "দেরি / বিলম্ব", "jp_ruby": "<ruby>電車<rt>でんしゃ</rt></ruby>が <ruby>遅延<rt>ちえん</rt></ruby>したので、<ruby>会社<rt>かいしゃ</rt></ruby>に おくれました。", "sent_bn": "ট্রেন দেরি করায় অফিসে দেরিতে পৌঁছেছি।"},
  "路線": {"bn": "(বাস/ট্রেনের) লাইন", "jp_ruby": "この <ruby>路線<rt>ろせん</rt></ruby>は <ruby>駅<rt>えき</rt></ruby>から <ruby>空港<rt>くうこう</rt></ruby>まで <ruby>行<rt>い</rt></ruby>きます。", "sent_bn": "এই লাইনটি স্টেশন থেকে বিমানবন্দর পর্যন্ত যায়।"},
  "乗り換え": {"bn": "গাড়ি বদলানো / ট্রান্সফার", "jp_ruby": "<ruby>駅<rt>えき</rt></ruby>で <ruby>乗<rt>の</rt></ruby>り<ruby>換<rt>か</rt></ruby>えを します。", "sent_bn": "স্টেশনে গাড়ি বদলাব।"},
  "改札口": {"bn": "টিকিট গেট", "jp_ruby": "<ruby>改札口<rt>かいさつぐち</rt></ruby>で <ruby>切符<rt>きっぷ</rt></ruby>を みせました。", "sent_bn": "টিকিট গেটে টিকিট দেখিয়েছি।"},
  "案内板": {"bn": "নির্দেশনা বোর্ড", "jp_ruby": "<ruby>案内板<rt>あんないばん</rt></ruby>を みて <ruby>出口<rt>でぐち</rt></ruby>を さがしました。", "sent_bn": "নির্দেশনা বোর্ড দেখে বের হওয়ার পথ খুঁজেছি।"},
  "遅延証明書": {"bn": "দেরির প্রমাণপত্র", "jp_ruby": "<ruby>電車<rt>でんしゃ</rt></ruby>が おくれたので、<ruby>遅延証明書<rt>ちえんしょうめいしょ</rt></ruby>を もらいました。", "sent_bn": "ট্রেন দেরি করায় দেরির প্রমাণপত্র নিয়েছি।"},
  "定期代": {"bn": "কমিউটার পাসের খরচ", "jp_ruby": "<ruby>定期代<rt>ていきだい</rt></ruby>を <ruby>会社<rt>かいしゃ</rt></ruby>に だしました。", "sent_bn": "কমিউটার পাসের খরচ অফিসে জমা দিয়েছি।"},
  "乗車券": {"bn": "যাত্রীর টিকিট", "jp_ruby": "<ruby>乗車券<rt>じょうしゃけん</rt></ruby>を <ruby>買<rt>か</rt></ruby>いました。", "sent_bn": "ট্রেনের টিকিট কিনেছি।"},
  "快速": {"bn": "দ্রুতগতির ট্রেন / এক্সপ্রেস", "jp_ruby": "<ruby>快速<rt>かいそく</rt></ruby>の <ruby>電車<rt>でんしゃ</rt></ruby>に <ruby>乗<rt>の</rt></ruby>りました。", "sent_bn": "দ্রুতগতির ট্রেনে উঠেছি।"},
  "各駅停車": {"bn": "সব স্টেশনে থামা ট্রেন / লোকাল", "jp_ruby": "<ruby>各駅停車<rt>かくえきていしゃ</rt></ruby>は おそいですが、<ruby>安<rt>やす</rt></ruby>いです。", "sent_bn": "লোকাল ট্রেন ধীর কিন্তু সস্তা।"},
  "バス停": {"bn": "বাস স্টপ", "jp_ruby": "<ruby>バス停<rt>バスてい</rt></ruby>で バスを まっています。", "sent_bn": "বাস স্টপে বাসের অপেক্ষা করছি।"},
  "降車": {"bn": "গাড়ি থেকে নামা", "jp_ruby": "つぎの <ruby>駅<rt>えき</rt></ruby>で <ruby>降車<rt>こうしゃ</rt></ruby>します。", "sent_bn": "পরের স্টেশনে নামব।"},
  "管理人": {"bn": "ব্যবস্থাপক / দারোয়ান-কর্মকর্তা", "jp_ruby": "<ruby>管理人<rt>かんりにん</rt></ruby>が <ruby>玄関<rt>げんかん</rt></ruby>を <ruby>掃除<rt>そうじ</rt></ruby>しています。", "sent_bn": "ব্যবস্থাপক প্রবেশদ্বার পরিষ্কার করছেন।"},
  "鍵": {"bn": "চাবি", "jp_ruby": "<ruby>部屋<rt>へや</rt></ruby>の <ruby>鍵<rt>かぎ</rt></ruby>を なくしたので、<ruby>管理人<rt>かんりにん</rt></ruby>に いいました。", "sent_bn": "ঘরের চাবি হারিয়ে ফেলায় ব্যবস্থাপককে বলেছি।"},
  "ゴミ出し": {"bn": "গ্যারবেজ বের করে দেওয়া", "jp_ruby": "あしたは <ruby>ゴミ出<rt>ごみだ</rt></ruby>しの ひです。", "sent_bn": "আগামীকাল গ্যারবেজ বের করার দিন।"},
  "契約書": {"bn": "লিখিত চুক্তিপত্র", "jp_ruby": "<ruby>契約書<rt>けいやくしょ</rt></ruby>に <ruby>署名<rt>しょめい</rt></ruby>しました。", "sent_bn": "চুক্তিপত্রে স্বাক্ষর করেছি।"},
  "風呂": {"bn": "স্নান / বাথটাব", "jp_ruby": "きょうは あついので <ruby>風呂<rt>ふろ</rt></ruby>に はいりました。", "sent_bn": "আজ গরম বলে স্নান করেছি।"},
  "寝室": {"bn": "শয়নকক্ষ / বেডরুম", "jp_ruby": "<ruby>寝室<rt>しんしつ</rt></ruby>は しずかで くらしやすいです。", "sent_bn": "বেডরুমটা শান্ত ও আরামদায়ক।"},
  "リビング": {"bn": "লিভিং রুম", "jp_ruby": "<ruby>リビング<rt>リビング</rt></ruby>で みんなと <ruby>話<rt>はな</rt></ruby>します。", "sent_bn": "লিভিং রুমে সবাইর সাথে কথা বলি।"},
  "賃貸": {"bn": "ভাড়ার বাড়ি / ভাড়া দেওয়া", "jp_ruby": "<ruby>賃貸<rt>ちんたい</rt></ruby>の <ruby>部屋<rt>へや</rt></ruby>を さがしています。", "sent_bn": "ভাড়ার ঘর খুঁজছি।"},
  "ベランダ": {"bn": "ব্যালকনি", "jp_ruby": "<ruby>ベランダ<rt>ベランダ</rt></ruby>で <ruby>洗濯<rt>せんたく</rt></ruby>を ほしました。", "sent_bn": "ব্যালকনিতে কাপড় শুকিয়েছি।"},
  "洗面所": {"bn": "ওয়াশরুম / ধোয়ার ঘর", "jp_ruby": "<ruby>洗面所<rt>せんめんじょ</rt></ruby>で <ruby>手<rt>て</rt></ruby>を あらいました。", "sent_bn": "ওয়াশরুমে হাত ধুয়েছি।"},
  "収納": {"bn": "রাখার জায়গা / স্টোরেজ", "jp_ruby": "<ruby>収納<rt>しゅうのう</rt></ruby>が おおくて べんりです。", "sent_bn": "রাখার জায়গা বেশি, সুবিধাজনক।"},
  "敷金": {"bn": "জামানত / সিকিউরিটি ডিপোজিট", "jp_ruby": "<ruby>部屋<rt>へや</rt></ruby>を かりるとき、<ruby>敷金<rt>しききん</rt></ruby>を はらいました。", "sent_bn": "ঘর ভাড়া নেওয়ার সময় জামানত দিয়েছি।"},
  "礼金": {"bn": "ভাড়ার অগ্রিম ফি (রেইকিন)", "jp_ruby": "<ruby>礼金<rt>れいきん</rt></ruby>は かえってきません。", "sent_bn": "রেইকিন ফেরত আসে না।"},
  "更新料": {"bn": "চুক্তি নবায়ন ফি", "jp_ruby": "<ruby>契約<rt>けいやく</rt></ruby>の <ruby>更新料<rt>こうしんりょう</rt></ruby>を はらいました。", "sent_bn": "চুক্তি নবায়নের ফি দিয়েছি।"},
  "ゴミ袋": {"bn": "গ্যারবেজ ব্যাগ", "jp_ruby": "<ruby>ゴミ袋<rt>ごみぶくろ</rt></ruby>を <ruby>買<rt>か</rt></ruby>ってきました。", "sent_bn": "গ্যারবেজ ব্যাগ কিনে এনেছি।"},
  "搬入": {"bn": "আসবাবপত্র ভেতরে নিয়ে আসা", "jp_ruby": "あした <ruby>家具<rt>かぐ</rt></ruby>の <ruby>搬入<rt>はんにゅう</rt></ruby>を します。", "sent_bn": "আগামীকাল আসবাবপত্র নিয়ে আসব।"},
  "大家さん": {"bn": "বাড়ির মালিক", "jp_ruby": "<ruby>大家さん<rt>おおやさん</rt></ruby>に <ruby>鍵<rt>かぎ</rt></ruby>を あずけました。", "sent_bn": "বাড়ির মালিকের কাছে চাবি রেখে দিয়েছি।"},
  "市役所": {"bn": "সিটি হল / পৌরসভা", "jp_ruby": "<ruby>市役所<rt>しやくしょ</rt></ruby>で <ruby>住民票<rt>じゅうみんひょう</rt></ruby>を とりました。", "sent_bn": "সিটি হল থেকে বাসিন্দা প্রমাণপত্র নিয়েছি।"},
  "区役所": {"bn": "ওয়ার্ড অফিস", "jp_ruby": "<ruby>区役所<rt>くやくしょ</rt></ruby>で <ruby>届<rt>とど</rt></ruby>けを だしました。", "sent_bn": "ওয়ার্ড অফিসে নোটিশ জমা দিয়েছি।"},
  "住民票": {"bn": "বাসিন্দা প্রমাণপত্র", "jp_ruby": "<ruby>市役所<rt>しやくしょ</rt></ruby>で <ruby>住民票<rt>じゅうみんひょう</rt></ruby>を とりました。", "sent_bn": "সিটি হল থেকে বাসিন্দা প্রমাণপত্র নিয়েছি।"},
  "届け出": {"bn": "নোটিশ / রিপোর্ট জমা দেওয়া", "jp_ruby": "<ruby>引越<rt>ひっこ</rt></ruby>しの <ruby>届<rt>とど</rt></ruby>け<ruby>出<rt>で</rt></ruby>を しました。", "sent_bn": "বাসা বদলের নোটিশ দিয়েছি।"},
  "証明書": {"bn": "প্রমাণপত্র", "jp_ruby": "<ruby>学校<rt>がっこう</rt></ruby>から <ruby>証明書<rt>しょうめいしょ</rt></ruby>を もらいました。", "sent_bn": "স্কুল থেকে প্রমাণপত্র নিয়েছি।"},
  "ビザ": {"bn": "ভিসা", "jp_ruby": "<ruby>ビザ<rt>ビザ</rt></ruby>の <ruby>更新<rt>こうしん</rt></ruby>を しました。", "sent_bn": "ভিসা নবায়ন করেছি।"},
  "年金": {"bn": "পেনশন", "jp_ruby": "きょう <ruby>年金<rt>ねんきん</rt></ruby>が はいりました。", "sent_bn": "আজ পেনশন এসেছে।"},
  "添付": {"bn": "(কাগজ) সঙ্গে যুক্ত করা", "jp_ruby": "<ruby>書類<rt>しょるい</rt></ruby>を <ruby>添付<rt>てんぷ</rt></ruby>します。", "sent_bn": "কাগজপত্র সংযুক্ত করব।"},
  "認可": {"bn": "অনুমোদন / লাইসেন্স", "jp_ruby": "<ruby>認可<rt>にんか</rt></ruby>が おりました。", "sent_bn": "অনুমোদন এসে গেছে।"},
  "申請書": {"bn": "আবেদনপত্র", "jp_ruby": "<ruby>申請書<rt>しんせいしょ</rt></ruby>に <ruby>記入<rt>きにゅう</rt></ruby>します。", "sent_bn": "আবেদনপত্র পূরণ করব।"},
  "添付書類": {"bn": "সংযুক্ত কাগজপত্র", "jp_ruby": "<ruby>添付書類<rt>てんぷしょるい</rt></ruby>を すべて <ruby>揃<rt>そろ</rt></ruby>えました。", "sent_bn": "সংযুক্ত কাগজপত্র সব জোগাড় করেছি।"},
  "更新": {"bn": "নবায়ন", "jp_ruby": "<ruby>パスポート<rt>パスポート</rt></ruby>を <ruby>更新<rt>こうしん</rt></ruby>します。", "sent_bn": "পাসপোর্ট নবায়ন করব।"},
  "印鑑証明": {"bn": "সিলের নিবন্ধন প্রমাণপত্র", "jp_ruby": "<ruby>印鑑証明<rt>いんかんしょうめい</rt></ruby>を もらいました。", "sent_bn": "সিলের নিবন্ধন প্রমাণপত্র নিয়েছি।"},
  "戸籍謄本": {"bn": "পারিবারিক নিবন্ধনের সরকারি কপি", "jp_ruby": "<ruby>戸籍謄本<rt>こせきとうほん</rt></ruby>を だしました。", "sent_bn": "পারিবারিক নিবন্ধনের সরকারি কপি জমা দিয়েছি।"},
  "控え": {"bn": "নকল / কপি", "jp_ruby": "<ruby>控<rt>ひか</rt></ruby>えを もって かえりました。", "sent_bn": "কপি নিয়ে ফিরেছি।"},
  "有効期限": {"bn": "মেয়াদ / বৈধতার শেষ তারিখ", "jp_ruby": "<ruby>有効期限<rt>ゆうこうきげん</rt></ruby>を かくにんしてください。", "sent_bn": "মেয়াদ শেষের তারিখ দেখে নিন।"},
};

const toHira = (s) => String(s || "")
  .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

const KANA = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", を: "o", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
};
const COMBO = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja", じゅ: "ju", じょ: "jo",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  ファ: "fa", フィ: "fi", フェ: "fe", フォ: "fo",
  ヴァ: "va", ヴィ: "vi", ヴェ: "ve", ヴォ: "vo",
  ティ: "ti", ディ: "di", トゥ: "tu", ドゥ: "du",
};
function toRomaji(reading) {
  const s = toHira(reading);
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    if (COMBO[two]) { out += COMBO[two]; i++; continue; }
    const ch = s[i];
    if (ch === "ー") {
      const m = out.match(/([aiueo])$/);
      if (m) out += m[1];
      continue;
    }
    if (ch === "っ") {
      const next = COMBO[s.slice(i + 1, i + 3)] || KANA[s[i + 1]] || "";
      if (next && "kstpgbdzc".includes(next[0])) out += next[0];
      continue;
    }
    if (KANA[ch]) out += KANA[ch];
    else out += ch;
  }
  return out;
}

const stripRuby = (s) => s.replace(/<ruby>(.*?)<rt>.*?<\/rt><\/ruby>/g, "$1");
const domainForWord = {};
const DOMAIN_WORDS = {
  "shop": ["値段", "レシート", "お釣り", "クレジットカード", "領収書", "卸売", "支払い", "値札", "割引券", "品揃え", "袋詰め", "決済", "現金払い", "棚卸し", "買い物かご", "サービス料", "税込", "税抜"],
  "hospital": ["医院", "処方箋", "看護師", "健康診断", "保証書", "救急", "検温", "問診", "投薬", "病棟", "救急車", "診断書", "診察券", "車いす", "発熱", "体調"],
  "bank_post": ["口座", "振込", "引出し", "手数料", "入金", "出金", "口座番号", "郵便番号", "受取人", "送り状", "郵便受け", "キャッシュカード", "為替レート"],
  "work": ["履歴書", "有給", "職場", "社員", "打ち合わせ", "福利厚生", "就活", "内定", "退勤", "給与明細", "有給休暇", "部署", "面接官", "職務経歴書", "残業代", "始業", "終業", "退社"],
  "transport": ["遅延", "路線", "乗り換え", "改札口", "案内板", "遅延証明書", "定期代", "乗車券", "快速", "各駅停車", "バス停", "降車"],
  "housing": ["管理人", "鍵", "ゴミ出し", "契約書", "風呂", "寝室", "リビング", "賃貸", "ベランダ", "洗面所", "収納", "敷金", "礼金", "更新料", "ゴミ袋", "搬入", "大家さん"],
  "government": ["市役所", "区役所", "住民票", "届け出", "証明書", "ビザ", "年金", "添付", "認可", "申請書", "添付書類", "更新", "印鑑証明", "戸籍謄本", "控え", "有効期限"],
};
for (const [dom, ws] of Object.entries(DOMAIN_WORDS)) {
  for (const w of ws) domainForWord[w] = dom;
}

const words = [];
const domainCounts = {};
for (const [word, entry] of Object.entries(AUTHORED)) {
  const jm = jmdict.entries[word];
  if (!jm) throw new Error(`Word not in JMdict reference: ${word}`);
  const domain = domainForWord[word];
  if (!domain || !domainIds.has(domain)) throw new Error(`No valid Life domain for ${word}`);
  const reading = jm.reb[0];
  const senseIdx = SENSE_INDEX[word] || 0;
  const sense = jm.senses[senseIdx] || jm.senses[0];
  const meaningEn = sense.gloss.slice(0, 3).join("; ");
  const romaji = toRomaji(reading);
  const ruby = entry.jp_ruby;
  const japanese = stripRuby(ruby);
  const noRuby = ruby.replace(/<ruby>.*?<\/ruby>/g, "");
  if (stripRuby(ruby) !== japanese) throw new Error(`Ruby strip mismatch: ${word}`);
  if (ruby.includes("（") || ruby.includes("(")) throw new Error(`Parentheses ruby: ${word}`);
  if (ruby.split("<ruby>").length !== ruby.split("</ruby>").length
    || ruby.split("<rt>").length !== ruby.split("</rt>").length) throw new Error(`Broken ruby tags: ${word}`);
  if (/[\u3400-\u9fff]/.test(noRuby)) throw new Error(`Un-ruby kanji in sentence: ${word}`);
  if (/[A-Za-z]/.test(entry.bn + entry.sent_bn)) throw new Error(`Latin in Bangla: ${word}`);
  if (!japanese.includes(word) && !japanese.includes(word.replace(/[^\u3040-\u30ff]/g, ""))) {
    /* okurigana-split target word (e.g. 振込 → 振り込み) must still appear via ruby-stripped base segments */
    const bases = [...ruby.matchAll(/<ruby>(.*?)<rt>/g)].map((m) => m[1]).join("");
    if (!bases.includes(word)) throw new Error(`Target word absent from sentence: ${word}`);
  }
  const rec = {
    id: `w_life_${word}`,
    word,
    reading,
    romaji,
    meaning_bn: entry.bn,
    meaning_en: meaningEn,
    type: "",
    pos: sense.pos[0] || "",
    topics: [],
    jlpt: null,
    ruby: word === toHira(word) ? "" : `<ruby>${word}<rt>${reading}</rt></ruby>`,
    tts: reading,
    lifeDomains: [domain],
    source: "JMdict (EDRDG, CC BY-SA 4.0)",
    example: {
      japanese,
      japanese_ruby: ruby,
      reading: "",
      romaji: "",
      meaning_bn: entry.sent_bn,
      meaningEn: "",
      ruby,
      tts: japanese,
      situationBn: lifeRef.domains.find((d) => d.id === domain).bn,
      lifeDomains: [domain],
    },
  };
  if (pitches[word] && Array.isArray(pitches[word].accents) && pitches[word].accents.length) {
    rec.pitchAccent = { accents: pitches[word].accents, source: "unidic" };
  }
  words.push(rec);
  domainCounts[domain] = (domainCounts[domain] || 0) + 1;
}

if (words.length !== 110 || Object.keys(jmdict.entries).length !== 110) {
  throw new Error(`Expected 110 words, got ${words.length}`);
}
const out = {
  generatedBy: "scripts/apply-step15-life-words.js",
  source: jmdict.source,
  sourceUrl: jmdict.sourceUrl,
  license: jmdict.license,
  copyright: jmdict.copyright,
  wordCount: words.length,
  pitchCount: words.filter((w) => w.pitchAccent).length,
  domainCounts,
  words,
};
const outPath = path.join(ROOT, "data", "life-words.json");
fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");
console.log("Before: VOCAB 8030 words, 0 Step-15 Life words");
console.log(`After: ${words.length} new Life words (pitch matched: ${out.pitchCount}, empty: ${words.length - out.pitchCount})`);
console.log("Per-domain:", JSON.stringify(domainCounts));
console.log(`Wrote ${path.relative(ROOT, outPath)}`);

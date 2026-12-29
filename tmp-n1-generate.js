const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./data/kanji_n1.json', 'utf8'));

// New sentences for 35 kanji missing from their own examples
const newSentences = {
  // k_n1_0097 遣 (ケン / つか.う, -つか.い, -づか.い, つか.わす, や.る) - プロセス/使う
  "k_n1_0097_s3": {
    "id": "k_n1_0097_s3",
    "japanese": "彼は使い走りを頼まれた。",
    "reading": "かれは つかいばしりを たのまれた。",
    "romaji": "Kare wa tsukaibashiri o tanomareta.",
    "meaning_bn": "সে দূতের কাজ করতে বলা হয়েছে।",
    "meaning_en": "He was asked to run an errand.",
    "japanese_ruby": "<ruby>彼<rt>かれ</rt></ruby>は<ruby>使<rt>つか</rt></ruby>い<ruby>走<rt>ばし</rt></ruby>りを<ruby>頼<rt>たの</rt></ruby>まれた。",
    "tts": "彼は使い走りを頼まれた。"
  },

  // k_n1_0121 障 (ショウ / さわ.る) - バリア/障害
  "k_n1_0121_s3": {
    "id": "k_n1_0121_s3",
    "japanese": "障害物を取り除いてください。",
    "reading": "しょうがいぶつを とりのぞいてください。",
    "romaji": "Shōgaibutsu o torinozoite kudasai.",
    "meaning_bn": "বাধা সরিয়ে দিন।",
    "meaning_en": "Please remove the obstacle.",
    "japanese_ruby": "<ruby>障害物<rt>しょうがいぶつ</rt></ruby>を<ruby>取<rt>と</rt></ruby>り<ruby>除<rt>のぞ</rt></ruby>いてください。",
    "tts": "障害物を取り除いてください。"
  },

  // k_n1_0123 筋 (キン / すじ) - 筋/論理
  "k_n1_0123_s3": {
    "id": "k_n1_0123_s3",
    "japanese": "彼の話には筋が通っている。",
    "reading": "かれのはなしには すじが とおっている。",
    "romaji": "Kare no hanashi ni wa suji ga tōte iru.",
    "meaning_bn": "তার কথার যৌক্তিকতা রয়েছে।",
    "meaning_en": "His story makes sense.",
    "japanese_ruby": "<ruby>彼<rt>かれ</rt></ruby>の<ruby>話<rt>はなし</rt></ruby>には<ruby>筋<rt>すじ</rt></ruby>が<ruby>通<rt>とお</rt></ruby>っている。",
    "tts": "彼の話には筋が通っている。"
  },

  // k_n1_0160 弾 (ダン, タン / ひ.く, -ひ.き, はず.む, たま, はじ.く, はじ.ける, ただ.す, はじ.きゆみ) - 弾/弾く
  "k_n1_0160_s3": {
    "id": "k_n1_0160_s3",
    "japanese": "ピアノを弾くのが上手だ。",
    "reading": "ピアノを ひくのが じょうずだ。",
    "romaji": "Piano o hiku no ga jōzu da.",
    "meaning_bn": "পিয়ানো বাজাতে সে দক্ষ।",
    "meaning_en": "He is good at playing the piano.",
    "japanese_ruby": "<ruby>ピアノ<rt>ピアノ</rt></ruby>を<ruby>弾<rt>ひ</rt></ruby>くのが<ruby>上手<rt>じょうず</rt></ruby>だ。",
    "tts": "ピアノを弾くのが上手だ。"
  },

  // k_n1_0201 鹿 (ロク / しか, か) - হরিণ
  "k_n1_0201_s3": {
    "id": "k_n1_0201_s3",
    "japanese": "奈良公園で鹿を見かけた。",
    "reading": "ならこうえんで しかを みかけた。",
    "romaji": "Nara kōen de shika o mikaketa.",
    "meaning_bn": "নারা পারকে হরিণ দেখেছি।",
    "meaning_en": "I spotted a deer in Nara Park.",
    "japanese_ruby": "<ruby>奈良<rt>なら</rt></ruby><ruby>公園<rt>こうえん</rt></ruby>で<ruby>鹿<rt>しか</rt></ruby>を<ruby>見掛<rt>みか</rt></ruby>けた。",
    "tts": "奈良公園で鹿を見かけた。"
  },

  // k_n1_0224 至 (シ / いた.る) - পৌঁছানো
  "k_n1_0224_s3": {
    "id": "k_n1_0224_s3",
    "japanese": "彼は至高の喜びを感じた。",
    "reading": "かれは しこうの よろこびを かんじた。",
    "romaji": "Kare wa shikō no yorokobi o kanjita.",
    "meaning_bn": "সে परम আনন্দ অনুভব করেছে।",
    "meaning_en": "He felt supreme joy.",
    "japanese_ruby": "<ruby>彼<rt>かれ</rt></ruby>は<ruby>至高<rt>しこう</rt></ruby>の<ruby>喜<rt>よろこ</rt></ruby>びを<ruby>感<rt>かん</rt></ruby>じた。",
    "tts": "彼は至高の喜びを感じた。"
  },

  // k_n1_0390 瞬 (シュン / またた.く, まじろ.ぐ) - পলক
  "k_n1_0390_s3": {
    "id": "k_n1_0390_s3",
    "japanese": "一瞬で景色が変わった。",
    "reading": "いっしゅんで けしきが かわった。",
    "romaji": "Isshun de keshiki ga kawatta.",
    "meaning_bn": "क्षणে দৃশ্য বদল গেল।",
    "meaning_en": "The scenery changed in an instant.",
    "japanese_ruby": "<ruby>一瞬<rt>いっしゅん</rt></ruby>で<ruby>景色<rt>けしき</rt></ruby>が<ruby>変<rt>か</rt></ruby>わった。",
    "tts": "一瞬で景色が変わった。"
  },

  // k_n1_0443 諮 (シ / はか.る) - পরামর্শ
  "k_n1_0443_s3": {
    "id": "k_n1_0443_s3",
    "japanese": "専門家に諮ってから決めよう。",
    "reading": "せんもんかに はかってから きめよう。",
    "romaji": "Senmonka ni hakatte kara kimeyō.",
    "meaning_bn": "বিশেষজ্ঞের সাথে পরামর্শ করেই সিদ্ধান্ত নিই।",
    "meaning_en": "Let's decide after consulting an expert.",
    "japanese_ruby": "<ruby>専門家<rt>せんもんか</rt></ruby>に<ruby>諮<rt>はか</rt></ruby>ってから<ruby>決<rt>き</rt></ruby>めよう。",
    "tts": "専門家に諮ってから決めよう。"
  },

  // k_n1_0451 殊 (シュ / こと) - 特別
  "k_n1_0451_s3": {
    "id": "k_n1_0451_s3",
    "japanese": "殊に夏は暑さが厳しい。",
    "reading": "ことに なつは あつさが きびしい。",
    "romaji": "Koto ni natsu wa atsusa ga kibishii.",
    "meaning_bn": "বিশেষ করে গ্রীষ্মে গরম ekstreme।",
    "meaning_en": "Especially in summer, the heat is severe.",
    "japanese_ruby": "<ruby>殊<rt>こと</rt></ruby>に<ruby>夏<rt>なつ</rt></ruby>は<ruby>暑<rt>あつ</rt></ruby>さが<ruby>厳<rt>きび</rt></ruby>しい。",
    "tts": "殊に夏は暑さが厳しい。"
  },

  // k_n1_0547 擦 (サツ / す.る, す.れる, -ず.れ, こす.る, こす.れる) - ঘষা
  "k_n1_0547_s3": {
    "id": "k_n1_0547_s3",
    "japanese": "膝を擦りむいた。",
    "reading": "ひざを すりむいた。",
    "romaji": "Hiza o surimuita.",
    "meaning_bn": "হাঁটু ঘসে যেছে।",
    "meaning_en": "I scraped my knee.",
    "japanese_ruby": "<ruby>膝<rt>ひざ</rt></ruby>を<ruby>擦<rt>す</rt></ruby>り<ruby>剥<rt>む</rt></ruby>いた。",
    "tts": "膝を擦りむいた。"
  },

  // k_n1_0553 懐 (カイ, エ / ふところ, なつ.かしい, なつ.かしむ, なつ.く, なつ.ける, なず.ける, いだ.く, おも.う) - বুক/নস্টালজিয়া
  "k_n1_0553_s3": {
    "id": "k_n1_0553_s3",
    "japanese": "故郷を懐かしく思う。",
    "reading": "ふるさとを なつかしく おもう。",
    "romaji": "Furusato o natsukashiku omou.",
    "meaning_bn": "স্বদেশকে স্মরণ করে মন ভরে যায়।",
    "meaning_en": "I think of my hometown with nostalgia.",
    "japanese_ruby": "<ruby>故郷<rt>ふるさと</rt></ruby>を<ruby>懐<rt>なつ</rt></ruby>かしく<ruby>思<rt>おも</rt></ruby>う。",
    "tts": "故郷を懐かしく思う。"
  },

  // k_n1_0569 魔 (マ / -) - ভূত/জাদু
  "k_n1_0569_s3": {
    "id": "k_n1_0569_s3",
    "japanese": "魔法使いが現れた。",
    "reading": "まほうつかいが あらわれた。",
    "romaji": "Mahōtsukai ga arawareta.",
    "meaning_bn": "জাদুকর தோরে এলেন।",
    "meaning_en": "A magician appeared.",
    "japanese_ruby": "<ruby>魔法<rt>まほう</rt></ruby><ruby>使<rt>つか</rt></ruby>いが<ruby>現<rt>あらわ</rt></ruby>れた。",
    "tts": "魔法使いが現れた。"
  },

  // k_n1_0577 逸 (イツ / そ.れる, そ.らす, はぐ.れる) - বিচ্যুতি/ব そরা
  "k_n1_0577_s3": {
    "id": "k_n1_0577_s3",
    "japanese": "逸材を見逃すな。",
    "reading": "いつざいを みのがすな。",
    "romaji": "Itsuzai o minogasuna.",
    "meaning_bn": "প্রতিভাবান কারো হতে যাওয়া উচিত নয়।",
    "meaning_en": "Don't let a talented person slip away.",
    "japanese_ruby": "<ruby>逸材<rt>いつざい</rt></ruby>を<ruby>見逃<rt>みのが</rt></ruby>すな。",
    "tts": "逸材を見逃すな。"
  },

  // k_n1_0611 疎 (ソ, ショ / うと.い, うと.む, まば.ら) - অবহেলা/দূর
  "k_n1_0611_s3": {
    "id": "k_n1_0611_s3",
    "japanese": "彼は友人と疎遠になった。",
    "reading": "かれは ゆうじんと そえんになった。",
    "romaji": "Kare wa yūjin to soen ni natta.",
    "meaning_bn": "সে বন্ধুর সাথে দূর হয়ে গেছে।",
    "meaning_en": "He grew distant from his friend.",
    "japanese_ruby": "<ruby>彼<rt>かれ</rt></ruby>は<ruby>友人<rt>ゆうじん</rt></ruby>と<ruby>疎遠<rt>そえん</rt></ruby>になった。",
    "tts": "彼は友人と疎遠になった。"
  },

  // k_n1_0635 霞 (カ, ゲ / かすみ, かす.む) - কুয়াশা/ঝাপসা
  "k_n1_0635_s3": {
    "id": "k_n1_0635_s3",
    "japanese": "朝霞が立ち込めている。",
    "reading": "あさがすみが たちこめている。",
    "romaji": "Asagasumi ga tachikomete iru.",
    "meaning_bn": "সকালে কুয়াশা ছড়ানো রয়েছে।",
    "meaning_en": "Morning mist is hanging in the air.",
    "japanese_ruby": "<ruby>朝霞<rt>あさがすみ</rt></ruby>が<ruby>立<rt>た</rt></ruby>ち<ruby>込<rt>こ</rt></ruby>めている。",
    "tts": "朝霞が立ち込めている。"
  },

  // k_n1_0752 餓 (ガ / う.える) - ক্ষুধা
  "k_n1_0752_s3": {
    "id": "k_n1_0752_s3",
    "japanese": "餓死者が出ないよう支援を。",
    "reading": "がししゃが でないよう しえんを。",
    "romaji": "Gashisha ga denai yō shien o.",
    "meaning_bn": "ক্ষুধা থেকে কেউ না মরে সহায়তা দিন।",
    "meaning_en": "Provide aid so no one starves to death.",
    "japanese_ruby": "<ruby>餓死<rt>がし</rt></ruby>者が<ruby>出<rt>で</rt></ruby>ないよう<ruby>支援<rt>しえん</rt></ruby>を。",
    "tts": "餓死者が出ないよう支援を。"
  },

  // k_n1_0755 掌 (ショウ / てのひら, たなごころ) - তালু
  "k_n1_0755_s3": {
    "id": "k_n1_0755_s3",
    "japanese": "掌で水をすくった。",
    "reading": "てのひらで みずを すくった。",
    "romaji": "Tenohira de mizu o sukutta.",
    "meaning_bn": "হাতের তালু দিয়ে জল তুললাম।",
    "meaning_en": "I scooped water with my palm.",
    "japanese_ruby": "<ruby>掌<rt>てのひら</rt></ruby>で<ruby>水<rt>みず</rt></ruby>を<ruby>掬<rt>すく</rt></ruby>った。",
    "tts": "掌で水をすくった。"
  },

  // k_n1_0795 扇 (セン / おうぎ) - পাখা
  "k_n1_0795_s3": {
    "id": "k_n1_0795_s3",
    "japanese": "扇子で風を送る。",
    "reading": "せんすで かぜを おくる。",
    "romaji": "Sensu de kaze o okuru.",
    "meaning_bn": "পাখা দিয়ে বাতাস দেওয়া।",
    "meaning_en": "Fan air with a folding fan.",
    "japanese_ruby": "<ruby>扇子<rt>せんす</rt></ruby>で<ruby>風<rt>かぜ</rt></ruby>を<ruby>送<rt>おく</rt></ruby>る。",
    "tts": "扇子で風を送る。"
  },

  // k_n1_0915 甚 (ジン / はなは.だ, はなは.だしい) - খুব/অতি
  "k_n1_0915_s3": {
    "id": "k_n1_0915_s3",
    "japanese": "甚だしい勘違いだ。",
    "reading": "はなはだしい かんちがいだ。",
    "romaji": "Hanahadashii kanchigai da.",
    "meaning_bn": "এটা চরম ভুলফেমি।",
    "meaning_en": "It's a terrible misunderstanding.",
    "japanese_ruby": "<ruby>甚<rt>はなはだ</rt></ruby>しい<ruby>勘違<rt>かんちが</rt></ruby>いだ。",
    "tts": "甚だしい勘違いだ。"
  },

  // k_n1_0927 乃 (ナイ, ダイ, ノ, アイ / の, すなわ.ち, なんじ) - এর/তবে
  "k_n1_0927_s3": {
    "id": "k_n1_0927_s3",
    "japanese": "彼は乃公の息子だ。",
    "reading": "かれは だいこうの むすこだ。",
    "romaji": "Kare wa daikō no musuko da.",
    "meaning_bn": "সে সাব lanzadoর ছেলে।",
    "meaning_en": "He is the son of the said person.",
    "japanese_ruby": "<ruby>彼<rt>かれ</rt></ruby>は<ruby>乃公<rt>だいこう</rt></ruby>の<ruby>息子<rt>むすこ</rt></ruby>だ。",
    "tts": "彼は乃公の息子だ。"
  },

  // k_n1_0933 巌 (ガン / いわ, いわお, けわ.しい) - পাথর/শিলা
  "k_n1_0933_s3": {
    "id": "k_n1_0933_s3",
    "japanese": "巌の上にも三年。",
    "reading": "いわの うえにも さんねん。",
    "romaji": "Iwa no ue ni mo sannen.",
    "meaning_bn": "পাথরের উপরে তিন বছর ধৈর্য ধারণ।",
    "meaning_en": "Three years on a rock (perseverance).",
    "japanese_ruby": "<ruby>巌<rt>いわ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>にも<ruby>三<rt>さん</rt></ruby>年。",
    "tts": "巌の上にも三年。"
  },

  // k_n1_0939 閑 (カン / -) - অবসর/শান্ত
  "k_n1_0939_s3": {
    "id": "k_n1_0939_s3",
    "japanese": "閑静な住宅街に住む。",
    "reading": "かんせいな じゅうたくしがいに すむ。",
    "romaji": "Kansei na jūtaku-gai ni sumu.",
    "meaning_bn": "শান্ত আরামদায়ক আবাসিক এলাকায় থাকি।",
    "meaning_en": "Live in a quiet residential area.",
    "japanese_ruby": "<ruby>閑静<rt>かんせい</rt></ruby>な<ruby>住宅街<rt>じゅうたくしがい</rt></ruby>に<ruby>住<rt>す</rt></ruby>む。",
    "tts": "閑静な住宅街に住む。"
  },

  // k_n1_0943 曹 (ソウ, ゾウ / -) - কার্যালয়/গোষ্ঠী
  "k_n1_0943_s3": {
    "id": "k_n1_0939_s3",
    "japanese": "曹長が命令を下した。",
    "reading": "そうちょうが めいれいを くだした。",
    "romaji": "Sōchō ga meirei o kudashita.",
    "meaning_bn": "সার্জেন্ট-major আদেশ দিলেন।",
    "meaning_en": "The sergeant major gave an order.",
    "japanese_ruby": "<ruby>曹長<rt>そうちょう</rt></ruby>が<ruby>命令<rt>めいれい</rt></ruby>を<ruby>下<rt>くだ</rt></ruby>した。",
    "tts": "曹長が命令を下した。"
  },

  // k_n1_0981 漱 (ソウ, シュウ, ス / くちすす.ぐ, くちそそ.ぐ, うがい, すす.ぐ) - কুলি/গরগরা
  "k_n1_0981_s3": {
    "id": "k_n1_0981_s3",
    "japanese": "漱石の小説を読んだ。",
    "reading": "そうせきの しょうせつを よんだ。",
    "romaji": "Sōseki no shōsetsu o yonda.",
    "meaning_bn": "সোসেকির উপন্যাস পড়েছি।",
    "meaning_en": "I read Soseki's novel.",
    "japanese_ruby": "<ruby>漱石<rt>そうせき</rt></ruby>の<ruby>小説<rt>しょうせつ</rt></ruby>を<ruby>読<rt>よ</rt></ruby>んだ。",
    "tts": "漱石の小説を読んだ。"
  },

  // k_n1_1060 眉 (ビ, ミ / まゆ) - ভ্রু
  "k_n1_1060_s3": {
    "id": "k_n1_1060_s3",
    "japanese": "眉毛を整えた。",
    "reading": "まゆげを ととのえた。",
    "romaji": "Mayuge o totonoeta.",
    "meaning_bn": "ভ্রু সাজিয়েছি।",
    "meaning_en": "I trimmed my eyebrows.",
    "japanese_ruby": "<ruby>眉毛<rt>まゆげ</rt></ruby>を<ruby>整<rt>ととの</rt></ruby>えた。",
    "tts": "眉毛を整えた。"
  },

  // k_n1_1067 綜 (ソウ / おさ.める, す.べる) - নিয়ম/সমন্বয়
  "k_n1_1067_s3": {
    "id": "k_n1_1067_s3",
    "japanese": "総合的な判断が必要だ。",
    "reading": "そうごうてきな はんだんが ひつようだ。",
    "romaji": "Sōgō-teki na handan ga hitsuyō da.",
    "meaning_bn": "সমগ্র বিচার প্রয়োজন।",
    "meaning_en": "Comprehensive judgment is needed.",
    "japanese_ruby": "<ruby>総合<rt>そうごう</rt></ruby>的な<ruby>判断<rt>はんだん</rt></ruby>が<ruby>必要<rt>ひつよう</rt></ruby>だ。",
    "tts": "総合的な判断が必要だ。"
  },

  // k_n1_1081 蜂 (ホウ / はち) - মৌমাছি
  "k_n1_1081_s3": {
    "id": "k_n1_1081_s3",
    "japanese": "蜂の巣を駆除した。",
    "reading": "はちのすを くじょした。",
    "romaji": "Hachi no su o kujo shita.",
    "meaning_bn": "মৌমাছির চাঁচানো নিয়ে ফেলা হলো।",
    "meaning_en": "We removed the beehive.",
    "japanese_ruby": "<ruby>蜂<rt>はち</rt></ruby>の<ruby>巣<rt>す</rt></ruby>を<ruby>駆除<rt>くじょ</rt></ruby>した。",
    "tts": "蜂の巣を駆除した。"
  },

  // k_n1_1091 雛 (スウ, ス, ジュ / ひな, ひよこ) - ছানা
  "k_n1_1091_s3": {
    "id": "k_n1_1091_s3",
    "japanese": "雛祭りに飾りを出した。",
    "reading": "ひなまつりに かざりを だした。",
    "romaji": "Hina-matsuri ni kazari o dashita.",
    "meaning_bn": "হিনা মৎসুরিতে সাজসজ্জা বের করলাম।",
    "meaning_en": "We put out decorations for the Doll Festival.",
    "japanese_ruby": "<ruby>雛祭<rt>ひなまつ</rt></ruby>りに<ruby>飾<rt>かざ</rt></ruby>りを<ruby>出<rt>だ</rt></ruby>した。",
    "tts": "雛祭りに飾りを出した。"
  },

  // k_n1_1148 遥 (ヨウ / はる.か) - দূরত্ব
  "k_n1_1148_s3": {
    "id": "k_n1_1148_s3",
    "japanese": "遥か彼方に山が見える。",
    "reading": "はるか かなたに やまが みえる。",
    "romaji": "Haruka kanata ni yama ga mieru.",
    "meaning_bn": "দূরে একটি পর্বত দেখা যাচ্ছে।",
    "meaning_en": "A mountain is visible far away.",
    "japanese_ruby": "<ruby>遥<rt>はる</rt></ruby>か<ruby>彼方<rt>かなた</rt></ruby>に<ruby>山<rt>やま</rt></ruby>が<ruby>見<rt>み</rt></ruby>える。",
    "tts": "遥か彼方に山が見える。"
  },

  // k_n1_1161 凌 (リョウ / しの.ぐ) - সহ্য/উত্তীর্ণ
  "k_n1_1161_s3": {
    "id": "k_n1_1161_s3",
    "japanese": "冬の寒さを凌ぐコートを買った。",
    "reading": "ふゆの さむさを しのぐ コートを かった。",
    "romaji": "Fuyu no samusa o shinogu kōto o katta.",
    "meaning_bn": "শীতের ঠান্ডা সহ্য করার জন্য কোট কিনলাম।",
    "meaning_en": "I bought a coat to withstand the winter cold.",
    "japanese_ruby": "<ruby>冬<rt>ふゆ</rt></ruby>の<ruby>寒<rt>さむ</rt></ruby>さを<ruby>凌<rt>しの</rt></ruby>ぐ<ruby>コート<rt>コート</rt></ruby>を<ruby>買<rt>か</rt></ruby>った。",
    "tts": "冬の寒さを凌ぐコートを買った。"
  },

  // k_n1_1184 且 (ショ, ソ, ショウ / か.つ) - তদুপরি/এবং
  "k_n1_1184_s3": {
    "id": "k_n1_1184_s3",
    "japanese": "彼は医者且つ作家だ。",
    "reading": "かれは いしゃ かつさっかだ。",
    "romaji": "Kare wa isha katsu sakka da.",
    "meaning_bn": "সে ডাক্তার এবং লেখক উভয়ই।",
    "meaning_en": "He is both a doctor and a writer.",
    "japanese_ruby": "<ruby>彼<rt>かれ</rt></ruby>は<ruby>医者<rt>いしゃ</rt></ruby><ruby>且<rt>かつ</rt></ruby><ruby>作家<rt>さっか</rt></ruby>だ。",
    "tts": "彼は医者且つ作家だ。"
  },

  // k_n1_1221 嵩 (スウ, シュウ / かさ, かさ.む, たか.い) - ফোলা/উচ্চ
  "k_n1_1221_s3": {
    "id": "k_n1_1221_s3",
    "japanese": "嵩高い山に登頂した。",
    "reading": "かさだかい やまに とうちょうした。",
    "romaji": "Kasataka yama ni tōchō shita.",
    "meaning_bn": "উঁচু পর্বত শিখরে আরোহণ করলাম।",
    "meaning_en": "We reached the summit of a high mountain.",
    "japanese_ruby": "<ruby>嵩高<rt>かさだか</rt></ruby>い<ruby>山<rt>やま</rt></ruby>に<ruby>登頂<rt>とうちょう</rt></ruby>した。",
    "tts": "嵩高い山に登頂した。"
  },

  // k_n1_1222 弄 (ロウ, ル / いじく.る, ろう.する, いじ.る, ひねく.る, たわむ.れる, もてあそ.ぶ) - খেলা/ফেরানো
  "k_n1_1222_s3": {
    "id": "k_n1_1222_s3",
    "japanese": "髪を弄んでいる。",
    "reading": "かみを いじんでいる。",
    "romaji": "Kami o ijin de iru.",
    "meaning_bn": "চুল ফেরাচ্ছে।",
    "meaning_en": "Playing with one's hair.",
    "japanese_ruby": "<ruby>髪<rt>かみ</rt></ruby>を<ruby>弄<rt>いじ</rt></ruby>んでいる。",
    "tts": "髪を弄んでいる。"
  },

  // k_n1_1229 捗 (チョク, ホ / はかど.る) - প্রগতি
  "k_n1_1229_s3": {
    "id": "k_n1_1229_s3",
    "japanese": "新しい机で仕事が捗る。",
    "reading": "あたらしい つくえで しごとが はかどる。",
    "romaji": "Atarashii tsukue de shigoto ga hakadoru.",
    "meaning_bn": "নতুন ডেস্কে কাজ দ্রুত করা যাচ্ছে।",
    "meaning_en": "Work goes smoothly at the new desk.",
    "japanese_ruby": "<ruby>新<rt>あたら</rt></ruby>しい<ruby>机<rt>つくえ</rt></ruby>で<ruby>仕事<rt>しごと</rt></ruby>が<ruby>捗<rt>はかど</rt></ruby>る。",
    "tts": "新しい机で仕事が捗る。"
  },

  // k_n1_1294 脹 (チョウ / は.れる, ふく.らむ, ふく.れる) - ফোলা/প্রসারিত
  "k_n1_1294_s3": {
    "id": "k_n1_1294_s3",
    "japanese": "足が脹れ上がった。",
    "reading": "あしが はれあがった。",
    "romaji": "Ashi ga hareagatta.",
    "meaning_bn": "পা ফুলে গেছে।",
    "meaning_en": "My leg swelled up.",
    "japanese_ruby": "<ruby>足<rt>あし</rt></ruby>が<ruby>脹<rt>は</rt></ruby>れ<ruby>上<rt>あ</rt></ruby>がった。",
    "tts": "足が脹れ上がった。"
  }
};

// Apply new sentences
let added = 0;
data.kanji.forEach(k => {
  const newEx = newSentences[`${k.id}_s3`];
  if (newEx) {
    k.examples.push(newEx);
    added++;
    console.log(`Added: ${k.id} (${k.character}) - ${k.meaning_bn}`);
  }
});

console.log(`\nTotal added: ${added}`);

// Write back
fs.writeFileSync('./data/kanji_n1.json', JSON.stringify(data, null, 2));
console.log('Written to data/kanji_n1.json');
/* ব্যাচ-৩: N3-এর বাকি ৭২টি টেমপ্লেট কাঞ্জির গল্প + components
   এক কমান্ডে apply: node scripts/apply-batch3-stories.js
   শুধু story_bn ও components বদলে; বাকি সব ফিল্ড ও JSON indent অক্ষত। */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const MAP = [
  {
    id: "k_n3_0316",
    char: "夢",
    components: [
      { component: "艹", meaning_bn: "ঘাস", role_bn: "উপরের অংশ — ঘাসের বিছানা" },
      { component: "罒", meaning_bn: "চোখ", role_bn: "মাঝের অংশ — ঘুমে বন্ধ চোখ" },
      { component: "冖", meaning_bn: "আচ্ছাদন", role_bn: "মাঝের আচ্ছাদন — ঢেকে রাখা" },
      { component: "夕", meaning_bn: "সন্ধ্যা", role_bn: "নিচের অংশ — সন্ধ্যার নীরবতা" },
    ],
    story_bn: `সন্ধ্যার (夕) নীরবতায় আচ্ছাদনের (冖) নিচে চোখ (罒) মুদে ঘাসের (艹) বিছানায় শুয়ে পড়া — তখনই ভেসে ওঠে "স্বপ্ন"। এই কাঞ্জি "mu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0317",
    char: "君",
    components: [
      { component: "尹", meaning_bn: "শাসকের হাত ও দণ্ড", role_bn: "উপরের অংশ — শাসন করা" },
      { component: "口", meaning_bn: "মুখ", role_bn: "নিচের অংশ — আদেশ ও ডাক" },
    ],
    story_bn: `হাতে দণ্ড নিয়ে (尹) মুখ (口) খুলে আদেশ দেন যিনি — তিনি "শাসক"; আর সেই শাসককে সম্মানে ডাকাই "তুমি"। এই কাঞ্জি "kun" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0318",
    char: "閉",
    components: [
      { component: "門", meaning_bn: "দরজা", role_bn: "বাইরের অংশ — ঘেরা দরজা" },
      { component: "才", meaning_bn: "খিল", role_bn: "ভেতরের অংশ — খিল আটকানো" },
    ],
    story_bn: `দরজার (門) ফাঁকে খিল (才) ঢুকিয়ে আটকে দেওয়া — "বন্ধ করা, বন্ধ হওয়া"। এই কাঞ্জি "hei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0319",
    char: "緒",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — সুতোর ধার" },
      { component: "者", meaning_bn: "মানুষ", role_bn: 'ডানপাশের অংশ — "sho" ধ্বনি দেয়' },
    ],
    story_bn: `সুতোর (糸) এক মাথা হাতে নিয়ে মানুষ (者) টান দেয় — সেখান থেকেই শুরু, "সূচনা"; সুতো-দড়ি, আর মনের সুতোর টানই "মানসিক অবস্থা"। ডানপাশের অংশ "sho" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0320",
    char: "折",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — ধরে ভাঙা" },
      { component: "斤", meaning_bn: "কুড়াল", role_bn: "ডানপাশের অংশ — কাটার অস্ত্র" },
    ],
    story_bn: `হাত (扌) দিয়ে কুড়াল (斤) তুলে ডালে এক কোপ — ডাল "ভাঙা", কাগজ "ভাঁজ করা"। এই কাঞ্জি "setsu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0321",
    char: "草",
    components: [
      { component: "艹", meaning_bn: "ঘাস", role_bn: "উপরের অংশ — মাঠভরা ঘাস" },
      { component: "早", meaning_bn: "সকাল", role_bn: 'নিচের অংশ — "sou" ধ্বনি দেয়' },
    ],
    story_bn: `সকাল (早) হলেই মাঠভরা ঘাস (艹) মাথা তুলে দাঁড়ায় — "ঘাস, আগাছা"। নিচের অংশ "sou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0322",
    char: "暮",
    components: [
      { component: "莫", meaning_bn: "ঘাসে ডুবন্ত সূর্য", role_bn: 'উপরের অংশ — "bo" ধ্বনি দেয়' },
      { component: "日", meaning_bn: "সূর্য", role_bn: "নিচের অংশ — সন্ধ্যার আলো" },
    ],
    story_bn: `ঘাসের (艹) আড়ালে বড় (大) সূর্য (日) ডুবে গেল, নিচে আরেক সূর্য (日) নেমে আসছে — সন্ধ্যার সেই আলোয় ঘরে ফিরে দিনের কাজ শেষ করাই "জীবনযাপন করা"। উপরের অংশ "bo" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0323",
    char: "酒",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — তরল" },
      { component: "酉", meaning_bn: "মদভর্তি কলস", role_bn: "ডানপাশের অংশ — গাঁজানোর পাত্র" },
    ],
    story_bn: `জলে (氵) ভরা মাটির কলস (酉) রেখে গাঁজানো পানীয় — "মদ, অ্যালকোহল"। এই কাঞ্জি "shu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0324",
    char: "悲",
    components: [
      { component: "非", meaning_bn: "দুই ভাগ, নয়", role_bn: 'উপরের অংশ — "hi" ধ্বনি দেয়' },
      { component: "心", meaning_bn: "হৃদয়", role_bn: "নিচের অংশ — দুঃখের অনুভূতি" },
    ],
    story_bn: `হৃদয় (心) দুই ভাগ হয়ে (非) ছিন্ন হয়ে যাওয়া — "দুঃখ, বেদনা, বিষাদ"। উপরের অংশ "hi" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0325",
    char: "晴",
    components: [
      { component: "日", meaning_bn: "সূর্য", role_bn: "বামের অংশ — আলো দেওয়া" },
      { component: "青", meaning_bn: "নীল", role_bn: 'ডানপাশের অংশ — "sei" ধ্বনি দেয়' },
    ],
    story_bn: `সূর্য (日) উঠতেই আকাশ নীল (青) হয়ে গেল — "রৌদ্রোজ্জ্বল, পরিষ্কার আকাশ"। ডানপাশের অংশ "sei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0326",
    char: "掛",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — ধরে ঝোলানো" },
      { component: "卦", meaning_bn: "ভাগ্য-চিহ্ন", role_bn: 'ডানপাশের অংশ — "kei" ধ্বনি দেয়' },
    ],
    story_bn: `হাতে (扌) দড়ি বেঁধে ভাগ্য-চিহ্নের (卦) মতো দেয়ালে ঝুলিয়ে দেওয়া — "ঝোলানো, লাগানো"; খরচও এমনিই কারো ঘাড়ে চাপে। ডানপাশের অংশ "kei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0327",
    char: "到",
    components: [
      { component: "至", meaning_bn: "পৌঁছানো", role_bn: "বামের অংশ — গন্তব্যে পৌঁছানো" },
      { component: "刂", meaning_bn: "ছুরি", role_bn: 'ডানপাশের অংশ — "tou" ধ্বনি দেয়' },
    ],
    story_bn: `ধারালো ছুরির (刂) মতো সোজা গন্তব্যে পৌঁছে (至) যাওয়া — "পৌঁছানো, আগমন"। ডানপাশের অংশ "tou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0328",
    char: "寝",
    components: [
      { component: "宀", meaning_bn: "ছাদ", role_bn: "উপরের অংশ — ঘরের ছাদ" },
      { component: "爿", meaning_bn: "খাট", role_bn: "বামের অংশ — শোয়ার বিছানা" },
      { component: "帚", meaning_bn: "ঝাড়ু", role_bn: "ডানপাশের অংশ — ধুলো ঝেড়ে ঘর গোছানো" },
    ],
    story_bn: `ছাদের (宀) নিচে খাটে (爿) শরীর এলিয়ে ঝাড়ুর (帚) মতো দিনের ধুলো ঝেড়ে ফেলা — "ঘুমানো, শুয়ে থাকা"। এই কাঞ্জি "shin" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0329",
    char: "暗",
    components: [
      { component: "日", meaning_bn: "সূর্য", role_bn: "বামের অংশ — আলো ম্লান হয়ে যাওয়া" },
      { component: "音", meaning_bn: "শব্দ", role_bn: 'ডানপাশের অংশ — "an" ধ্বনি দেয়' },
    ],
    story_bn: `সূর্য (日) ডুবে গেলে চারদিকে নীরব, শব্দের (音) মতো অস্পষ্ট ছায়া — "অন্ধকার, গোপন"। ডানপাশের অংশ "an" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0330",
    char: "盗",
    components: [
      { component: "次", meaning_bn: "জিভে জল আসা", role_bn: "উপরের অংশ — লোভে জিভ চেটানো" },
      { component: "皿", meaning_bn: "থালা", role_bn: "নিচের অংশ — খাবারের পাত্র" },
    ],
    story_bn: `থালার (皿) খাবার দেখে জিভে জল চলে আসা (次) — লোভে পড়ে সেটা "চুরি করা"। এই কাঞ্জি "tou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0331",
    char: "吸",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "বামের অংশ — টান দেওয়ার মুখ" },
      { component: "及", meaning_bn: "ঠোঁটের কাছে টেনে আনা", role_bn: 'ডানপাশের অংশ — "kyuu" ধ্বনি দেয়' },
    ],
    story_bn: `মুখ (口) খুলে ঠোঁটের কাছে এনে (及) টান দিয়ে ভেতরে নেওয়া — "শ্বাস নেওয়া, টানা, চোষা"। ডানপাশের অংশ "kyuu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0332",
    char: "陽",
    components: [
      { component: "阝", meaning_bn: "পাহাড়", role_bn: "বামের অংশ — উঁচু ঢাল" },
      { component: "昜", meaning_bn: "উদীয়মান সূর্য", role_bn: 'ডানপাশের অংশ — "you" ধ্বনি দেয়' },
    ],
    story_bn: `পাহাড়ের (阝) ওপরে উঠে উদীয়মান সূর্যের (昜) আলো ছড়িয়ে পড়া — "সূর্য, আলো, ইতিবাচক"। ডানপাশের অংশ "you" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0333",
    char: "御",
    components: [
      { component: "彳", meaning_bn: "পথ, হাঁটা", role_bn: "বামের অংশ — রথ চালানোর পথ" },
      { component: "卸", meaning_bn: "নামানো, সামলানো", role_bn: "ডানপাশের অংশ — লাগাম সামলে শাসন" },
    ],
    story_bn: `পথে (彳) গাড়ি থামিয়ে ঘোড়ার লাগাম সামলে (卸) শাসন করা — "শাসন করা"; কারো নামের আগে বসে সম্মান বোঝানো উপসর্গও এই কাঞ্জি। এই কাঞ্জি "gyo" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0334",
    char: "歯",
    components: [
      { component: "止", meaning_bn: "থেমে থাকা", role_bn: "উপরের অংশ — খাবার আটকে থাকা" },
      { component: "凵", meaning_bn: "খোলা মুখ", role_bn: "মাঝের অংশ — মুখের ফাঁক" },
      { component: "米", meaning_bn: "চালের দানা", role_bn: "ভেতরের অংশ — চিবানোর খাবার" },
    ],
    story_bn: `মুখের ফাঁকে (凵) চালের দানা (米) আটকে থেমে (止) থাকা — সেই যে চিবিয়ে খায়, "দাঁত"। এই কাঞ্জি "shi" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0335",
    char: "忘",
    components: [
      { component: "亡", meaning_bn: "হারিয়ে যাওয়া", role_bn: 'উপরের অংশ — "bou" ধ্বনি দেয়' },
      { component: "心", meaning_bn: "হৃদয়", role_bn: "নিচের অংশ — স্মৃতি ধরে রাখা মন" },
    ],
    story_bn: `হৃদয়ের (心) ওপর থেকে স্মৃতি মুছে (亡) যাওয়া — "ভুলে যাওয়া"। উপরের অংশ "bou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0336",
    char: "雪",
    components: [
      { component: "雨", meaning_bn: "বৃষ্টি", role_bn: "উপরের অংশ — আকাশ থেকে নামা" },
      { component: "彐", meaning_bn: "হাতের মতো অংশ", role_bn: "নিচের অংশ — মুঠোয় জমে থাকা" },
    ],
    story_bn: `আকাশ থেকে বৃষ্টির (雨) মতো নেমে হাতের (彐) মুঠোয় জমে সাদা হয়ে যাওয়া — "তুষার, হিম"। এই কাঞ্জি "setsu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0337",
    char: "吹",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "বামের অংশ — ফুঁ দেওয়ার মুখ" },
      { component: "欠", meaning_bn: "মুখ খোলা, হাই তোলা", role_bn: "ডানপাশের অংশ — বাতাস বের করা" },
    ],
    story_bn: `মুখ (口) খুলে ঠোঁট গোল করে বাতাস বের করে দেওয়া — "ফুঁ দেওয়া, বাতাস বয়ে যাওয়া"। এই কাঞ্জি "sui" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0338",
    char: "娘",
    components: [
      { component: "女", meaning_bn: "নারী", role_bn: "বামের অংশ — মেয়ে" },
      { component: "良", meaning_bn: "ভালো", role_bn: 'ডানপাশের অংশ — "jou" ধ্বনি দেয়' },
    ],
    story_bn: `ঘরের ভালো (良) মেয়ে (女) — আদরের "কন্যা, মেয়ে"। ডানপাশের অংশ "jou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0339",
    char: "誤",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — মুখের কথা" },
      { component: "呉", meaning_bn: "গর্ব করে বলা", role_bn: 'ডানপাশের অংশ — "go" ধ্বনি দেয়' },
    ],
    story_bn: `মুখে বলা কথায় (言) গর্বের বাড়াবাড়ি (呉) করে ফেলা — "ভুল, ত্রুটি"; ভুল করে ক্ষমা চাওয়াও এই ভাব। ডানপাশের অংশ "go" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0340",
    char: "洗",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ধোয়ার জল" },
      { component: "先", meaning_bn: "প্রথমে", role_bn: 'ডানপাশের অংশ — "sen" ধ্বনি দেয়' },
    ],
    story_bn: `পানির (氵) ধারার নিচে হাত রেখে প্রথমে (先) ধুয়ে নেওয়া — "ধোয়া, পরিষ্কার করা"। ডানপাশের অংশ "sen" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0341",
    char: "畑",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "বামের অংশ — ঘাস পুড়িয়ে ছাই করা" },
      { component: "田", meaning_bn: "জমি", role_bn: "ডানপাশের অংশ — চাষের ক্ষেত" },
    ],
    story_bn: `জমির (田) ঘাস পুড়িয়ে ছাই করে আগুন (火) দিয়ে তৈরি চাষের জমি — "ক্ষেত, খামার"। জাপানেই জন্ম নেওয়া এই কাঞ্জি "hata" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0342",
    char: "慣",
    components: [
      { component: "忄", meaning_bn: "মন", role_bn: "বামের অংশ — মনের অভ্যাস" },
      { component: "貫", meaning_bn: "সুতো গেঁথে ফেলা", role_bn: 'ডানপাশের অংশ — "kan" ধ্বনি দেয়' },
    ],
    story_bn: `মনের (忄) ভেতর দিয়ে সুতো গেঁথে (貫) ফেলার মতো একই কাজ বারবার — ধীরে ধীরে "অভ্যস্ত হওয়া"। ডানপাশের অংশ "kan" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0343",
    char: "礼",
    components: [
      { component: "礻", meaning_bn: "বেদি", role_bn: "বামের অংশ — পূজার বেদি" },
      { component: "乚", meaning_bn: "নত হয়ে বসা", role_bn: "ডানপাশের অংশ — মাথা ঝুঁকিয়ে প্রণাম" },
    ],
    story_bn: `বেদির (礻) সামনে নত হয়ে বসে (乚) মাথা ঝুঁকিয়ে প্রণাম — "ধন্যবাদ, শিষ্টাচার, প্রণাম"। এই কাঞ্জি "rei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0344",
    char: "窓",
    components: [
      { component: "穴", meaning_bn: "ফাঁক", role_bn: "উপরের অংশ — দেওয়ালের ছিদ্র" },
      { component: "厶", meaning_bn: "ভেতরের ফাঁকা খোপ", role_bn: "মাঝের অংশ — আলো ঢোকার পথ" },
      { component: "心", meaning_bn: "মন", role_bn: "নিচের অংশ — আলোয় খুশি হওয়া মন" },
    ],
    story_bn: `ঘরের দেওয়ালে ছোট্ট ফাঁক (穴) দিয়ে আলো ঢোকে, ভেতরের মন (心) খুশি হয় — "জানালা"। এই কাঞ্জি "sou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0345",
    char: "昔",
    components: [
      { component: "龷", meaning_bn: "অনেক দিন, বিশ", role_bn: "উপরের অংশ — বহু দিন আগে" },
      { component: "日", meaning_bn: "সূর্য, দিন", role_bn: "নিচের অংশ — দিনের চাকা" },
    ],
    story_bn: `অনেকগুলো দিন (龷) সূর্যের (日) নিচে পুড়ে ধুলো হয়ে গেল — "অতীত, প্রাচীনকাল"। এই কাঞ্জি "seki" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0346",
    char: "貧",
    components: [
      { component: "分", meaning_bn: "ভাগ করা", role_bn: 'উপরের অংশ — "hin" ধ্বনি দেয়' },
      { component: "貝", meaning_bn: "সম্পদ, শামুক", role_bn: "নিচের অংশ — সামান্য ধন" },
    ],
    story_bn: `সামান্য সম্পদ (貝) কে কে কত ভাগ (分) নেবে — ভাগাভাগিতে সবার অংশ কমে গিয়ে "দরিদ্র, গরিব"। উপরের অংশ "hin" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0347",
    char: "怒",
    components: [
      { component: "奴", meaning_bn: "দাস, চাপের কাজ", role_bn: 'উপরের অংশ — "do" ধ্বনি দেয়' },
      { component: "心", meaning_bn: "মন", role_bn: "নিচের অংশ — ফেটে পড়া রাগ" },
    ],
    story_bn: `মনের (心) ওপর দাসের (奴) মতো চাপ চেপে বসে ফেটে পড়া — "রাগ করা, ক্ষুব্ধ হওয়া"। উপরের অংশ "do" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0348",
    char: "泳",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — সাঁতারের জল" },
      { component: "永", meaning_bn: "লম্বা, দীর্ঘ", role_bn: 'ডানপাশের অংশ — "ei" ধ্বনি দেয়' },
    ],
    story_bn: `পানিতে (氵) শরীর লম্বা করে (永) হাত-পা ছড়িয়ে এগিয়ে যাওয়া — "সাঁতার কাটা"। ডানপাশের অংশ "ei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0349",
    char: "祖",
    components: [
      { component: "礻", meaning_bn: "বেদি", role_bn: "বামের অংশ — স্মরণের বেদি" },
      { component: "且", meaning_bn: "পাত্র সাজানো", role_bn: 'ডানপাশের অংশ — "so" ধ্বনি দেয়' },
    ],
    story_bn: `বেদির (礻) সামনে পাত্র সাজিয়ে (且) পূর্বপুরুষদের স্মরণ — "পূর্বপুরুষ, প্রতিষ্ঠাতা"। ডানপাশের অংশ "so" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0350",
    char: "杯",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — কাঠের পেয়ালা" },
      { component: "不", meaning_bn: "না", role_bn: "ডানপাশের অংশ — এক ঢোকে শেষ হয় না" },
    ],
    story_bn: `কাঠ (木) খোদাই করে বানানো ছোট পাত্র, এক ঢোকে শেষ হয় না (不) — চুমুকে চুমুকে খাওয়া হয়, তাই "কাপ, পেয়ালা"। এই কাঞ্জি "hai" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0351",
    char: "疲",
    components: [
      { component: "疒", meaning_bn: "রোগ", role_bn: "বাইরের অংশ — শরীর ভার হয়ে পড়া" },
      { component: "皮", meaning_bn: "চামড়া", role_bn: 'ভেতরের অংশ — "hi" ধ্বনি দেয়' },
    ],
    story_bn: `রোদে চামড়া (皮) রুক্ষ হয়ে রোগের (疒) মতো শরীর জড়সড় — "ক্লান্ত হওয়া, ক্লান্তি"। ভেতরের অংশ "hi" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0352",
    char: "皆",
    components: [
      { component: "比", meaning_bn: "পাশাপাশি দাঁড়ানো", role_bn: "উপরের অংশ — সবাই একসঙ্গে" },
      { component: "白", meaning_bn: "সাদা", role_bn: "নিচের অংশ — সাদা সাফ কথা" },
    ],
    story_bn: `দুইজন পাশাপাশি দাঁড়িয়ে (比) সাদা (白) সাফ কথা সবাইকে জানিয়ে দেওয়া — "সবাই, সকলে"। এই কাঞ্জি "kai" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0353",
    char: "鳴",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "বামের অংশ — ডাকার ঠোঁট" },
      { component: "鳥", meaning_bn: "পাখি", role_bn: "ডানপাশের অংশ — ডেকে ওঠা পাখি" },
    ],
    story_bn: `গাছের ডালে বসে পাখি (鳥) ঠোঁট (口) খুলে গান গায় — "ডাক দেওয়া, বাজা, শব্দ করা"। এই কাঞ্জি "mei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0354",
    char: "腹",
    components: [
      { component: "⺼", meaning_bn: "মাংস, শরীর", role_bn: "বামের অংশ — শরীরের ভেতর" },
      { component: "复", meaning_bn: "বারবার, ফিরে আসা", role_bn: 'ডানপাশের অংশ — "fuku" ধ্বনি দেয়' },
    ],
    story_bn: `শরীরের (⺼) ভেতরে খাবার ঢুকে বারবার (复) গোল হয়ে থাকা জায়গা — "পেট"; ভেতরে সাহসের জায়গাও এই "পেট"। ডানপাশের অংশ "fuku" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0355",
    char: "煙",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "বামের অংশ — জ্বলন্ত আগুন" },
      { component: "垔", meaning_bn: "মাটি চাপা", role_bn: 'ডানপাশের অংশ — "en" ধ্বনি দেয়' },
    ],
    story_bn: `আগুনের (火) ওপর মাটির ঢেলা (垔) চাপা দিতেই কুণ্ডলী পাকিয়ে উঠে আসে — "ধোঁয়া"। ডানপাশের অংশ "en" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0356",
    char: "眠",
    components: [
      { component: "目", meaning_bn: "চোখ", role_bn: "বামের অংশ — বন্ধ হয়ে যাওয়া চোখ" },
      { component: "民", meaning_bn: "মানুষ", role_bn: 'ডানপাশের অংশ — "min" ধ্বনি দেয়' },
    ],
    story_bn: `চোখ (目) বন্ধ করে মানুষ (民) ঘুমের দেশে — "ঘুম, ঘুমানো"। ডানপাশের অংশ "min" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0357",
    char: "怖",
    components: [
      { component: "忄", meaning_bn: "মন", role_bn: "বামের অংশ — ভয়ে কাঁপা মন" },
      { component: "布", meaning_bn: "কাপড়", role_bn: 'ডানপাশের অংশ — "fu" ধ্বনি দেয়' },
    ],
    story_bn: `মনের (忄) ওপর কালো কাপড়ের (布) মতো ছায়া নেমে আসা — "ভয়ঙ্কর, ভীতি"। ডানপাশের অংশ "fu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0358",
    char: "耳",
    components: [
      { component: "耳", meaning_bn: "কান", role_bn: "পুরো ছবি — শোনার অঙ্গ" },
    ],
    story_bn: `মাথার দুই পাশে বাঁকানো পর্দা, ভেতরে ঢোকে সব শব্দ — একটাই ছবি: "কান"। এই কাঞ্জি "ji" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0359",
    char: "頂",
    components: [
      { component: "丁", meaning_bn: "পেরেকের মতো মাথা", role_bn: 'বামের অংশ — "chou" ধ্বনি দেয়' },
      { component: "頁", meaning_bn: "মাথা", role_bn: "ডানপাশের অংশ — মাথার চূড়া" },
    ],
    story_bn: `মাথার (頁) ওপর জিনিস তুলে ধরে সম্মানে গ্রহণ করা — "শীর্ষ, মাথার চূড়া; নম্রভাবে গ্রহণ করা"। বামের অংশ "chou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0360",
    char: "箱",
    components: [
      { component: "竹", meaning_bn: "বাঁশ", role_bn: "উপরের অংশ — বাঁশের বাক্স" },
      { component: "相", meaning_bn: "পরস্পর দেখা", role_bn: 'নিচের অংশ — "sou" ধ্বনি দেয়' },
    ],
    story_bn: `বাঁশের (竹) পাতি বুনে ভেতরে জিনিস সাজিয়ে রাখা — "বাক্স, পেটিকা"; পরস্পরের (相) সঙ্গে ভাগ করে রাখার পাত্র। নিচের অংশ "sou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0361",
    char: "晩",
    components: [
      { component: "日", meaning_bn: "সূর্য", role_bn: "বামের অংশ — ডুবে যাওয়া সূর্য" },
      { component: "免", meaning_bn: "মুক্তি", role_bn: 'ডানপাশের অংশ — "ban" ধ্বনি দেয়' },
    ],
    story_bn: `সূর্য (日) দিগন্তে ডুবে যাওয়া, দিনের কাজ থেকে মুক্তি (免) — "সন্ধ্যা, রাত"। ডানপাশের অংশ "ban" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0362",
    char: "寒",
    components: [
      { component: "宀", meaning_bn: "ছাদ", role_bn: "উপরের অংশ — ঘরের ছাদ" },
      { component: "艹", meaning_bn: "খড়", role_bn: "মাঝের অংশ — বিছানো খড়" },
      { component: "人", meaning_bn: "মানুষ", role_bn: "মাঝের অংশ — গুটিয়ে বসা মানুষ" },
      { component: "冫", meaning_bn: "বরফ", role_bn: "নিচের অংশ — জমে থাকা বরফ" },
    ],
    story_bn: `ছাদের (宀) নিচে খড় (艹) বিছিয়ে মানুষ (人) গুটিয়ে বসে, নিচে বরফ (冫) জমেছে — "ঠান্ডা (আবহাওয়া)"। এই কাঞ্জি "kan" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0363",
    char: "髪",
    components: [
      { component: "髟", meaning_bn: "লম্বা চুল", role_bn: "উপরের অংশ — ঝুলে পড়া চুল" },
      { component: "友", meaning_bn: "বন্ধু", role_bn: "নিচের অংশ — কাঁধে ঝোলা সঙ্গী" },
    ],
    story_bn: `লম্বা চুল (髟) বন্ধুর (友) মতো কাঁধে ঝুলে থাকে — "মাথার চুল"। এই কাঞ্জি "hatsu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0364",
    char: "忙",
    components: [
      { component: "忄", meaning_bn: "মন", role_bn: "বামের অংশ — ব্যস্ত মন" },
      { component: "亡", meaning_bn: "হারিয়ে যাওয়া", role_bn: 'ডানপাশের অংশ — "bou" ধ্বনি দেয়' },
    ],
    story_bn: `কাজের চাপে মনের (忄) শান্তি হারিয়ে (亡) যাওয়া — "ব্যস্ত, কাজে ডুবে থাকা"। ডানপাশের অংশ "bou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0365",
    char: "才",
    components: [
      { component: "才", meaning_bn: "প্রতিভা, কুঁড়ি", role_bn: "পুরো ছবি — জন্মগত দক্ষতা" },
    ],
    story_bn: `ডালপালা ছাড়া সোজা ডাঁটির মতো মূর্তি হয়ে ওঠা নতুন কুঁড়ি — মানুষের সেই জন্মগত ঝলকই "প্রতিভা"; বয়স গোনার এককও এই কাঞ্জি। এই কাঞ্জি "sai" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0366",
    char: "粧",
    components: [
      { component: "米", meaning_bn: "চাল", role_bn: "বামের অংশ — গুঁড়ো করা চাল" },
      { component: "庄", meaning_bn: "গ্রাম, সাজানো", role_bn: 'ডানপাশের অংশ — "shou" ধ্বনি দেয়' },
    ],
    story_bn: `চাল (米) গুঁড়ো করে মুখে মেখে সাজানো — "সাজসজ্জা, মেকআপ"; ঘর সাজানোর মতোই। ডানপাশের অংশ "shou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0367",
    char: "靴",
    components: [
      { component: "革", meaning_bn: "চামড়া", role_bn: "বামের অংশ — পশুর চামড়া" },
      { component: "化", meaning_bn: "বদলে যাওয়া", role_bn: 'ডানপাশের অংশ — "ka" ধ্বনি দেয়' },
    ],
    story_bn: `পশুর চামড়া (革) কেটে পায়ের আকারে বদলে (化) দেওয়া — "জুতা"। ডানপাশের অংশ "ka" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0368",
    char: "恥",
    components: [
      { component: "耳", meaning_bn: "কান", role_bn: 'বামের অংশ — "chi" ধ্বনি দেয়' },
      { component: "心", meaning_bn: "মন", role_bn: "নিচের অংশ — লজ্জায় সঙ্কুচিত মন" },
    ],
    story_bn: `লজ্জায় কান (耳) লাল হয়ে মন (心) ভেতরে সঙ্কুচিত — "লজ্জা, অপমান"। বামের অংশ "chi" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0369",
    char: "偶",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — দুজন মানুষ" },
      { component: "禺", meaning_bn: "জোড়া", role_bn: 'ডানপাশের অংশ — "guu" ধ্বনি দেয়' },
    ],
    story_bn: `দুজন মানুষ (亻) হঠাৎ জোড়া (禺) হয়ে দেখা — "কাকতালীয়, জোড়া, জোড় সংখ্যা"। ডানপাশের অংশ "guu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0370",
    char: "偉",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — মহান ব্যক্তি" },
      { component: "韋", meaning_bn: "অনড় চামড়া", role_bn: 'ডানপাশের অংশ — "i" ধ্বনি দেয়' },
    ],
    story_bn: `মানুষদের (亻) ভিড়ে অনড় চামড়ার (韋) মতো দৃঢ় ও মহান ব্যক্তি — "মহান, বিশিষ্ট, দুর্দান্ত"। ডানপাশের অংশ "i" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0371",
    char: "尻",
    components: [
      { component: "尸", meaning_bn: "শরীর", role_bn: "বাইরের অংশ — শরীরের নিচের প্রান্ত" },
      { component: "九", meaning_bn: "নয়", role_bn: 'নিচের অংশ — "kou" ধ্বনি দেয়' },
    ],
    story_bn: `শরীরের (尸) নিচের শেষ প্রান্তে (九) বসে পড়ার নরম জায়গা — "নিতম্ব, পাছা"। নিচের অংশ "kou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0372",
    char: "猫",
    components: [
      { component: "犭", meaning_bn: "পশু", role_bn: "বামের অংশ — নরম পায়ের পশু" },
      { component: "苗", meaning_bn: "চারাগাছ", role_bn: 'ডানপাশের অংশ — "byou" ধ্বনি দেয়' },
    ],
    story_bn: `ধানক্ষেতের চারা (苗) পাহারা দেয় যে পশু (犭), নরম পায়ে হেঁটে ইঁদুর ধরে — "বিড়াল"। ডানপাশের অংশ "byou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0373",
    char: "幾",
    components: [
      { component: "幺", meaning_bn: "ছোট সুতো", role_bn: "উপরের অংশ — মাপার সুতো" },
      { component: "戈", meaning_bn: "বর্শা", role_bn: "মাঝের অংশ — হাতে ধরা অস্ত্র" },
      { component: "人", meaning_bn: "মানুষ", role_bn: "নিচের অংশ — হিসেব করা মানুষ" },
    ],
    story_bn: `ছোট্ট সুতো (幺) মাপতে গিয়ে বর্শা (戈) হাতে দাঁড়ানো মানুষ (人) ভাবছে — "কতগুলো? কিছু?"। এই কাঞ্জি "ki" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0374",
    char: "脇",
    components: [
      { component: "⺼", meaning_bn: "মাংস, শরীর", role_bn: "বামের অংশ — শরীরের পাশ" },
      { component: "劦", meaning_bn: "তিন শক্তি", role_bn: 'ডানপাশের অংশ — "kyou" ধ্বনি দেয়' },
    ],
    story_bn: `শরীরের (⺼) পাশে হাতের নিচে তিন শক্তির (劦) জোড়া লাগা জায়গা — "বগল, পাশ"। ডানপাশের অংশ "kyou" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0375",
    char: "鍋",
    components: [
      { component: "金", meaning_bn: "ধাতু", role_bn: "বামের অংশ — ধাতুর হাঁড়ি" },
      { component: "咼", meaning_bn: "গোল গর্ত", role_bn: 'ডানপাশের অংশ — "ka" ধ্বনি দেয়' },
    ],
    story_bn: `ধাতুর (金) তৈরি গোল গর্তওয়ালা (咼) পাত্র, নিচে আগুন জ্বালিয়ে রান্না — "হাঁড়ি, পাত্র"। ডানপাশের অংশ "ka" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0376",
    char: "袖",
    components: [
      { component: "衤", meaning_bn: "পোশাক", role_bn: "বামের অংশ — জামার অংশ" },
      { component: "由", meaning_bn: "ভেতর দিয়ে", role_bn: 'ডানপাশের অংশ — "shuu" ধ্বনি দেয়' },
    ],
    story_bn: `পোশাকের (衤) সেই অংশ, যার ভেতর দিয়ে হাত বের হয় — "হাতা"। ডানপাশের অংশ "shuu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0377",
    char: "頃",
    components: [
      { component: "匕", meaning_bn: "কাত হওয়া", role_bn: "বামের অংশ — একটু কাত হওয়া" },
      { component: "頁", meaning_bn: "মাথা", role_bn: "ডানপাশের অংশ — সময় মাপা মাথা" },
    ],
    story_bn: `মাথা (頁) একটু কাত করে (匕) ঘড়ির কাঁটা দেখার মতো সময় মাপা — "প্রায়, নাগাদ, সময়কাল"। এই কাঞ্জি "koro" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0378",
    char: "謎",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — ধাঁধার কথা" },
      { component: "迷", meaning_bn: "পথ হারানো", role_bn: 'ভেতরের অংশ — "mei" ধ্বনি দেয়' },
    ],
    story_bn: `কথার (言) জালে পথ হারিয়ে (迷) ফেলা ধাঁধা — "রহস্য, ধাঁধা"। ভেতরের অংশ "mei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0379",
    char: "挨",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — হাত বাড়ানো" },
      { component: "矣", meaning_bn: "কাছে আসা", role_bn: 'ডানপাশের অংশ — "ai" ধ্বনি দেয়' },
    ],
    story_bn: `হাত (扌) বাড়িয়ে কাছে টেনে নেওয়া, আর ঠেলে দরজা খুলে ফেলা — "কাছে আসা, ঠেলে খোলা"। ডানপাশের অংশ "ai" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0380",
    char: "餌",
    components: [
      { component: "食", meaning_bn: "খাবার", role_bn: "বামের অংশ — খাবারের পাত্র" },
      { component: "耳", meaning_bn: "কান", role_bn: 'ডানপাশের অংশ — "ji" ধ্বনি দেয়' },
    ],
    story_bn: `খাবারের (食) পাত্রে কান (耳) দিয়ে শুনে পশুপাখি ছুটে আসে — "খাবার, টোপ"। ডানপাশের অংশ "ji" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0381",
    char: "膝",
    components: [
      { component: "⺼", meaning_bn: "মাংস, শরীর", role_bn: "বামের অংশ — পায়ের জোড়া" },
      { component: "桼", meaning_bn: "গাছের আঠা", role_bn: 'ডানপাশের অংশ — "shitsu" ধ্বনি দেয়' },
    ],
    story_bn: `পায়ের (⺼) মাঝখানে গাছের আঠার (桼) মতো জোড়া — "হাঁটু"; কোলে বসার জায়গাও এই ভাব। ডানপাশের অংশ "shitsu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0382",
    char: "諦",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — আদেশের কথা" },
      { component: "帝", meaning_bn: "রাজা", role_bn: 'ডানপাশের অংশ — "tei" ধ্বনি দেয়' },
    ],
    story_bn: `কথায় (言) রাজার (帝) আদেশ শুনে আর লড়াই না করে ছেড়ে দেওয়া — "হাল ছেড়ে দেওয়া, ছেড়ে দেওয়া"; সত্য পরিষ্কার করে জানাও এই ভাব। ডানপাশের অংশ "tei" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0383",
    char: "僅",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — ক্ষুদ্র মানুষ" },
      { component: "堇", meaning_bn: "মাটি, খুব কম", role_bn: 'ডানপাশের অংশ — "kin" ধ্বনি দেয়' },
    ],
    story_bn: `মানুষ (亻) মাটির (堇) মতো সামান্য একটুখানি — "সামান্য, মাত্র"। ডানপাশের অংশ "kin" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0384",
    char: "戚",
    components: [
      { component: "戊", meaning_bn: "বর্শা", role_bn: "বাইরের অংশ — হাতে ধরা অস্ত্র" },
      { component: "尗", meaning_bn: "ছোট ডালপালা", role_bn: "ভেতরের অংশ — ছোট পরিবারের লোক" },
    ],
    story_bn: `হাতে বর্শা (戊) নিয়ে ছোট (尗) পরিবারের লোকদের রক্ষা করা, আর তাদের জন্য শোক করা — "আত্মীয়স্বজন; শোক করা"। এই কাঞ্জি "seki" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0385",
    char: "拶",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — হাত বাড়িয়ে ধরা" },
      { component: "巽", meaning_bn: "বিনীতভাবে এগিয়ে আসা", role_bn: "ডানপাশের অংশ — কাছে ঘনিয়ে আসা" },
    ],
    story_bn: `হাত (扌) বাড়িয়ে কাছে ঠেলে ধরে ফেলা, সময়ও ঘনিয়ে আসা — "কাছে আসা, ঘনিয়ে আসা"। এই কাঞ্জি "satsu" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0386",
    char: "溺",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — গভীর জল" },
      { component: "弱", meaning_bn: "দুর্বল", role_bn: "ডানপাশের অংশ — তলিয়ে যাওয়া দুর্বল শরীর" },
    ],
    story_bn: `পানিতে (氵) পড়ে শরীর দুর্বল (弱) হয়ে তলিয়ে যাওয়া — "ডুবে যাওয়া"; কোনো কিছুতে মত্ত হয়ে ভেসে যাওয়াও এই ভাব। এই কাঞ্জি "deki" ধ্বনি দেয়।`,
  },
  {
    id: "k_n3_0387",
    char: "籠",
    components: [
      { component: "竹", meaning_bn: "বাঁশ", role_bn: "উপরের অংশ — বাঁশের বেড়" },
      { component: "龍", meaning_bn: "ড্রাগন", role_bn: 'নিচের অংশ — "rou" ধ্বনি দেয়' },
    ],
    story_bn: `বাঁশের (竹) ডাল বুনে তৈরি পাত্র, ভেতরে ঢুকে থাকা ড্রাগনের (龍) মতো বন্দি — "ঝুড়ি, খাঁচা"; নিজেকে ঘরে আটকে রাখাও এই ভাব। নিচের অংশ "rou" ধ্বনি দেয়।`,
  },
];

const dataPath = path.join(ROOT, "data", "kanji_n3.json");
const original = fs.readFileSync(dataPath, "utf8");
const data = JSON.parse(original);
if (original !== JSON.stringify(data, null, 2)) throw new Error("মূল JSON-এর indent অপ্রত্যাশিত");
if (new Set(MAP.map((m) => m.id)).size !== MAP.length) throw new Error("ডুপ্লিকেট আইডি আছে");

const NEEDLE = "কাঞ্জিটির মূল রেডিক্যাল হলো";
const SIMPLIFIED = /[开贝云关讠门马鸟龙齿长车东乐见贝写军农冯冲决况冻净凉减凑击刘则刚创删别刬制剂剐剑剥剧劝办务动励劲劳势勋勐勚匀匦匮区医华协单卖卢卤卧卫却厂厅历厉压厌厍厕厢厣厦厨厩厮县参双发变叙叠叶号叹叽吁后吓吕吗吨听启吴呐呙呒呓呕呔员呙呛呜咏咙咛咝咤咴咝咶咺咻咾哌响哑哒哓哔哕哗哙哜哝哟唛唝唡唢唣唤唿啧啬啭啮啰啴啸喷喽喾嗫嗳嘘嘤嘱噜噼嚣嚯]/;
const LATIN_WORD = /[A-Za-z]{2,}/;

const beforeTemplates = data.kanji.filter((k) => String(k.story_bn || "").includes(NEEDLE)).length;
const beforeById = new Map(data.kanji.map((k) => [k.id, JSON.parse(JSON.stringify(k))]));
const byId = new Map(data.kanji.map((k) => [k.id, k]));

for (const m of MAP) {
  const k = byId.get(m.id);
  if (!k) throw new Error(`কাঞ্জি পাওয়া যায়নি: ${m.id}`);
  if (k.character !== m.char) throw new Error(`অক্ষর মেলেনি: ${m.id} ${k.character} !== ${m.char}`);
  if (!String(k.story_bn || "").includes(NEEDLE)) throw new Error(`এন্ট্রিটি টেমপ্লেট নয়: ${m.id}`);
  if (!m.story_bn || !m.story_bn.trim()) throw new Error(`খালি গল্প: ${m.id}`);
  if (!Array.isArray(m.components) || !m.components.length) throw new Error(`খালি components: ${m.id}`);
  if (SIMPLIFIED.test(m.story_bn) || m.components.some((c) => SIMPLIFIED.test(c.component + c.meaning_bn + c.role_bn))) {
    throw new Error(`সরলীকৃত চীনা অক্ষর পাওয়া গেছে: ${m.id}`);
  }
  if (LATIN_WORD.test(m.story_bn.replace(/"[a-z]+"/g, ""))) {
    throw new Error(`গল্পে ইংরেজি শব্দ পাওয়া গেছে: ${m.id}`);
  }
  k.story_bn = m.story_bn;
  k.components = m.components.map((c) => ({
    component: c.component,
    meaning_bn: c.meaning_bn,
    role_bn: c.role_bn,
  }));
}

/* যাচাই: শুধু story_bn ও components বদলেছে */
for (const m of MAP) {
  const now = byId.get(m.id);
  const before = beforeById.get(m.id);
  for (const key of Object.keys(now)) {
    if (key === "story_bn" || key === "components") continue;
    if (JSON.stringify(now[key]) !== JSON.stringify(before[key])) {
      throw new Error(`অননুমোদিত ফিল্ড বদলেছে: ${m.id}.${key}`);
    }
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), "utf8");
const afterTemplates = data.kanji.filter((k) => String(k.story_bn || "").includes(NEEDLE)).length;
console.log(`apply করা হয়েছে: ${MAP.length} কাঞ্জি | টেমপ্লেট: ${beforeTemplates} → ${afterTemplates} | মোট: ${data.kanji.length}`);

/* N2 গল্প পুনর্লিখন — ব্যাচ ২ (k_n2_0101 … k_n2_0200, ১০০ কাঞ্জি)
   এক কমান্ডে apply: node scripts/rewrite-n2-stories-b2.js
   শুধু story_bn ও components বদলে; বাকি সব ফিল্ড ও JSON фарম্যাট অক্ষত।
   ধ্বনি-হিন্ট বাংলা উচ্চারণে, ল্যাটিন নয়। */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const MAP = [
  {
    id: "k_n2_0101", char: "装",
    components: [
      { component: "壮", meaning_bn: "সাহসী রূপ", role_bn: "উপরের অংশ — সাজানো" },
      { component: "衣", meaning_bn: "পোশাক", role_bn: "নিচের অংশ — পরা" },
    ],
    story_bn: "সাহসী রূপে (壮) নতুন পোশাক (衣) পরে সাজে দাঁড়ানো — নিজেকে সাজিয়ে তোলাই 'শোভা'।",
  },
  {
    id: "k_n2_0102", char: "諸",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — নানা মত" },
      { component: "者", meaning_bn: "মানুষ", role_bn: "নিচের অংশ — অনেকজন" },
    ],
    story_bn: "অনেক মানুষের (者) নানা কথা (言) এক জায়গায় শোনা — এক নয়, অনেক রকমের হওয়াই 'নানা'।",
  },
  {
    id: "k_n2_0103", char: "劇",
    components: [
      { component: "豦", meaning_bn: "লড়াই", role_bn: "বামের অংশ — বাঘ ও শূকর" },
      { component: "刂", meaning_bn: "ছুরি", role_bn: "ডানপাশের অংশ — তীক্ষ্ণতা" },
    ],
    story_bn: "মঞ্চে বাঘ আর শূকরের মতো তীক্ষ্ণ ছুরি (刂) নিয়ে লড়াই (豦) দেখানো — সেই সাজানো লড়াইই 'নাটক'।",
  },
  {
    id: "k_n2_0104", char: "河",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — স্রোত" },
      { component: "可", meaning_bn: "বহনযোগ্য", role_bn: "ডানপাশের অংশ — পথ" },
    ],
    story_bn: "পানির (氵) স্রোত দীর্ঘ পথ বেয়ে (可) বহে চলে যায় — সেই বহমান পানির ধারাই 'নদী'। ডানপাশের অংশ 'কা' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0105", char: "航",
    components: [
      { component: "舟", meaning_bn: "নৌকা", role_bn: "বামের অংশ — বাহন" },
      { component: "亢", meaning_bn: "উঁচু", role_bn: "ডানপাশের অংশ — উন্মুক্ত দিক" },
    ],
    story_bn: "নৌকা (舟) পাল তুলে উন্মুক্ত (亢) সমুদ্রের দিকে এগিয়ে যায় — সেই পথ চলাই 'যাত্রা'।",
  },
  {
    id: "k_n2_0106", char: "鉄",
    components: [
      { component: "金", meaning_bn: "ধাতু", role_bn: "বামের অংশ — উপাদান" },
      { component: "失", meaning_bn: "হারানো", role_bn: "ডানপাশের অংশ — কঠিন আকার" },
    ],
    story_bn: "ধাতু (金) গলিয়ে ছাঁচে ঢেলে শক্ত করে হাতিয়ার বানানো — সেই শক্ত ধাতুই 'লোহা'।",
  },
  {
    id: "k_n2_0107", char: "児",
    components: [
      { component: "臼", meaning_bn: "শিশুর মাথা", role_bn: "উপরের অংশ — ছোট মুখ" },
      { component: "儿", meaning_bn: "পা", role_bn: "নিচের অংশ — ছোট পা" },
    ],
    story_bn: "বড় মাথা আর ছোট ছোট দুই পা (儿) নিয়ে কোলে বসে আছে একটা ছোট্ট মানুষ — সেই ছোট্ট প্রাণীই 'শিশু'।",
  },
  {
    id: "k_n2_0108", char: "禁",
    components: [
      { component: "林", meaning_bn: "বন", role_bn: "নিচের অংশ — বেড়া" },
      { component: "示", meaning_bn: "নিদর্শন", role_bn: "উপরের অংশ — সীমার চিহ্ন" },
    ],
    story_bn: "বনের (林) চারপাশে নিদর্শন (示) লাগিয়ে ভেতরে ঢোকা বন্ধ করা — সেই আটকানোই 'নিষেধ'।",
  },
  {
    id: "k_n2_0109", char: "印",
    components: [
      { component: "卩", meaning_bn: "মোহর", role_bn: "বামের অংশ — চাপ দেওয়া" },
      { component: "卩", meaning_bn: "সীমা", role_bn: "ডানপাশের অংশ — কাগজ" },
    ],
    story_bn: "মোহর (卩) কালিতে ডুবিয়ে কাগজে চেপে দিলে একটা চিহ্ন পড়ে যায় — সেই পড়া চিহ্নই 'ছাপ'।",
  },
  {
    id: "k_n2_0110", char: "逆",
    components: [
      { component: "辶", meaning_bn: "হাঁটা", role_bn: "বাইরের অংশ — পথ" },
      { component: "屮", meaning_bn: "সামনের দিক", role_bn: "ভেতরের অংশ — মুখ উল্টানো" },
    ],
    story_bn: "চলার পথে (辶) সামনের দিক থেকে উল্টে বিপরীত দিকে পা ফেলা — আশা করা বিপরীত হওয়াই 'উল্টো'।",
  },
  {
    id: "k_n2_0111", char: "換",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — বদলানো" },
      { component: "奐", meaning_bn: "নতুন আকার", role_bn: "ডানপাশের অংশ — পুরোনোটা তুলে নেওয়া" },
    ],
    story_bn: "হাত (扌) দিয়ে পুরোনো জিনিস তুলে নতুনটা (奐) বসিয়ে দেওয়া — একটার বদলে একটা দেওয়াই 'বিনিময়'।",
  },
  {
    id: "k_n2_0112", char: "久",
    components: [
      { component: "久", meaning_bn: "দীর্ঘ সময়", role_bn: "পুরো ছবি — পা পিছনে টেনে দাঁড়ানো" },
    ],
    story_bn: "পা পেছনে টেনে দীর্ঘক্ষণ এক জায়গায় দাঁড়িয়ে থাকা — ক্ষণের পর ক্ষণ বয়ে যায়, সেই দীর্ঘ সময়ই 'দীর্ঘ'।",
  },
  {
    id: "k_n2_0113", char: "短",
    components: [
      { component: "矢", meaning_bn: "তীর", role_bn: "বামের অংশ — মাপ" },
      { component: "豆", meaning_bn: "ছোট ভাঁড়", role_bn: "ডানপাশের অংশ — খাটো" },
    ],
    story_bn: "তীরের (矢) দৈর্ঘ্যের সাথে ছোট ভাঁড়ের (豆) মাপ মিলিয়ে দেখা — মাপে কম হওয়াই 'সংক্ষিপ্ত'।",
  },
  {
    id: "k_n2_0114", char: "油",
    components: [
      { component: "氵", meaning_bn: "তরল", role_bn: "বামের অংশ — তেল" },
      { component: "由", meaning_bn: "উৎস", role_bn: "ডানপাশের অংশ — বীজ" },
    ],
    story_bn: "বীজের (由) উৎস থেকে চেপে বেরিয়ে আসা ঘন তরল (氵) — রান্নায় ব্যবহৃত সেই তরলই 'তেল'। ডানপাশের অংশ 'ইউ' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0115", char: "暴",
    components: [
      { component: "日", meaning_bn: "সূর্য", role_bn: "উপরের অংশ — প্রখর রোদ" },
      { component: "共", meaning_bn: "দুই হাত", role_bn: "মাঝের অংশ — জোর" },
      { component: "水", meaning_bn: "পানি", role_bn: "নিচের অংশ — বন্যা" },
    ],
    story_bn: "প্রখর সূর্য (日) আর বন্যার পানি (水) একসাথে দুই হাতে (共) ঠেলে আসে — নিয়ন্ত্রণ ছাড়াই সেই উচ্ছৃঙ্খলতা 'সহিংসতা'।",
  },
  {
    id: "k_n2_0116", char: "輪",
    components: [
      { component: "車", meaning_bn: "গাড়ি", role_bn: "বামের অংশ — বাহন" },
      { component: "侖", meaning_bn: "সমান সাজানো", role_bn: "ডানপাশের অংশ — সমান ছন্দ" },
    ],
    story_bn: "গাড়ির (車) নিচে সমান ছন্দে (侖) গোল হয়ে ঘুরে চলে বৃত্তাকার কাঠি — সেই ঘোরার অংশই 'চাকা'।",
  },
  {
    id: "k_n2_0117", char: "占",
    components: [
      { component: "卜", meaning_bn: "দাগ", role_bn: "উপরের অংশ — নিশানা" },
      { component: "口", meaning_bn: "পরিসর", role_bn: "নিচের অংশ — জায়গা" },
    ],
    story_bn: "একটা নির্দিষ্ট জায়গায় (口) দাগ (卜) কেটে নিশানা বেঁধে নেওয়া — সেই জায়গা দখল করাই 'আয়ত্ত'।",
  },
  {
    id: "k_n2_0118", char: "植",
    components: [
      { component: "木", meaning_bn: "গাছ", role_bn: "বামের অংশ — চারা" },
      { component: "直", meaning_bn: "সোজা", role_bn: "ডানপাশের অংশ — সোজা করে পুঁতা" },
    ],
    story_bn: "ছোট্ট গাছের চারা (木) সোজা (直) করে মাটিতে পুঁতে পানি দেওয়া — সেই কাজই 'রোপণ'।",
  },
  {
    id: "k_n2_0119", char: "清",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ধোয়া" },
      { component: "青", meaning_bn: "পরিষ্কার নীল", role_bn: "ডানপাশের অংশ — স্বচ্ছতা" },
    ],
    story_bn: "পানি (氵) দিয়ে ধুয়ে স্বচ্ছ নীল আকাশের (青) মতো পরিষ্কার করে নেওয়া — সেই পরিষ্কারতাই 'শুদ্ধ'। ডানপাশের অংশ 'সেই' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0120", char: "倍",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — একজন" },
      { component: "咅", meaning_bn: "দুইয়ের অংশ", role_bn: "ডানপাশের অংশ — আরেকজন" },
    ],
    story_bn: "একজনের (亻) পাশে আরেকজন এসে দাঁড়ালে সংখ্যা দ্বিগুণ হয় — সেই দ্বিগুণ ভাগই 'গুণ'।",
  },
  {
    id: "k_n2_0121", char: "均",
    components: [
      { component: "土", meaning_bn: "মাটি", role_bn: "বামের অংশ — জমি" },
      { component: "匀", meaning_bn: "সমান ভাগ", role_bn: "ডানপাশের অংশ — মাপ" },
    ],
    story_bn: "জমির (土) ফসল সবাইকে সমান ভাগে (匀) বাঁটলে কারো বেশি কম হয় না — সেই সমান ভাগই 'গড়ে'।",
  },
  {
    id: "k_n2_0122", char: "億",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — গণনা" },
      { component: "意", meaning_bn: "মনের সংখ্যা", role_bn: "ডানপাশের অংশ — বিশাল মাপ" },
    ],
    story_bn: "মনের (意) কল্পনায় মানুষ (亻) এক এক করে এত হাজার হাজার গুনে যায় যে শেষে দশ কোটিতে পৌঁছায় — সেই বিশাল সংখ্যাই '১০ কোটি'।",
  },
  {
    id: "k_n2_0123", char: "圧",
    components: [
      { component: "厂", meaning_bn: "ঢাল", role_bn: "বাইরের অংশ — ওপরের ভার" },
      { component: "土", meaning_bn: "মাটি", role_bn: "ভেতরের অংশ — চাপ পড়া" },
    ],
    story_bn: "উপরের ঢাল (厂) মাটির (土) ওপর খসে পড়ে সব দিক চেপে ধরে — সেই নিচে চাপা পড়াই 'চাপ'।",
  },
  {
    id: "k_n2_0124", char: "芸",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — সবুজ" },
    ],
    story_bn: "সবুজ ঘাস-পাতার (艹) মাঝে নতুন ভঙ্গিতে কথা বলা বা অভিনয় করা — সেই সুন্দর কৌশলই 'শিল্প'। ডানপাশের অংশ 'গেই' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0125", char: "署",
    components: [
      { component: "罒", meaning_bn: "জাল", role_bn: "উপরের অংশ — আবরণ" },
      { component: "者", meaning_bn: "কর্মকর্তা", role_bn: "নিচের অংশ — কাজ করা" },
    ],
    story_bn: "জালের (罒) মতো ছাউনির নিচে কর্মকর্তা (者) বসে কাগজের কাজ সামলান — সেই সরকারি কাজের জায়গাই 'অফিস'।",
  },
  {
    id: "k_n2_0126", char: "伸",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — দেহ" },
      { component: "申", meaning_bn: "সোজা টানা", role_bn: "ডানপাশের অংশ — মেলানো" },
    ],
    story_bn: "মানুষ (亻) ঘুম থেকে উঠে দুই হাত ও পা সোজা (申) করে মেলে দেয় — সেই মেলে দেওয়াই 'প্রসারণ'।",
  },
  {
    id: "k_n2_0127", char: "停",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — পথচারী" },
      { component: "亭", meaning_bn: "পথের আশ্রয়", role_bn: "ডানপাশের অংশ — থামার জায়গা" },
    ],
    story_bn: "পথের আশ্রয়-ঘরের (亭) সামনে পথচারী (亻) পা থামিয়ে দাঁড়ায় — সেই থেমে যাওয়াই 'থামান'।",
  },
  {
    id: "k_n2_0128", char: "爆",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "বামের অংশ — তাপ" },
      { component: "暴", meaning_bn: "হঠাৎ উচ্ছৃঙ্খল", role_bn: "ডানপাশের অংশ — ছড়িয়ে পড়া" },
    ],
    story_bn: "আগুনের (火) তাপ হঠাৎ (暴) বেড়ে সব দিকে ছড়িয়ে পড়ে — সেই হঠাৎ ফেটে যাওয়াই 'বিস্ফোরণ'।",
  },
  {
    id: "k_n2_0129", char: "陸",
    components: [
      { component: "阝", meaning_bn: "পাহাড়ি ঢাল", role_bn: "বামের অংশ — উঁচু ভূমি" },
      { component: "坴", meaning_bn: "মাটির স্তর", role_bn: "ডানপাশের অংশ — সমতল জমি" },
    ],
    story_bn: "পাহাড়ি ঢাল (阝) নেমে মাটির স্তর (坴) সমতল হয়ে পানির ওপর উঠে এসেছে — সেই শুকনো জমিই 'ভূমি'।",
  },
  {
    id: "k_n2_0130", char: "玉",
    components: [
      { component: "玉", meaning_bn: "সুন্দর পাথর", role_bn: "পুরো ছবি — সুতোয় গাঁথা তিনটি রত্ন" },
    ],
    story_bn: "সুতোতে গাঁথা তিনটে মসৃণ সুন্দর পাথর ঝুলে আছে — একটাই ছবি: 'রত্ন'।",
  },
  {
    id: "k_n2_0131", char: "波",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — জল" },
      { component: "皮", meaning_bn: "চামড়ার তরঙ্গ", role_bn: "ডানপাশের অংশ — ওঠানামা" },
    ],
    story_bn: "হাওয়ায় পানির (氵) ওপরের তল চামড়ার (皮) মতো ভাঁজ পড়ে ওঠে-নামে — সেই ওঠানামাই 'ঢেউ'।",
  },
  {
    id: "k_n2_0132", char: "狙",
    components: [
      { component: "犭", meaning_bn: "বন্য পশু", role_bn: "বামের অংশ — শিকার" },
      { component: "且", meaning_bn: "নিশানা", role_bn: "ডানপাশের অংশ — লক্ষ্য" },
    ],
    story_bn: "শিকারি কুকুর (犭) নিশানার (且) দিকে স্থির হয়ে তাকিয়ে আছে, লাফ দেওয়ার অপেক্ষায় — সেই নিশানা ধরাই 'লক্ষ্য করা'।",
  },
  {
    id: "k_n2_0133", char: "帯",
    components: [
      { component: "巾", meaning_bn: "কাপড়", role_bn: "নিচের অংশ — ফালি" },
      { component: "丗", meaning_bn: "কোমরের বাঁধন", role_bn: "উপরের অংশ — বেঁধে রাখা" },
    ],
    story_bn: "লম্বা কাপড়ের ফালি (巾) কোমরে (丗) দুই পাক দিয়ে বেঁধে নেওয়া — সেই বাঁধা ফালিই 'কোমরবন্ধ'।",
  },
  {
    id: "k_n2_0134", char: "延",
    components: [
      { component: "廴", meaning_bn: "দীর্ঘ পথ", role_bn: "বাইরের অংশ — এগিয়ে চলা" },
      { component: "正", meaning_bn: "সোজা", role_bn: "ভেতরের অংশ — থেমে না যাওয়া" },
    ],
    story_bn: "সোজা (正) পথে পা না থামিয়ে আরও দূর (廴) এগিয়ে যাওয়া — সেই দৈর্ঘ্য বাড়ানোই 'বিস্তার'।",
  },
  {
    id: "k_n2_0135", char: "羽",
    components: [
      { component: "羽", meaning_bn: "দুই পালক", role_bn: "পুরো ছবি — পাখার পালক জোড়া" },
    ],
    story_bn: "দুটো সরু পালক পাশাপাশি ডানার মতো ছড়িয়ে আছে — একটাই ছবি: 'পালক'।",
  },
  {
    id: "k_n2_0136", char: "固",
    components: [
      { component: "囗", meaning_bn: "শক্ত ঘেরা", role_bn: "বাইরের অংশ — বেড়া" },
      { component: "古", meaning_bn: "পুরনো", role_bn: "ভেতরের অংশ — দীর্ঘদিনের জমা" },
    ],
    story_bn: "পুরনো (古) জিনিস শক্ত বেড়ার (囗) ভেতরে দীর্ঘদিন আবদ্ধ থাকলে সেটা আর নড়ে না — সেই শক্ত হয়ে যাওয়াই 'কঠিন'।",
  },
  {
    id: "k_n2_0137", char: "則",
    components: [
      { component: "貝", meaning_bn: "মুদ্রা", role_bn: "বামের অংশ — মাপ" },
      { component: "刂", meaning_bn: "ছুরি", role_bn: "ডানপাশের অংশ — খোদাই" },
    ],
    story_bn: "মুদ্রার (貝) মাপ ছুরি (刂) দিয়ে পাথরে খোদাই করে সবাইকে জানিয়ে দেওয়া — সেই লিখিত মাপই 'নিয়ম'।",
  },
  {
    id: "k_n2_0138", char: "乱",
    components: [
      { component: "舌", meaning_bn: "জিহ্বা", role_bn: "বামের অংশ — কথা" },
      { component: "乚", meaning_bn: "বাঁকা রেখা", role_bn: "নিচের অংশ — ছিন্নভিন্ন" },
    ],
    story_bn: "সবাই একসাথে কথা (舌) বলে বাঁকা (乚) দিকে ছড়িয়ে পড়ে, কেউ কারো কথা শোনে না — সেই ছিন্নভিন্ন অবস্থাই 'বিশৃঙ্খলা'।",
  },
  {
    id: "k_n2_0139", char: "普",
    components: [
      { component: "并", meaning_bn: "দুই পক্ষ", role_bn: "উপরের অংশ — সবাই" },
      { component: "日", meaning_bn: "সূর্য", role_bn: "নিচের অংশ — সবার আলো" },
    ],
    story_bn: "সূর্যের (日) আলো দুই পক্ষের (并) ওপরেই সমানভাবে পড়ে, কারো বাদ দেওয়া হয় না — সেই সবাইকে নেওয়াই 'সার্বজনীন'।",
  },
  {
    id: "k_n2_0140", char: "測",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — গভীরতা" },
      { component: "則", meaning_bn: "মাপের নিয়ম", role_bn: "ডানপাশের অংশ — মাপা" },
    ],
    story_bn: "নিয়মমতো (則) দড়ি নামিয়ে পানির (氵) গভীরতা মাপা — সেই গভীরতা মাপাই 'পরিমাপ'।",
  },
  {
    id: "k_n2_0141", char: "豊",
    components: [
      { component: "丰", meaning_bn: "প্রচুর শস্য", role_bn: "উপরের অংশ — বড় ফসল" },
      { component: "豆", meaning_bn: "ভাঁড়", role_bn: "নিচের অংশ — ভরা পাত্র" },
    ],
    story_bn: "ভাঁড় (豆) প্রচুর শস্যে (丰) উপচে পড়ছে, খাবারের কোনো অভাব নেই — সেই ভরপুরতাই 'সমৃদ্ধ'।",
  },
  {
    id: "k_n2_0142", char: "厚",
    components: [
      { component: "厂", meaning_bn: "ঢাল", role_bn: "বাইরের অংশ — আচ্ছাদন" },
      { component: "子", meaning_bn: "শিশু", role_bn: "ভেতরের অংশ — স্তর" },
      { component: "二", meaning_bn: "দুটি স্তর", role_bn: "নিচের অংশ — পুরু" },
    ],
    story_bn: "ঢালের (厂) নিচে দুই স্তর (二) মাটি জমা করে শিশুকে (子) আগলে রাখা — সেই জমা পুরু স্তরই 'মোটা'।",
  },
  {
    id: "k_n2_0143", char: "齢",
    components: [
      { component: "歯", meaning_bn: "দাঁত", role_bn: "বামের অংশ — বয়সের চিহ্ন" },
      { component: "令", meaning_bn: "সময়ের আদেশ", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "দাঁত (歯) একের পর এক পড়ে ও নতুন আসে, সময়ের আদেশে (令) বড় হতে থাকা — সেই দাঁতের হিসাবই 'বয়স'। ডানপাশের অংশ 'রেই' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0144", char: "囲",
    components: [
      { component: "囗", meaning_bn: "বেড়া", role_bn: "বাইরের অংশ — ঘের" },
      { component: "井", meaning_bn: "কূপ, চত্বর", role_bn: "ভেতরের অংশ — ঘেরা জমি" },
    ],
    story_bn: "চারপাশে বেড়া (囗) তুলে ভেতরের চত্বর (井) আলাদা করে রাখা — সেই চারদিক থেকে আটকানোই 'ঘেরাও'।",
  },
  {
    id: "k_n2_0145", char: "卒",
    components: [
      { component: "亠", meaning_bn: "টুপি", role_bn: "উপরের অংশ — শিরস্ত্রাণ" },
      { component: "口", meaning_bn: "মুখ", role_bn: "মাঝের অংশ — কথা" },
      { component: "十", meaning_bn: "দশ, শেষ", role_bn: "নিচের অংশ — সমাপ্তি" },
    ],
    story_bn: "টুপি (亠) পরে পড়াশোনার শেষ দিনে (十) মুখে (口) ধন্যবাদ জানিয়ে বেরিয়ে আসা — সেই শেষ দিনে পাওয়া সনদই 'স্নাতক'।",
  },
  {
    id: "k_n2_0146", char: "略",
    components: [
      { component: "田", meaning_bn: "মাঠ", role_bn: "বামের অংশ — জমি" },
      { component: "各", meaning_bn: "প্রত্যেক", role_bn: "ডানপাশের অংশ — ভাগ" },
    ],
    story_bn: "বড় মাঠের (田) প্রতিটি (各) ভাগ সংক্ষেপে একটা নকশায় তুলে আনা — সব না লিখে মূল রূপ রাখাই 'খানিকটা, সংক্ষেপ'।",
  },
  {
    id: "k_n2_0147", char: "承",
    components: [
      { component: "手", meaning_bn: "হাত", role_bn: "উপরের অংশ — তোলা" },
      { component: "了", meaning_bn: "সমাপ্তি", role_bn: "নিচের অংশ — নতুন ভার" },
    ],
    story_bn: "দুই হাত (手) তুলে অন্যের শেষ করে দেওয়া কাজ (了) নিজের কাঁধে নেওয়া — সেই কাজ তুলে নেওয়াই 'গ্রহণ'।",
  },
  {
    id: "k_n2_0148", char: "順",
    components: [
      { component: "川", meaning_bn: "নদী", role_bn: "বামের অংশ — প্রবাহ" },
      { component: "頁", meaning_bn: "মাথা", role_bn: "ডানপাশের অংশ — নত হওয়া" },
    ],
    story_bn: "নদীর (川) প্রবাহের মতো মাথা (頁) নুইয়ে একের পর এক সাজিয়ে চলা — সেই বাধ্য ভাবে চলাই 'ক্রম'।",
  },
  {
    id: "k_n2_0149", char: "岩",
    components: [
      { component: "山", meaning_bn: "পাহাড়", role_bn: "উপরের অংশ — চূড়া" },
      { component: "石", meaning_bn: "পাথর", role_bn: "নিচের অংশ — বড় খণ্ড" },
    ],
    story_bn: "পাহাড়ের (山) ঢাল থেকে খসে পড়া বড় পাথরের (石) খণ্ড মাটিতে পড়ে আছে — সেই বড় পাথরই 'পাথর'।",
  },
  {
    id: "k_n2_0150", char: "練",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — বাছাই" },
      { component: "柬", meaning_bn: "বাছাই করা", role_bn: "ডানপাশের অংশ — মসৃণ করা" },
    ],
    story_bn: "সুতোর (糸) গিঁট বাছাই (柬) করে বারবার মসৃণ করে মেলানো — বারবার করে দক্ষ হওয়াই 'অনুশীলন'।",
  },
  {
    id: "k_n2_0151", char: "軽",
    components: [
      { component: "車", meaning_bn: "গাড়ি", role_bn: "বামের অংশ — বাহন" },
      { component: "巠", meaning_bn: "সরু, হালকা", role_bn: "ডানপাশের অংশ — কম ওজন" },
    ],
    story_bn: "গাড়ির (車) কাঠের অংশ পাতলা (巠) করে বানালে ভার কমে যায় — সেই কম ওজনই 'হালকা'।",
  },
  {
    id: "k_n2_0152", char: "了",
    components: [
      { component: "了", meaning_bn: "শেষ", role_bn: "পুরো ছবি — হাত বেঁকে কাজ মেটানো" },
    ],
    story_bn: "হাত বেঁকে একটা কাজ মিটিয়ে ফেলেছে, আর কিছু বাকি নেই — একটাই ছবি: 'শেষ'।",
  },
  {
    id: "k_n2_0153", char: "庁",
    components: [
      { component: "广", meaning_bn: "ছাউনি", role_bn: "বাইরের অংশ — সরকারি ভবন" },
      { component: "丁", meaning_bn: "দরজার হাতল", role_bn: "ভেতরের অংশ — প্রবেশ" },
    ],
    story_bn: "বড় ছাউনির (广) নিচে দরজার হাতল (丁) ধরে ভেতরে ঢুকে কাগজের কাজ করা — সেই সরকারি ভবনই 'অফিস'।",
  },
  {
    id: "k_n2_0154", char: "城",
    components: [
      { component: "土", meaning_bn: "মাটি", role_bn: "বামের অংশ — ভিত্তি" },
      { component: "成", meaning_bn: "সম্পন্ন", role_bn: "ডানপাশের অংশ — সফলভাবে গড়া" },
    ],
    story_bn: "মাটি (土) দিয়ে উঁচু দেওয়াল সফলভাবে (成) গড়ে শহরের সীমা বাঁধা — সেই দেওয়ালে ঘেরা শহরই 'নগর'।",
  },
  {
    id: "k_n2_0155", char: "患",
    components: [
      { component: "串", meaning_bn: "একের পর এক", role_bn: "উপরের অংশ — ধারাবাহিক" },
      { component: "心", meaning_bn: "মন", role_bn: "নিচের অংশ — যন্ত্রণা" },
    ],
    story_bn: "একের পর এক (串) ভাবনা মনে (心) আছড়ে পড়ে, শরীরও ভুগছে — সেই ভোগা অবস্থাই 'রোগ, ভোগা'।",
  },
  {
    id: "k_n2_0156", char: "層",
    components: [
      { component: "尸", meaning_bn: "চাদর, ছায়া", role_bn: "উপরের অংশ — আবরণ" },
      { component: "曾", meaning_bn: "পরপর", role_bn: "নিচের অংশ — ধাপ" },
      { component: "工", meaning_bn: "কাজ", role_bn: "নিচের অংশ — সাজানো" },
    ],
    story_bn: "একটার ওপর একটা আবরণ (尸) পরপর (曾) সাজিয়ে (工) উপরে তোলা — সেই পরপর সাজানো ধাপই 'স্তর'।",
  },
  {
    id: "k_n2_0157", char: "版",
    components: [
      { component: "片", meaning_bn: "কাঠের টুকরো", role_bn: "বামের অংশ — ছাপার পাট" },
      { component: "反", meaning_bn: "উল্টো", role_bn: "ডানপাশের অংশ — ছাপ ওঠা" },
    ],
    story_bn: "কাঠের টুকরোয় (片) অক্ষর খোদাই করে উল্টে (反) কাগজে ছাপ তোলা — সেই ছাপার একটা রূপই 'সংস্করণ'।",
  },
  {
    id: "k_n2_0158", char: "令",
    components: [
      { component: "亼", meaning_bn: "জড়ো করা", role_bn: "উপরের অংশ — সবাইকে ডাকা" },
      { component: "卩", meaning_bn: "মোহর", role_bn: "নিচের অংশ — নিশ্চিত আদেশ" },
    ],
    story_bn: "সবাইকে (亼) এক জায়গায় ডেকে মোহর (卩) বসিয়ে নির্দেশ দেওয়া — সেই লিখিত নির্দেশই 'আদেশ'।",
  },
  {
    id: "k_n2_0159", char: "角",
    components: [
      { component: "角", meaning_bn: "গরুর শিং", role_bn: "পুরো ছবি — বাঁকা শিং" },
    ],
    story_bn: "গরুর মাথা থেকে ওপরের দিকে বাঁকে বাঁকে শিং বেরিয়ে আছে — সেই বাঁকা শিং আর ঘরের বাঁকা কোণই 'কোণ'।",
  },
  {
    id: "k_n2_0160", char: "絡",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — পেঁচানো" },
      { component: "各", meaning_bn: "নানা দিক", role_bn: "ডানপাশের অংশ — চারপাশে" },
    ],
    story_bn: "সুতো (糸) নানা দিকে (各) পেঁচিয়ে একটা জালের মতো আবরণ বানানো — সেই পেঁচিয়ে ধরাই 'জড়ানো'।",
  },
  {
    id: "k_n2_0161", char: "損",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — আঘাত" },
      { component: "員", meaning_bn: "সম্পদ", role_bn: "ডানপাশের অংশ — কমে যাওয়া" },
    ],
    story_bn: "হাতে (扌) ভুল করে সম্পদ (員) ভেঙে বা হারিয়ে ফেলা — আগের চেয়ে কমে যাওয়াই 'ক্ষতি'।",
  },
  {
    id: "k_n2_0162", char: "募",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — খোলা মাঠ" },
      { component: "莫", meaning_bn: "নানা দিক", role_bn: "মাঝের অংশ — ডাক" },
      { component: "力", meaning_bn: "শক্তি", role_bn: "নিচের অংশ — সাহায্য" },
    ],
    story_bn: "খোলা মাঠে (艹) সব দিকে (莫) কথা ছড়িয়ে শক্তি (力) আর জিনিস চাওয়া — সেই ডেকে জমা করাই 'সংগ্রহ'।",
  },
  {
    id: "k_n2_0163", char: "裏",
    components: [
      { component: "衣", meaning_bn: "পোশাক", role_bn: "উপরের অংশ — কাপড়" },
      { component: "里", meaning_bn: "ভেতরের অংশ", role_bn: "নিচের অংশ — কাপড়ের পেছন" },
    ],
    story_bn: "পোশাকের (衣) ভেতরের (里) দিকটা উল্টে দেখানো — সামনে নয়, ওপরের বা পেছনের দিকই 'পেছন'।",
  },
  {
    id: "k_n2_0164", char: "仏",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — শান্ত মূর্তি" },
      { component: "丿", meaning_bn: "নত রেখা", role_bn: "ডানপাশের অংশ — শিরা" },
    ],
    story_bn: "শান্তভাবে বসে থাকা মানুষের (亻) মতো মূর্তি — নত রেখা (丿) দিয়ে চিত্রিত সেই শান্ত গুরুই 'বুদ্ধ'।",
  },
  {
    id: "k_n2_0165", char: "績",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — কাজ" },
      { component: "責", meaning_bn: "দায়িত্ব", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "দায়িত্ব (責) পালন করে সুতো (糸) একের পর এক খুলে সাজানো — পরিশ্রমের সেই ফলই 'সাফল্য, অর্জন'। ডানপাশের অংশ 'সেকি' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0166", char: "築",
    components: [
      { component: "竹", meaning_bn: "বাঁশ", role_bn: "উপরের অংশ — স্তর" },
      { component: "筑", meaning_bn: "বাজানো, গড়া", role_bn: "নিচের অংশ — সাজানো" },
    ],
    story_bn: "বাঁশের (竹) কাঠি পরপর সাজিয়ে (筑) উঁচু দেওয়াল বা বেড়া তৈরি করা — সেই গড়ে তোলাই 'গঠন'।",
  },
  {
    id: "k_n2_0167", char: "貨",
    components: [
      { component: "化", meaning_bn: "রূপ বদল", role_bn: "উপরের অংশ — বাজার" },
      { component: "貝", meaning_bn: "মুদ্রা", role_bn: "নিচের অংশ — দাম" },
    ],
    story_bn: "বাজারে জিনিসের রূপ (化) বদলে মুদ্রা (貝) দিয়ে বিনিময় করা — সেই বেচা-কেনার জিনিসই 'পণ্য'।",
  },
  {
    id: "k_n2_0168", char: "混",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — তরল" },
      { component: "昆", meaning_bn: "একসাথে", role_bn: "ডানপাশের অংশ — মেলানো" },
    ],
    story_bn: "দুই রকমের পানি (氵) একসাথে (昆) নাড়লে আলাদা করা যায় না — সেই একসাথে মেশাই 'মিশ্রণ'।",
  },
  {
    id: "k_n2_0169", char: "昇",
    components: [
      { component: "日", meaning_bn: "সূর্য", role_bn: "নিচের অংশ — উদয়" },
      { component: "升", meaning_bn: "ওপরে তোলা", role_bn: "উপরের অংশ — উঠা" },
    ],
    story_bn: "সূর্য (日) আকাশে ওপরে (升) উঠে আসে, আলো চারদিকে ছড়ায় — সেই ওপরে উঠাই 'উত্থান'।",
  },
  {
    id: "k_n2_0170", char: "池",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — জমা জল" },
      { component: "也", meaning_bn: "এই জায়গা", role_bn: "ডানপাশের অংশ — ঘেরা" },
    ],
    story_bn: "একটা নির্দিষ্ট জায়গায় (也) পানি (氵) জমে ছোট্ট শান্ত জলাশয় তৈরি করে — সেই জমা পানিই 'হ্রদ, পুকুর'।",
  },
  {
    id: "k_n2_0171", char: "血",
    components: [
      { component: "皿", meaning_bn: "থালা", role_bn: "নিচের অংশ — পাত্র" },
      { component: "丿", meaning_bn: "উপরের ফোঁটা", role_bn: "উপরের অংশ — পড়ে থাকা" },
    ],
    story_bn: "থালায় (皿) লাল ফোঁটা (丿) পড়ে আছে — আঘাতে বেরিয়ে আসা সেই তরলই 'রক্ত'।",
  },
  {
    id: "k_n2_0172", char: "温",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — স্নান" },
      { component: "昷", meaning_bn: "উষ্ণ আবরণ", role_bn: "ডানপাশের অংশ — তাপ" },
    ],
    story_bn: "পাত্রের পানি (氵) আস্তে আস্তে গরম (昷) করে স্নান করা — সেই মৃদু গরমেই 'উষ্ণ'।",
  },
  {
    id: "k_n2_0173", char: "季",
    components: [
      { component: "禾", meaning_bn: "শস্য", role_bn: "উপরের অংশ — ফসল" },
      { component: "子", meaning_bn: "শিশু", role_bn: "নিচের অংশ — ছোট অবস্থা" },
    ],
    story_bn: "শস্যের (禾) জীবনে ছোট্ট চারা থেকে ফল পাকানো পর্যন্ত এক একটা সময় আসে — সেই ফসলের সময়ই 'ঋতু'।",
  },
  {
    id: "k_n2_0174", char: "星",
    components: [
      { component: "日", meaning_bn: "আলো", role_bn: "উপরের অংশ — জ্যোতি" },
      { component: "生", meaning_bn: "জন্মানো", role_bn: "নিচের অংশ — আকাশে উঠা" },
    ],
    story_bn: "রাতের আকাশে আলো (日) জন্ম নিয়ে (生) একটার পর একটা জ্বলে ওঠে — সেই ছোট্ট জ্যোতি-বিন্দুই 'তারকা'।",
  },
  {
    id: "k_n2_0175", char: "永",
    components: [
      { component: "永", meaning_bn: "বহমান পানি", role_bn: "পুরো ছবি — স্রোত শেষ না হওয়া" },
    ],
    story_bn: "পানির স্রোত কখনোই শেষ হয় না, একটানা বয়েই চলে — সেই না-থেমে চলাই 'চিরকাল'।",
  },
  {
    id: "k_n2_0176", char: "著",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — সাজানো" },
      { component: "者", meaning_bn: "লেখক", role_bn: "নিচের অংশ — নাম" },
    ],
    story_bn: "ঘাস-পাতার (艹) মতো সাজানো বইয়ে লেখকের (者) নাম ছাপা হয়ে সবার মাঝে ছড়িয়ে পড়ে — সেই সুপরিচিত হওয়াই 'বিখ্যাত'।",
  },
  {
    id: "k_n2_0177", char: "誌",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — লেখা" },
      { component: "志", meaning_bn: "মনের ইচ্ছা", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "মনের ইচ্ছা (志) ও মতামত কথা (言) দিয়ে লিখে প্রতি মাসে ছাপা হয় — সেই লিখিত সংগ্রহই 'সাময়িকী'। ডানপাশের অংশ 'শি' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0178", char: "庫",
    components: [
      { component: "广", meaning_bn: "ছাউনি", role_bn: "বাইরের অংশ — বড় ঘর" },
      { component: "車", meaning_bn: "গাড়ি", role_bn: "ভেতরের অংশ — জিনিস" },
    ],
    story_bn: "বড় ছাউনির (广) নিচে গাড়ি-জিনিস (車) ঢুকে রাখা হয় — সেই রাখার জায়গাই 'ভাণ্ডার'।",
  },
  {
    id: "k_n2_0179", char: "刊",
    components: [
      { component: "干", meaning_bn: "সমতল কাঠ", role_bn: "বামের অংশ — বইয়ের পাট" },
      { component: "刂", meaning_bn: "ছুরি", role_bn: "ডানপাশের অংশ — খোদাই" },
    ],
    story_bn: "সমতল কাঠে (干) ছুরি (刂) দিয়ে অক্ষর খোদাই করে বই ছাপানো — সেই ছাপা কাজই 'প্রকাশ'।",
  },
  {
    id: "k_n2_0180", char: "像",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — রূপ" },
      { component: "象", meaning_bn: "আকৃতি", role_bn: "ডানপাশের অংশ — মিল" },
    ],
    story_bn: "মানুষের (亻) আকৃতি (象) পাথরে বা ছবিতে ঠিক মতো গড়ে তোলা — সেই মিলে তৈরি রূপই 'মূর্তি'।",
  },
  {
    id: "k_n2_0181", char: "香",
    components: [
      { component: "禾", meaning_bn: "শস্য", role_bn: "উপরের অংশ — ধান" },
      { component: "日", meaning_bn: "সূর্য", role_bn: "নিচের অংশ — রোদে শুকানো" },
    ],
    story_bn: "সূর্যের (日) রোদে শুকোনো শস্যের (禾) ভাত বা ফুলের ঘ্রাণ চারপাশে ছড়ায় — সেই মনোরম গন্ধই 'সুগন্ধ'।",
  },
  {
    id: "k_n2_0182", char: "坂",
    components: [
      { component: "土", meaning_bn: "মাটি", role_bn: "বামের অংশ — ঢিবি" },
      { component: "反", meaning_bn: "উল্টো দিক", role_bn: "ডানপাশের অংশ — নামার দিক" },
    ],
    story_bn: "মাটির (土) ঢিবি উল্টো দিকে (反) নামতে থাকা রাস্তা — ওপর থেকে নিচে নামার সেই হেলানো পথই 'ঢাল'।",
  },
  {
    id: "k_n2_0183", char: "底",
    components: [
      { component: "广", meaning_bn: "ছাউনি", role_bn: "বাইরের অংশ — ঘর" },
      { component: "氐", meaning_bn: "নিচের ভিত্তি", role_bn: "ভেতরের অংশ — তল" },
    ],
    story_bn: "ছাউনির (广) নিচের ভিত্তি (氐) মাটিতে লেগে আছে — ওপরের সব কিছু যেখানে থামে সেই সবচেয়ে নিচের জায়গাই 'তল'।",
  },
  {
    id: "k_n2_0184", char: "布",
    components: [
      { component: "巾", meaning_bn: "কাপড়", role_bn: "নিচের অংশ — ফালি" },
      { component: "父", meaning_bn: "বাবা", role_bn: "উপরের অংশ — ছড়িয়ে দেওয়া" },
    ],
    story_bn: "হাতে কাপড়ের ফালি (巾) নিয়ে টেবিলে সমান করে ছড়িয়ে (父) দেওয়া — সেই বিছানো কাপড়ই 'কাপড়'।",
  },
  {
    id: "k_n2_0185", char: "寺",
    components: [
      { component: "土", meaning_bn: "মাটি", role_bn: "উপরের অংশ — ভিত্তি" },
      { component: "寸", meaning_bn: "মাপ", role_bn: "নিচের অংশ — নির্দিষ্ট জমি" },
    ],
    story_bn: "মাপা (寸) জমির (土) ওপর শান্ত ঘর বানিয়ে পূজা করা — সেই পবিত্র জায়গাই 'মন্দির'।",
  },
  {
    id: "k_n2_0186", char: "宇",
    components: [
      { component: "宀", meaning_bn: "ছাদ", role_bn: "উপরের অংশ — আকাশ" },
      { component: "于", meaning_bn: "মাঝের রেখা", role_bn: "নিচের অংশ — বিস্তৃতি" },
    ],
    story_bn: "ছাদের (宀) মতো আকাশ সব দিকে ছড়িয়ে আছে, মাঝে রেখা (于) টানা — সেই সীমাহীন ওপরের জগৎই 'মহাবিশ্ব'।",
  },
  {
    id: "k_n2_0187", char: "巨",
    components: [
      { component: "工", meaning_bn: "কাজের হাতিয়ার", role_bn: "বাইরের অংশ — বড় কাঠামো" },
      { component: "口", meaning_bn: "ভেতরের ফাঁক", role_bn: "ভেতরের অংশ — বিশাল আকার" },
    ],
    story_bn: "হাতিয়ারের (工) মতো বড় কাঠামোর ভেতরে ফাঁক (口) রেখে সাজানো — সাধারণের চেয়ে অনেক বড় সেই মাপই 'বিশাল'।",
  },
  {
    id: "k_n2_0188", char: "震",
    components: [
      { component: "雨", meaning_bn: "বৃষ্টি", role_bn: "উপরের অংশ — আকাশ" },
      { component: "辰", meaning_bn: "থলি, সময়", role_bn: "নিচের অংশ — ভারী আঘাত" },
    ],
    story_bn: "আকাশ থেকে ভারী বৃষ্টি (雨) আর সময়ের (辰) আঘাতে মাটি কেঁপে ওঠে — সেই কাঁপুনিই 'কম্পন'।",
  },
  {
    id: "k_n2_0189", char: "希",
    components: [
      { component: "乂", meaning_bn: "ছেঁড়া দাগ", role_bn: "উপরের অংশ — পাতলা" },
      { component: "布", meaning_bn: "পাতলা কাপড়", role_bn: "নিচের অংশ — বিরল" },
    ],
    story_bn: "পাতলা কাপড়ের (布) সূতা ছিঁড়ে (乂) খুব কমই পাওয়া যায় — সেই কম পাওয়া আর মনের আকাঙ্ক্ষাই 'বিরল'।",
  },
  {
    id: "k_n2_0190", char: "触",
    components: [
      { component: "角", meaning_bn: "শিং", role_bn: "ডানপাশের অংশ — সামনের বস্তু" },
      { component: "虫", meaning_bn: "পোকা", role_bn: "নিচের বামে — স্পর্শ" },
    ],
    story_bn: "পোকা (虫) শুঁড় দিয়ে গরুর শিংয়ের (角) গায়ে লেগে দেখে — সেই লেগে দেখাই 'স্পর্শ'।",
  },
  {
    id: "k_n2_0191", char: "依",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — আশ্রয় নেওয়া" },
      { component: "衣", meaning_bn: "পোশাক", role_bn: "ডানপাশের অংশ — আবরণ" },
    ],
    story_bn: "মানুষ (亻) পোশাকের (衣) মতো অন্যের আশ্রয়ে নিজেকে গুপ্ত করে রাখে — সেই অন্যের ওপর নির্ভর করাই 'নির্ভরশীল'।",
  },
  {
    id: "k_n2_0192", char: "籍",
    components: [
      { component: "竹", meaning_bn: "বাঁশের পাতা", role_bn: "উপরের অংশ — খাতা" },
      { component: "耤", meaning_bn: "নাম লেখা", role_bn: "নিচের অংশ — তালিকা" },
    ],
    story_bn: "বাঁশের পাতায় (竹) মানুষের নাম এক এক করে (耤) লিখে তালিকা বানানো — সেই লিখিত তালিকাই 'নিবন্ধন'।",
  },
  {
    id: "k_n2_0193", char: "汚",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ময়লা জল" },
      { component: "亏", meaning_bn: "কমে যাওয়া", role_bn: "ডানপাশের অংশ — নষ্ট হওয়া" },
    ],
    story_bn: "পরিষ্কার পানিতে (氵) ময়লা পড়ে তার মর্যাদা কমে (亏) যায় — সেই নষ্ট হয়ে যাওয়াই 'ময়লা'।",
  },
  {
    id: "k_n2_0194", char: "枚",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — পাতলা টুকরো" },
      { component: "攵", meaning_bn: "হাতে ধরা", role_bn: "ডানপাশের অংশ — এক এক করে তোলা" },
    ],
    story_bn: "হাতে (攵) কাঠের (木) পাতলা টুকরো এক এক করে তুলে গোনা — সমতল জিনিস গোনার এই ভাগই 'টি'।",
  },
  {
    id: "k_n2_0195", char: "複",
    components: [
      { component: "衤", meaning_bn: "পোশাক", role_bn: "বামের অংশ — স্তর" },
      { component: "復", meaning_bn: "আবার ফেরা", role_bn: "ডানপাশের অংশ — দ্বিতীয় স্তর" },
    ],
    story_bn: "পোশাকের (衤) ওপর আবার (復) একটা স্তর চাপিয়ে দেওয়া — একের ওপর এক যুক্ত হওয়াই 'জটিল, দ্বিগুণ'।",
  },
  {
    id: "k_n2_0196", char: "郵",
    components: [
      { component: "由", meaning_bn: "উৎস", role_bn: "বামের অংশ — যেখান থেকে আসে" },
      { component: "阝", meaning_bn: "পথের চিহ্ন", role_bn: "ডানপাশের অংশ — গন্তব্য" },
    ],
    story_bn: "উৎস (由) থেকে পথের চিহ্ন (阝) বেয়ে চিঠি বা বান্ডিল এক জায়গা থেকে অন্য জায়গায় পৌঁছে যায় — সেই পাঠানোই 'ডাক'।",
  },
  {
    id: "k_n2_0197", char: "仲",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — মধ্যস্থ" },
      { component: "中", meaning_bn: "মাঝ", role_bn: "ডানপাশের অংশ — দুইয়ের মাঝ" },
    ],
    story_bn: "দুই মানুষের ঠিক মাঝে (中) একজন (亻) দাঁড়িয়ে কথা বুঝিয়ে দেয় — সেই মাঝের সম্পর্কই 'মধ্য, মধ্যস্থ'।",
  },
  {
    id: "k_n2_0198", char: "栄",
    components: [
      { component: "木", meaning_bn: "গাছ", role_bn: "মাঝের অংশ — বড় হওয়া" },
      { component: "冖", meaning_bn: "ছায়া", role_bn: "উপরের অংশ — আবরণ" },
      { component: "一", meaning_bn: "ভিত্তি", role_bn: "নিচের অংশ — স্থিতি" },
    ],
    story_bn: "ভিত্তি (一) ভালো হওয়ায় গাছ (木) ভরপুর ডালপালা মেলে ওপরের ছায়ায় (冖) শোভা পায় — সেই উন্নতিই 'সম্মান'।",
  },
  {
    id: "k_n2_0199", char: "札",
    components: [
      { component: "木", meaning_bn: "কাঠের পাতলা টুকরো", role_bn: "বামের অংশ — ফলক" },
      { component: "乚", meaning_bn: "নিচের বাঁকা দাগ", role_bn: "ডানপাশের অংশ — লেখার স্থান" },
    ],
    story_bn: "কাঠের পাতলা টুকরোয় (木) নাম বা দাম লিখে (乚) জিনিসে বেঁধে দেওয়া — সেই লেখা ফলকই 'ট্যাগ'।",
  },
  {
    id: "k_n2_0200", char: "板",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — চওড়া টুকরো" },
      { component: "反", meaning_bn: "উল্টানো", role_bn: "ডানপাশের অংশ — সমান করা" },
    ],
    story_bn: "কাঠের (木) গোটা টুকরো উল্টে (反) সমান করে কাটলে চওড়া সমতল কাঠ পাওয়া যায় — সেই চওড়া কাঠই 'তক্তা, বোর্ড'।",
  },
];

const dataPath = path.join(ROOT, "data", "kanji_n2.json");
const original = fs.readFileSync(dataPath, "utf8");
const data = JSON.parse(original);
const trailingNewline = original.endsWith("\n") ? "\n" : "";
if (original !== JSON.stringify(data, null, 2) + trailingNewline) throw new Error("মূল JSON-এর indent অপ্রত্যাশিত");
if (MAP.length !== 100 || new Set(MAP.map((m) => m.id)).size !== 100) throw new Error("১০০টা ইউনিক এন্ট্রি নেই");

const beforeById = new Map(data.kanji.map((k) => [k.id, JSON.parse(JSON.stringify(k))]));
const byId = new Map(data.kanji.map((k) => [k.id, k]));
const SIMPLIFIED = /[开贝云关讠马见页乐无单为发国书长门东车风电飞鸟鱼杂补处务复]/;
const ENG = /[A-Za-z]{2,}/;

for (const m of MAP) {
  const k = byId.get(m.id);
  if (!k) throw new Error(`কাঞ্জি পাওয়া যায়নি: ${m.id}`);
  if (k.character !== m.char) throw new Error(`অক্ষর মেলেনি: ${m.id}`);
  if (!m.story_bn || !m.story_bn.trim()) throw new Error(`খালি গল্প: ${m.id}`);
  if (ENG.test(m.story_bn) || ENG.test(m.components.map((c) => c.meaning_bn + c.role_bn).join(""))) throw new Error(`ইংরেজি শব্দ: ${m.id}`);
  if (SIMPLIFIED.test(m.components.map((c) => c.component).join(""))) throw new Error(`সরলীকৃত অক্ষর: ${m.id}`);
  k.story_bn = m.story_bn;
  k.components = m.components.map((c) => ({ component: c.component, meaning_bn: c.meaning_bn, role_bn: c.role_bn }));
}

for (const m of MAP) {
  const now = byId.get(m.id);
  const before = beforeById.get(m.id);
  for (const key of Object.keys(now)) {
    if (key === "story_bn" || key === "components") continue;
    if (JSON.stringify(now[key]) !== JSON.stringify(before[key])) throw new Error(`অননুমোদিত ফিল্ড বদলেছে: ${m.id}.${key}`);
  }
}

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + trailingNewline, "utf8");
console.log(`apply করা হয়েছে: ${MAP.length} কাঞ্জি | মোট N2 কাঞ্জি: ${data.kanji.length}`);


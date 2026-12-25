/* N2 গল্প পুনর্লিখন — ব্যাচ ৪ (শেষ: k_n2_0301 … k_n2_0398, ৯৮ কাঞ্জি)
   এক কমান্ডে apply: node scripts/rewrite-n2-stories-b4.js
   শুধু story_bn ও components বদলে; বাকি সব ফিল্ড ও JSON ফরম্যাট অক্ষত।
   ধ্বনি-হিন্ট বাংলা উচ্চারণে, ল্যাটিন নয়। */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const MAP = [
  {
    id: "k_n2_0301", char: "刷",
    components: [
      { component: "尸", meaning_bn: "চাপ দেওয়া", role_bn: "বাইরের অংশ — ব্রাশ চালানো" },
      { component: "巾", meaning_bn: "কাপড়", role_bn: "নিচের অংশ — রঙ মাখানো" },
      { component: "刂", meaning_bn: "ছুরি", role_bn: "ডানপাশের অংশ — ঘষে লাগানো" },
    ],
    story_bn: "কাপড়ের (巾) ওপর ব্রাশ চাপিয়ে (尸) ছুরির ধারের (刂) মতো সমান করে রঙ মাখানো — সেই রঙ তোলাই 'মুদ্রণ'।",
  },
  {
    id: "k_n2_0302", char: "湯",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — জল" },
      { component: "昜", meaning_bn: "উষ্ণ প্রবাহ", role_bn: "ডানপাশের অংশ — গরম" },
    ],
    story_bn: "আগুনে গরম করা পানি (氵) বাষ্প তুলে উঠে (昜) স্নানের পাত্রে ঢালা — সেই গরম পানিই 'গরম পানি, স্নান'।",
  },
  {
    id: "k_n2_0303", char: "溶",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — দ্রাবক" },
      { component: "容", meaning_bn: "ভেতরে ধরা", role_bn: "ডানপাশের অংশ — মিশে যাওয়া" },
    ],
    story_bn: "পানিতে (氵) চিনি বা লবণ ঢেলে নাড়লে সেটা ভেতরে (容) মিশে আলাদা হয়ে যায় না — সেই মিশে যাওয়াই 'দ্রবীভূত'।",
  },
  {
    id: "k_n2_0304", char: "鉱",
    components: [
      { component: "金", meaning_bn: "ধাতু", role_bn: "বামের অংশ — খনিজ" },
      { component: "広", meaning_bn: "বিস্তৃত গহ্বর", role_bn: "ডানপাশের অংশ — খনি" },
    ],
    story_bn: "মাটির বিস্তৃত (広) গহ্বরে ধাতুর (金) শক্ত পাথর পড়ে আছে, খুঁড়ে বের করা হয় — সেই খনির পাথরই 'খনিজ'।",
  },
  {
    id: "k_n2_0305", char: "涙",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ফোঁটা" },
      { component: "戻", meaning_bn: "ফিরে আসা", role_bn: "ডানপাশের অংশ — বারবার ঝরা" },
    ],
    story_bn: "ব্যথায় চোখ থেকে পানির (氵) ফোঁটা বারবার (戻) গাল বেয়ে নামে — সেই চোখের ফোঁটাই 'অশ্রু'।",
  },
  {
    id: "k_n2_0306", char: "匹",
    components: [
      { component: "匸", meaning_bn: "লুকানো ঘেরা", role_bn: "বাইরের অংশ — জোড়া" },
      { component: "儿", meaning_bn: "দুই পা", role_bn: "ভেতরের অংশ — ছোট প্রাণী" },
    ],
    story_bn: "একটা ঘেরার (匸) ভেতরে দুই পা (儿) নিয়ে ছোট্ট প্রাণী বসে আছে — জোড়ায় জোড়ায় থাকা ছোট প্রাণী গোনার ভাগই 'একটি'।",
  },
  {
    id: "k_n2_0307", char: "孫",
    components: [
      { component: "子", meaning_bn: "শিশু", role_bn: "বামের অংশ — নতুন প্রজন্ম" },
      { component: "系", meaning_bn: "বংশের সূতা", role_bn: "ডানপাশের অংশ — বংশ" },
    ],
    story_bn: "বংশের সূতায় (系) নতুন শিশু (子) যুক্ত হয়ে নিচে নামে — সেই পরের প্রজন্মের শিশুই 'নাতি'।",
  },
  {
    id: "k_n2_0308", char: "鋭",
    components: [
      { component: "金", meaning_bn: "ধাতু", role_bn: "বামের অংশ — তরোয়াল" },
      { component: "兌", meaning_bn: "খোলা ধার", role_bn: "ডানপাশের অংশ — তীক্ষ্ণ" },
    ],
    story_bn: "ধাতু (金) পেটে পেটে ঘষে খোলা ধার (兌) তৈরি করা — সেই সামান্য স্পর্শেও কাটে এমন ধারই 'ধারালো'।",
  },
  {
    id: "k_n2_0309", char: "枝",
    components: [
      { component: "木", meaning_bn: "গাছ", role_bn: "বামের অংশ — কাণ্ড" },
      { component: "支", meaning_bn: "পাশে মেলা", role_bn: "ডানপাশের অংশ — ছোট শাখা" },
    ],
    story_bn: "বড় গাছের (木) কাণ্ড থেকে পাশে মেলে (支) ছোট্ট সরু শাখা বেরিয়ে আছে — সেই মেলে থাকা অংশই 'ডাল'।",
  },
  {
    id: "k_n2_0310", char: "塗",
    components: [
      { component: "土", meaning_bn: "মাটি", role_bn: "নিচের অংশ — লেপ" },
      { component: "余", meaning_bn: "অতিরিক্ত রঙ", role_bn: "উপরের অংশ — মাখানো" },
    ],
    story_bn: "দেওয়ালে মাটির (土) লেপ বা রঙ (余) ব্রাশ দিয়ে পাতলা করে মাখিয়ে দেওয়া — সেই লেপনই 'রঙ, প্লাস্টার'।",
  },
  {
    id: "k_n2_0311", char: "軒",
    components: [
      { component: "車", meaning_bn: "গাড়ি", role_bn: "বামের অংশ — চাকা" },
      { component: "干", meaning_bn: "সোজা রেখা", role_bn: "ডানপাশের অংশ — ছাদের ধার" },
    ],
    story_bn: "ঘরের সামনে গাড়ির (車) মতো বেঁধে দেওয়া সোজা (干) ছাদের ধার — সেই বাড়ির চৌকাঠযুক্ত ছাদই 'ছাদ'।",
  },
  {
    id: "k_n2_0312", char: "毒",
    components: [
      { component: "丰", meaning_bn: "গাছের কাণ্ড", role_bn: "উপরের অংশ — ডালপালা" },
      { component: "母", meaning_bn: "মাতৃরূপ", role_bn: "নিচের অংশ — ভেতরের শক্তি" },
    ],
    story_bn: "গাছের (丰) ভেতরে মায়ের (母) মতো লুকোনো শক্তি যা খেলে মানুষ অসুস্থ হয় — সেই ক্ষতিকর রসই 'বিষ'।",
  },
  {
    id: "k_n2_0313", char: "叫",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "বামের অংশ — শব্দ" },
      { component: "丩", meaning_bn: "টেনে বাড়ানো", role_bn: "ডানপাশের অংশ — জোরে টানা" },
    ],
    story_bn: "মুখ (口) খুলে কণ্ঠ জোরে (丩) টেনে উঁচু স্বরে ডাক দেওয়া — সেই জোরের ডাকই 'চিৎকার'।",
  },
  {
    id: "k_n2_0314", char: "拝",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — হাত জোড়া" },
      { component: "拜", meaning_bn: "মাথা নত করা", role_bn: "ডানপাশের অংশ — প্রণাম" },
    ],
    story_bn: "হাত (扌) জোড়া করে মাথা নুইয়ে (拜) সামনের দিকে ঝুঁকে দাঁড়ানো — সেই নম্র অভিবাদনই 'প্রণাম'।",
  },
  {
    id: "k_n2_0315", char: "氷",
    components: [
      { component: "冫", meaning_bn: "বরফের চিহ্ন", role_bn: "বামের অংশ — ঠান্ডা" },
      { component: "水", meaning_bn: "পানি", role_bn: "ডানপাশের অংশ — জমে যাওয়া" },
    ],
    story_bn: "বরফের ঠান্ডা (冫) পানিকে (水) শক্ত করে জমিয়ে দেয় — সেই জমে যাওয়া পানিই 'বরফ'।",
  },
  {
    id: "k_n2_0316", char: "乾",
    components: [
      { component: "十", meaning_bn: "রোদ, ক্রস", role_bn: "বামের অংশ — শুকানো" },
      { component: "乞", meaning_bn: "আকাশের নিচ", role_bn: "মাঝের অংশ — পানি শেষ" },
      { component: "乙", meaning_bn: "বাঁকা ভাব", role_bn: "ডানপাশের অংশ — শুকনো রেখা" },
    ],
    story_bn: "রোদ (十) আর আকাশের (乞) বাতাসে মাটির পানি শেষ হয়ে বাঁকা (乙) ফাটল পড়ে — সেই পানিহীনতাই 'শুকনো'।",
  },
  {
    id: "k_n2_0317", char: "棒",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — দণ্ড" },
      { component: "奉", meaning_bn: "দুই হাতে ধরা", role_bn: "ডানপাশের অংশ — ব্যবহার" },
    ],
    story_bn: "গাছের (木) সোজা কাণ্ড কেটে দুই হাতে (奉) ধরে হাতিয়ার বা লাঠি হিসেবে ব্যবহার করা — সেই সোজা কাঠি 'কাঠি, লাঠি'।",
  },
  {
    id: "k_n2_0318", char: "祈",
    components: [
      { component: "礻", meaning_bn: "বেদি", role_bn: "বামের অংশ — দেবতা" },
      { component: "斤", meaning_bn: "কুড়াল", role_bn: "ডানপাশের অংশ — নিবেদন" },
    ],
    story_bn: "বেদির (礻) সামনে হাত জোড়া করে নিজের ইচ্ছা নিবেদন (斤) করা — সেই মনোকামনাই 'প্রার্থনা'।",
  },
  {
    id: "k_n2_0319", char: "拾",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — তোলা" },
      { component: "合", meaning_bn: "একত্রিত", role_bn: "ডানপাশের অংশ — গোছানো" },
    ],
    story_bn: "মাটিতে ছড়ানো জিনিস হাতে (扌) এক এক করে তুলে এক জায়গায় (合) গোছানো — সেই তুলে নেওয়াই 'তোলা'।",
  },
  {
    id: "k_n2_0320", char: "粉",
    components: [
      { component: "米", meaning_bn: "চাল", role_bn: "বামের অংশ — শস্য" },
      { component: "分", meaning_bn: "ভাগ করা", role_bn: "ডানপাশের অংশ — গুঁড়ো" },
    ],
    story_bn: "শুকনো চাল (米) কলের ভেতরে ভাগ ভাগ (分) করে পিষে সাদা গুঁড়া বানানো — সেই পিষে করা গুঁড়াই 'গুঁড়া'।",
  },
  {
    id: "k_n2_0321", char: "糸",
    components: [
      { component: "糸", meaning_bn: "পেঁচানো সুতো", role_bn: "পুরো ছবি — দুই সূতা জড়ানো" },
    ],
    story_bn: "দুটো সরু সূতা পরস্পর পেঁচিয়ে একটানা লম্বা তন্তু তৈরি করছে — একটাই ছবি: 'সুতো'।",
  },
  {
    id: "k_n2_0322", char: "綿",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — তন্তু" },
      { component: "帛", meaning_bn: "সাদা কাপড়", role_bn: "ডানপাশের অংশ — নরম আবরণ" },
    ],
    story_bn: "সাদা নরম তুলোর সুতো (糸) বোনে কাপড় (帛) তৈরি হয় — সেই নরম তুলো আর কাপড়ই 'পট'।",
  },
  {
    id: "k_n2_0323", char: "汗",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ফোঁটা" },
      { component: "干", meaning_bn: "শুকানো, বাইরে", role_bn: "ডানপাশের অংশ — গায়ে বেরোনো" },
    ],
    story_bn: "গরমে শরীর থেকে পানির (氵) ফোঁটা চামড়ায় (干) বেরিয়ে আসে — সেই শরীরের ফোঁটাই 'ঘাম'।",
  },
  {
    id: "k_n2_0324", char: "銅",
    components: [
      { component: "金", meaning_bn: "ধাতু", role_bn: "বামের অংশ — উপাদান" },
      { component: "同", meaning_bn: "একই রঙ", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "ধাতুর (金) মতো উজ্জ্বল লালচে-বাদামী একই রঙের (同) ধাতু মুদ্রা বা পাত্রে বানানো — সেই ধাতুই 'তামা'। ডানপাশের অংশ 'দোউ' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0325", char: "湿",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ভিজা" },
      { component: "顕", meaning_bn: "সামনে দেখা", role_bn: "ডানপাশের অংশ — ভেতরে প্রবেশ" },
    ],
    story_bn: "পানি (氵) জিনিসের ভেতরে প্রবেশ করে দেখা যায় সামনে ভিজে গেছে — সেই ভিজে থাকা অবস্থাই 'আর্দ্র'।",
  },
  {
    id: "k_n2_0326", char: "瓶",
    components: [
      { component: "并", meaning_bn: "দুই পাশ", role_bn: "উপরের অংশ — সরু গলা" },
      { component: "瓦", meaning_bn: "মাটির পাত্র", role_bn: "নিচের অংশ — গোল দেহ" },
    ],
    story_bn: "মাটির (瓦) গোল পাত্রের ওপর দুই পাশ (并) মিলে সরু গলা তুলে দেওয়া — সেই সরুগলা পাত্রই 'বোতল'।",
  },
  {
    id: "k_n2_0327", char: "咲",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "বামের অংশ — ফোটা" },
      { component: "欠", meaning_bn: "খোলা", role_bn: "ডানপাশের অংশ — পাপড়ি মেলা" },
    ],
    story_bn: "কুঁড়ির মুখ (口) খুলে (欠) পাপড়ি মেলে হাসির মতো ফুটে ওঠে — সেই ফুটে ওঠাই 'ফোলা, ফুল ফোটা'।",
  },
  {
    id: "k_n2_0328", char: "召",
    components: [
      { component: "刀", meaning_bn: "ছুরি", role_bn: "উপরের অংশ — জোর" },
      { component: "口", meaning_bn: "মুখ", role_bn: "নিচের অংশ — ডাক" },
    ],
    story_bn: "ছুরির (刀) মতো তীক্ষ্ণ স্বরে মুখ (口) খুলে জোরে কাউকে ডাকা — সেই ডাকই 'আহ্বান'।",
  },
  {
    id: "k_n2_0329", char: "缶",
    components: [
      { component: "缶", meaning_bn: "মাটির পাত্র", role_bn: "পুরো ছবি — ঢাকনাসহ ছোট ভাঁড়" },
    ],
    story_bn: "ওপরে ছোট্ট ঢাকনা, নিচে গোল মাটির দেহ — একটাই ছবি: 'পাত্র, টিন'।",
  },
  {
    id: "k_n2_0330", char: "隻",
    components: [
      { component: "隹", meaning_bn: "পাখি", role_bn: "ডানপাশের অংশ — একটা পাখি" },
      { component: "又", meaning_bn: "হাত", role_bn: "নিচের অংশ — ধরে রাখা" },
    ],
    story_bn: "হাতে (又) একটা পাখি (隹) ধরে রাখা — জোড়ার একটা, সেই একক গোনাই 'একটি'।",
  },
  {
    id: "k_n2_0331", char: "脂",
    components: [
      { component: "月", meaning_bn: "মাংস", role_bn: "বামের অংশ — শরীর" },
      { component: "旨", meaning_bn: "সারাংশ", role_bn: "ডানপাশের অংশ — জমা রস" },
    ],
    story_bn: "মাংসের (月) ভেতরে সারাংশের (旨) মতো সাদা রস জমে আছে — সেই জমা রসই 'চর্বি'।",
  },
  {
    id: "k_n2_0332", char: "蒸",
    components: [
      { component: "艹", meaning_bn: "পাতা", role_bn: "উপরের অংশ — সবুজ" },
      { component: "丞", meaning_bn: "তলায় আগুন", role_bn: "মাঝের অংশ — উঠা" },
      { component: "灬", meaning_bn: "আগুন", role_bn: "নিচের অংশ — গরম" },
    ],
    story_bn: "নিচে আগুন (灬) জ্বলে পাত্রের পাতা (艹) গরম (丞) হয়ে সাদা বাষ্প ওঠে — সেই উঠা বাষ্পই 'ভাপ'।",
  },
  {
    id: "k_n2_0333", char: "肌",
    components: [
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "বামের অংশ — শরীর" },
      { component: "几", meaning_bn: "নমনীয় পৃষ্ঠ", role_bn: "ডানপাশের অংশ — বাঁকা তল" },
    ],
    story_bn: "দেহের (月) বাঁকা নমনীয় (几) বাইরের আবরণ স্পর্শে মসৃণ লাগে — সেই বাইরের আবরণই 'ত্বক'।",
  },
  {
    id: "k_n2_0334", char: "耕",
    components: [
      { component: "耒", meaning_bn: "লাঙল", role_bn: "বামের অংশ — হাতিয়ার" },
      { component: "井", meaning_bn: "সমান সারি", role_bn: "ডানপাশের অংশ — মাটির চাস" },
    ],
    story_bn: "লাঙল (耒) দিয়ে মাটিতে সমান সারি (井) টেনে চাষ করা — সেই মাটি খোঁড়ার কাজই 'চাষ'।",
  },
  {
    id: "k_n2_0335", char: "鈍",
    components: [
      { component: "金", meaning_bn: "ধাতু", role_bn: "বামের অংশ — তরোয়াল" },
      { component: "屯", meaning_bn: "থমকে থাকা", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "ধাতুর (金) তরোয়াল ঘষা না হওয়ায় থমকে (屯) ধার হারিয়েছে, কাটে না — সেই ভোঁতা আর কম সাড়া দেওয়াই 'ধীর'।",
  },
  {
    id: "k_n2_0336", char: "泥",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ভিজা" },
      { component: "尼", meaning_bn: "নিচে লেগে থাকা", role_bn: "ডানপাশের অংশ — আটকে যাওয়া" },
    ],
    story_bn: "পানি (氵) মাটির সাথে মিশে নিচে (尼) লেগে আটকে পায়ে উঠে আসে — সেই ভিজে আটকে থাকা মাটিই 'কাদা'।",
  },
  {
    id: "k_n2_0337", char: "隅",
    components: [
      { component: "阝", meaning_bn: "পাহাড়ি ঢাল", role_bn: "বামের অংশ — দেওয়াল" },
      { component: "禺", meaning_bn: "কোণের দিক", role_bn: "ডানপাশের অংশ — ফাঁক" },
    ],
    story_bn: "পাহাড়ি দেওয়ালের (阝) শেষে দুই দিক মিলে (禺) একটা সংকুচিত ফাঁক তৈরি হয় — সেই আড়ালের কোণাই 'কোণা'।",
  },
  {
    id: "k_n2_0338", char: "灯",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "বামের অংশ — জ্বালা" },
      { component: "丁", meaning_bn: "দণ্ড, স্তম্ভ", role_bn: "ডানপাশের অংশ — ধারক" },
    ],
    story_bn: "ছোট্ট দণ্ডের (丁) ওপর আগুন (火) জ্বালিয়ে রাতে আলো করা — সেই আলো দেওয়ার সরঞ্জামই 'ল্যাম্প, আলো'।",
  },
  {
    id: "k_n2_0339", char: "辛",
    components: [
      { component: "辛", meaning_bn: "তীক্ষ্ণ কাঠি", role_bn: "পুরো ছবি — খোঁচা দেওয়া অস্ত্র" },
    ],
    story_bn: "ওপরের তীক্ষ্ণ মাথা নিচের দণ্ডে বসে খোঁচা দেয়, জিভে লাগলে তিক্ত লাগে — একটাই ছবি: 'তীক্ষ্ণ, তিক্ত'।",
  },
  {
    id: "k_n2_0340", char: "磨",
    components: [
      { component: "麻", meaning_bn: "ঘষার পাথর", role_bn: "উপরের অংশ — ঘর্ষণ" },
      { component: "石", meaning_bn: "পাথর", role_bn: "নিচের অংশ — ঘষার তল" },
    ],
    story_bn: "পাথরের (石) তলে ছুরি বা দানা বারবার ঘষে (麻) ধার বা মসৃণতা আনা — সেই ঘষে মসৃণ করাই 'ঘষা'।",
  },
  {
    id: "k_n2_0341", char: "麦",
    components: [
      { component: "麦", meaning_bn: "গমের শীষ", role_bn: "পুরো ছবি — নুইয়ে পড়া শীষ" },
    ],
    story_bn: "ভারী দানায় নুইয়ে পড়া শীষের ছবি, নিচে পা মেলে দাঁড়িয়ে আছে — একটাই ছবি: 'গম'।",
  },
  {
    id: "k_n2_0342", char: "姓",
    components: [
      { component: "女", meaning_bn: "নারী", role_bn: "বামের অংশ — মাতৃবংশ" },
      { component: "生", meaning_bn: "জন্ম", role_bn: "ডানপাশের অংশ — জন্মের নাম" },
    ],
    story_bn: "মায়ের (女) বংশে জন্ম (生) নেওয়ার সময় যে নাম দেওয়া হয় — সেই বংশের নামই 'পরিবারের নাম'।",
  },
  {
    id: "k_n2_0343", char: "筒",
    components: [
      { component: "竹", meaning_bn: "বাঁশ", role_bn: "উপরের অংশ — ফাঁপা দণ্ড" },
      { component: "甬", meaning_bn: "খোলা নল", role_bn: "নিচের অংশ — ধ্বনি" },
    ],
    story_bn: "বাঁশের (竹) ফাঁপা দণ্ডের ভেতরে বাতাস বা জিনিস ঢুকে যায় — সেই ফাঁপা নলই 'নল, সিলিন্ডার'।",
  },
  {
    id: "k_n2_0344", char: "鼻",
    components: [
      { component: "自", meaning_bn: "নাক", role_bn: "উপরের অংশ — শ্বাসের পথ" },
      { component: "畀", meaning_bn: "নিচের দুই ছিদ্র", role_bn: "নিচের অংশ — ফোঁটা" },
    ],
    story_bn: "মুখের ওপরে নাক (自) বেরিয়ে আছে, নিচে দুটো ছিদ্র (畀) দিয়ে শ্বাস আর গন্ধ ঢুকে যায় — সেই অঙ্গই 'নাক'।",
  },
  {
    id: "k_n2_0345", char: "粒",
    components: [
      { component: "米", meaning_bn: "চাল", role_bn: "বামের অংশ — শস্য" },
      { component: "立", meaning_bn: "দাঁড়ানো দানা", role_bn: "ডানপাশের অংশ — আলাদা" },
    ],
    story_bn: "চালের (米) আলাদা আলাদা দানা (立) এক এক করে মাটিতে পড়ে আছে — সেই একক দানাই 'দানার'।",
  },
  {
    id: "k_n2_0346", char: "詞",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — বাক্য" },
      { component: "司", meaning_bn: "সাজানো", role_bn: "ডানপাশের অংশ — অর্থ" },
    ],
    story_bn: "কথা (言) সাজিয়ে (司) একটা নির্দিষ্ট অর্থ দেওয়া — সেই অর্থবহ কথার এককই 'শব্দ'।",
  },
  {
    id: "k_n2_0347", char: "胃",
    components: [
      { component: "田", meaning_bn: "ভাঁজযুক্ত থলি", role_bn: "উপরের অংশ — ভেতরের খণ্ড" },
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "নিচের অংশ — অঙ্গ" },
    ],
    story_bn: "দেহের (月) ভেতরে ভাঁজ-ভাঁজ করা থলি (田) খাবার গ্রহণ করে গলে দেয় — সেই থলিই 'পাকস্থলী'।",
  },
  {
    id: "k_n2_0348", char: "畳",
    components: [
      { component: "叠", meaning_bn: "স্তর স্তর করে ভাঁজা", role_bn: "উপরের অংশ — ভাঁজ" },
      { component: "冖", meaning_bn: "আচ্ছাদন", role_bn: "নিচের অংশ — মেঝে" },
    ],
    story_bn: "ঘাসের মাদুর স্তর স্তর করে (叠) ভাঁজে মেঝেতে (冖) পেতে দেওয়া — সেই ভাঁজা মাদুরই 'টাতা'।",
  },
  {
    id: "k_n2_0349", char: "机",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — টেবিল" },
      { component: "几", meaning_bn: "ছোট পা", role_bn: "ডানপাশের অংশ — বসার আকার" },
    ],
    story_bn: "কাঠের (木) সমতল তল নিচে ছোট পা (几) দিয়ে উঁচু করে বসানো — সেই কাঠের সমতল জায়গাই 'টেবিল'।",
  },
  {
    id: "k_n2_0350", char: "膚",
    components: [
      { component: "盧", meaning_bn: "বাইরের আবরণ", role_bn: "উপরের অংশ — ধ্বনি" },
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "নিচের অংশ — ত্বক" },
    ],
    story_bn: "দেহের (月) চারপাশে বাইরের (盧) নরম আবরণ গায়ে লেগে আছে — সেই আবরণই 'ত্বক'।",
  },
  {
    id: "k_n2_0351", char: "濯",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ধোয়া" },
      { component: "翟", meaning_bn: "পাখির পালক", role_bn: "ডানপাশের অংশ — ঝেড়ে পরিষ্কার" },
    ],
    story_bn: "পানিতে (氵) কাপড় ডুবিয়ে পাখির পালকের (翟) মতো ঝেড়ে ময়লা তোলা — সেই কাপড় ধোয়াই 'ধোয়া'।",
  },
  {
    id: "k_n2_0352", char: "塔",
    components: [
      { component: "土", meaning_bn: "মাটি, ইট", role_bn: "বামের অংশ — ভিত্তি" },
      { component: "合", meaning_bn: "স্তর মিলানো", role_bn: "ডানপাশের অংশ — উঁচু গড়ন" },
    ],
    story_bn: "ইট-মাটি (土) স্তরে স্তরে (合) মিলিয়ে আকাশের দিকে উঁচু করে গড়া — সেই উঁচু গড়নই 'মিনার'।",
  },
  {
    id: "k_n2_0353", char: "沸",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — পাত্রে জল" },
      { component: "弗", meaning_bn: "জোরে বাঁধা", role_bn: "ডানপাশের অংশ — আটকানো বাষ্প" },
    ],
    story_bn: "পাত্রের পানি (氵) গরম করে ঢাকনা দিয়ে আটকালে (弗) বুদবুদ করে বেরিয়ে আসে — সেই বুদবুদ ওঠাই 'ফুটানো'।",
  },
  {
    id: "k_n2_0354", char: "灰",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "নিচের অংশ — পোড়া" },
      { component: "凡", meaning_bn: "ছড়ানো ধুলো", role_bn: "উপরের অংশ — সামান্য" },
    ],
    story_bn: "আগুনে (火) কাঠ পুড়ে সামান্য (凡) ধুলোর মতো ছাই হয়ে পড়ে থাকে — সেই পোড়া ধুলোই 'ছাই'।",
  },
  {
    id: "k_n2_0355", char: "菓",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — গাছ" },
      { component: "果", meaning_bn: "ফল", role_bn: "নিচের অংশ — পাকা ফল" },
    ],
    story_bn: "গাছের (艹) ডালে পাকা ফল (果) ঝুলে আছে, খুব মিষ্টি — সেই পাকা ফল আর মিষ্টান্নই 'ফল'।",
  },
  {
    id: "k_n2_0356", char: "帽",
    components: [
      { component: "巾", meaning_bn: "কাপড়", role_bn: "বামের অংশ — টুপির কাপড়" },
      { component: "冒", meaning_bn: "মাথা ঢাকা", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "কাপড় (巾) দিয়ে মাথা ঢেক (冒) রোদ বা ঠান্ডা থেকে বাঁচা — সেই মাথার আবরণই 'টুপি'।",
  },
  {
    id: "k_n2_0357", char: "枯",
    components: [
      { component: "木", meaning_bn: "গাছ", role_bn: "বামের অংশ — চারা" },
      { component: "古", meaning_bn: "পুরনো, শেষ", role_bn: "ডানপাশের অংশ — পানি না পাওয়া" },
    ],
    story_bn: "পানি না পেয়ে গাছের (木) পাতা পুরনো (古) হয়ে হলুদ পড়ে যাচ্ছে — সেই শুকিয়ে যাওয়াই 'শুকনো'।",
  },
  {
    id: "k_n2_0358", char: "釜",
    components: [
      { component: "父", meaning_bn: "বড় ভাঁড়ের ধার", role_bn: "উপরের অংশ — মুখ" },
      { component: "金", meaning_bn: "ধাতু", role_bn: "নিচের অংশ — পাত্র" },
    ],
    story_bn: "ধাতুর (金) গোল পাত্রে চওড়া মুখ (父) বসিয়ে খাবার রান্না করা — সেই বড় ধাতুর হাঁড়িই 'চুলা, কড়াই'।",
  },
  {
    id: "k_n2_0359", char: "涼",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ঠান্ডা" },
      { component: "京", meaning_bn: "উঁচু ঘর", role_bn: "ডানপাশের অংশ — ছায়া" },
    ],
    story_bn: "উঁচু ঘরের (京) ছায়ায় পানির (氵) ঠান্ডা হাওয়া বয়ে আরাম দেয় — সেই স্নিগ্ধতাই 'ঠান্ডা'।",
  },
  {
    id: "k_n2_0360", char: "舟",
    components: [
      { component: "舟", meaning_bn: "নৌকা", role_bn: "পুরো ছবি — মাঝখানে দুই বেঞ্চ" },
    ],
    story_bn: "দুই নাক উঁচু, মাঝে দুটো বেঞ্চ আর চারপাশে পানি — সামনাসামনি দেখা 'নৌকা'।",
  },
  {
    id: "k_n2_0361", char: "貝",
    components: [
      { component: "貝", meaning_bn: "শঙ্খের খোসা", role_bn: "পুরো ছবি — দুই পা মেলানো খোসা" },
    ],
    story_bn: "সমুদ্রের শঙ্খের খোসা মাটিতে নিচের দুই পা মেলে দাঁড়িয়ে আছে — একটাই ছবি: 'খোসা, মুদ্রা'।",
  },
  {
    id: "k_n2_0362", char: "符",
    components: [
      { component: "竹", meaning_bn: "বাঁশের ফলক", role_bn: "উপরের অংশ — লেখা" },
      { component: "付", meaning_bn: "হাতে দেওয়া", role_bn: "নিচের অংশ — মিলানো" },
    ],
    story_bn: "বাঁশের ফলকে (竹) লেখা চিহ্ন দুই ভাগে ভেঙে একটা নিজে, একটা অন্যকে দিয়ে (付) মিলিয়ে দেখা — সেই মিলের চিহ্নই 'চিহ্ন'।",
  },
  {
    id: "k_n2_0363", char: "憎",
    components: [
      { component: "忄", meaning_bn: "মন", role_bn: "বামের অংশ — আবেগ" },
      { component: "曽", meaning_bn: "বারবার", role_bn: "ডানপাশের অংশ — জমে থাকা" },
    ],
    story_bn: "বারবার (曽) আঘাত পেয়ে মনে (忄) জমে থাকা তীব্র অপছন্দ — সেই জমা আবেগই 'ঘৃণা'।",
  },
  {
    id: "k_n2_0364", char: "皿",
    components: [
      { component: "皿", meaning_bn: "থালা", role_bn: "পুরো ছবি — নিচে পা, ওপরের খোলা মুখ" },
    ],
    story_bn: "নিচে ছোট্ট পা দুটো, ওপরে চওড়া খোলা মুখ — একটাই ছবি: 'থালা, প্লেট'।",
  },
  {
    id: "k_n2_0365", char: "肯",
    components: [
      { component: "止", meaning_bn: "পা, থামা", role_bn: "উপরের অংশ — সম্মত" },
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "নিচের অংশ — অনুমতি" },
    ],
    story_bn: "মাথা নুইয়ে দাঁড়িয়ে (止) নিজের দেহ-মন (月) দিয়ে 'হ্যাঁ' বলা — সেই রাজি হওয়াই 'সম্মতি'।",
  },
  {
    id: "k_n2_0366", char: "燥",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "বামের অংশ — তাপ" },
      { component: "喿", meaning_bn: "উপরে শুকানো", role_bn: "ডানপাশের অংশ — পানি শেষ" },
    ],
    story_bn: "আগুনের (火) তাপে উপরের (喿) আর্দ্রতা উড়ে যায়, কাঠ বা মাটি শক্ত হয়ে যায় — সেই পানিশূন্যতাই 'শুকনো'।",
  },
  {
    id: "k_n2_0367", char: "畜",
    components: [
      { component: "亠", meaning_bn: "ছাউনি", role_bn: "উপরের অংশ — আশ্রয়" },
      { component: "田", meaning_bn: "মাঠ", role_bn: "নিচের অংশ — চারণভূমি" },
    ],
    story_bn: "ছাউনির (亠) নিচে মাঠে (田) গরু-ছাগল বেঁধে রেখে যত্নে পালা — সেই পালা প্রাণীই 'পশু'।",
  },
  {
    id: "k_n2_0368", char: "瓦",
    components: [
      { component: "瓦", meaning_bn: "মাটির টাইল", role_bn: "পুরো ছবি — বাঁকা চাপা টুকরো" },
    ],
    story_bn: "মাটি চেপে বাঁকা করে বানানো ছাদের টুকরো, একটা আরেকটার ওপর বসে — একটাই ছবি: 'ছাদের টালি'।",
  },
  {
    id: "k_n2_0369", char: "挟",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — চেপে ধরা" },
      { component: "夹", meaning_bn: "দুই পাশ থেকে", role_bn: "ডানপাশের অংশ — মাঝে আটকানো" },
    ],
    story_bn: "দুই পাশ থেকে (夹) হাতে (扌) চেপে মাঝের জিনিস আটকে ধরা — সেই দুই দিকে চাপ দেওয়াই 'চাপা'।",
  },
  {
    id: "k_n2_0370", char: "曇",
    components: [
      { component: "日", meaning_bn: "সূর্য", role_bn: "উপরের অংশ — আলো" },
      { component: "雲", meaning_bn: "মেঘ", role_bn: "নিচের অংশ — আড়াল" },
    ],
    story_bn: "সূর্যের (日) সামনে মেঘ (雲) এসে আড়াল করে দেয়, আলো ম্লান পড়ে — সেই মেঘে ঢাকা আকাশই 'মেঘলা'।",
  },
  {
    id: "k_n2_0371", char: "滴",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — ফোঁটা" },
      { component: "啇", meaning_bn: "ঝরে পড়া", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "পাত্রের কিনারা বেয়ে পানির (氵) একটিমাত্র ফোঁটা (啇) নিচে ঝরে পড়ে — সেই ঝরা ফোঁটাই 'ফোঁটা'।",
  },
  {
    id: "k_n2_0372", char: "爪",
    components: [
      { component: "爪", meaning_bn: "নখ, পঞ্জা", role_bn: "পুরো ছবি — তিন আঙুল বাঁকে নামছে" },
    ],
    story_bn: "ওপর থেকে তিনটি বাঁকা আঙুল নিচে নেমে কিছু আঁকড়ে ধরছে — একটাই ছবি: 'নখ, পঞ্জা'।",
  },
  {
    id: "k_n2_0373", char: "枕",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — বালিশের চৌকাঠ" },
      { component: "冘", meaning_bn: "মাথা রাখা", role_bn: "ডানপাশের অংশ — শোওয়া" },
    ],
    story_bn: "কাঠের (木) ছোট্ট চৌকাঠে মাথা (冘) রেখে শুয়ে ঘুমানো — সেই মাথা-রাখার জিনিসই 'বালিশ'।",
  },
  {
    id: "k_n2_0374", char: "丼",
    components: [
      { component: "亠", meaning_bn: "ঢাকনা", role_bn: "উপরের অংশ — মুখ" },
      { component: "八", meaning_bn: "নিচের ভিত্তি", role_bn: "নিচের অংশ — গোল দেহ" },
    ],
    story_bn: "ওপরে চওড়া ঢাকনা (亠), নিচে গোল পাত্রের ভিত্তি (八) — ভাত বা স্যুপের বড় বাটি, সেই 'পাতিল'।",
  },
  {
    id: "k_n2_0375", char: "斬",
    components: [
      { component: "車", meaning_bn: "গাড়ি, কাঠ", role_bn: "বামের অংশ — কাটার বস্তু" },
      { component: "斤", meaning_bn: "কুড়াল", role_bn: "ডানপাশের অংশ — আঘাত" },
    ],
    story_bn: "কুড়াল (斤) তুলে এক কোপে কাঠ বা গোটা জিনিস দুই ভাগ করে ফেলা — সেই কেটে দেওয়াই 'কাটা'।",
  },
  {
    id: "k_n2_0376", char: "餅",
    components: [
      { component: "食", meaning_bn: "খাবার", role_bn: "বামের অংশ — খাওয়া" },
      { component: "并", meaning_bn: "দুই পাশ চাপা", role_bn: "ডানপাশের অংশ — গোল চাপ" },
    ],
    story_bn: "ভাতের আটা দুই হাতে (并) চেপে গোল করে (食) রান্না করা মিষ্টি খাবার — সেই চাপা ভাতের পিঠাই 'রুটি, মোচি'।",
  },
  {
    id: "k_n2_0377", char: "芯",
    components: [
      { component: "艸", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — সূতা" },
      { component: "心", meaning_bn: "হৃদয়, মাঝ", role_bn: "নিচের অংশ — ভেতর" },
    ],
    story_bn: "মোমবাতির সূতা (艸) ঠিক মাঝখানে (心) দাঁড়িয়ে আগুন ধারণ করে — সেই মাঝের সরু অংশই 'কেন্দ্র, সলতে'।",
  },
  {
    id: "k_n2_0378", char: "伺",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — সেবক" },
      { component: "司", meaning_bn: "অধিকর্তা", role_bn: "ডানপাশের অংশ — সামনে" },
    ],
    story_bn: "অধিকর্তার (司) সামনে মানুষ (亻) নম্রভাবে দাঁড়িয়ে কথা জানতে চায় — সেই সাক্ষাৎ আর জিজ্ঞাসাই 'জিজ্ঞাসা করা'।",
  },
  {
    id: "k_n2_0379", char: "匂",
    components: [
      { component: "勹", meaning_bn: "বাঁকা আবরণ", role_bn: "বাইরের অংশ — ছড়ানো" },
      { component: "句", meaning_bn: "বাঁকা সূত্র", role_bn: "ভেতরের অংশ — গন্ধের ঢেউ" },
    ],
    story_bn: "বাঁকা আবরণের (勹) ভেতর থেকে সূতার (句) মতো সুগন্ধ ভেসে চারপাশে ছড়ায় — সেই ভেসে আসা গন্ধই 'সুগন্ধ'।",
  },
  {
    id: "k_n2_0380", char: "麓",
    components: [
      { component: "林", meaning_bn: "গাছের ঝোপ", role_bn: "উপরের অংশ — পাহাড়ি বন" },
      { component: "鹿", meaning_bn: "হরিণ", role_bn: "নিচের অংশ — চারণভূমি" },
    ],
    story_bn: "পাহাড়ি বনের (林) নিচে হরিণ (鹿) এসে ঘাস খায় — সেই পাহাড়ের গোড়ার জায়গাই 'পাহাড়ের পাদদেশ'।",
  },
  {
    id: "k_n2_0381", char: "稽",
    components: [
      { component: "禾", meaning_bn: "শস্য", role_bn: "বামের অংশ — হিসাব" },
      { component: "旨", meaning_bn: "মনের উদ্দেশ্য", role_bn: "ডানপাশের অংশ — বিচার" },
    ],
    story_bn: "শস্যের (禾) হিসাব মেলিয়ে মনের উদ্দেশ্য (旨) যাচাই করে দেখা — সেই মন দিয়ে বিচার করাই 'বিবেচনা'।",
  },
  {
    id: "k_n2_0382", char: "蹴",
    components: [
      { component: "足", meaning_bn: "পা", role_bn: "বামের অংশ — লাঠি" },
      { component: "卒", meaning_bn: "শেষ বল", role_bn: "ডানপাশের অংশ — আঘাত" },
    ],
    story_bn: "পা (足) জোরে তুলে বলে (卒) আছড়ে মারা — সেই পায়ের আঘাতই 'কিক'।",
  },
  {
    id: "k_n2_0383", char: "蓋",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — ঢাকনা" },
      { component: "合", meaning_bn: "মিলিয়ে বন্ধ", role_bn: "নিচের অংশ — আবরণ" },
    ],
    story_bn: "ঘাস-পাতার (艹) মতো চওড়া ঢাকনা পাত্রের মুখে মিলিয়ে (合) বন্ধ করে রাখা — সেই ঢাকনাই 'ঢক'।",
  },
  {
    id: "k_n2_0384", char: "拭",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — ঘষা" },
      { component: "式", meaning_bn: "সমান নকশা", role_bn: "ডানপাশের অংশ — রেখা মেলানো" },
    ],
    story_bn: "হাতে (扌) কাপড় নিয়ে সমান সমান (式) রেখা টেনে ধুলো মুছে সাফ করা — সেই মুছে সাফ করাই 'মুছা'।",
  },
  {
    id: "k_n2_0385", char: "煎",
    components: [
      { component: "前", meaning_bn: "সামনের পাত্র", role_bn: "উপরের অংশ — কড়াই" },
      { component: "灬", meaning_bn: "আগুন", role_bn: "নিচের অংশ — তাপ" },
    ],
    story_bn: "নিচে আগুন (灬) জ্বালিয়ে সামনের কড়াইয়ে (前) খাবার ভেজে বা সিদ্ধ করা — সেই রান্নাই 'ভাজানো'।",
  },
  {
    id: "k_n2_0386", char: "嗅",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "বামের অংশ — শ্বাস" },
      { component: "臭", meaning_bn: "গন্ধ", role_bn: "ডানপাশের অংশ — টানা" },
    ],
    story_bn: "মুখ (口) ও নাক দিয়ে বাতাস টেনে ফুল বা খাবারের গন্ধ (臭) জানা — সেই গন্ধ গ্রহণই 'ঘ্রাণ'।",
  },
  {
    id: "k_n2_0387", char: "塞",
    components: [
      { component: "宀", meaning_bn: "ছাদ", role_bn: "উপরের অংশ — দরজা" },
      { component: "井", meaning_bn: "ভেতরের পথ", role_bn: "মাঝের অংশ — ফাঁক" },
      { component: "土", meaning_bn: "মাটি", role_bn: "নিচের অংশ — বাঁধ" },
    ],
    story_bn: "দরজার (宀) ভেতরের ফাঁক (井) মাটি (土) দিয়ে চাপ দিয়ে বন্ধ করে দেওয়া — সেই ফাঁক বুজিয়ে দেওয়াই 'বন্ধ'।",
  },
  {
    id: "k_n2_0388", char: "宛",
    components: [
      { component: "宀", meaning_bn: "ছাদ", role_bn: "উপরের অংশ — ঘর" },
      { component: "夗", meaning_bn: "বাঁকা", role_bn: "নিচের অংশ — সুন্দর মিল" },
    ],
    story_bn: "ছাদের (宀) নিচে বাঁকা (夗) রেখা ঠিক মতো মিলে বসেছে — কোনো ত্রুটি নেই, সেই ঠিক মিলেই 'ঠিক'।",
  },
  {
    id: "k_n2_0389", char: "巾",
    components: [
      { component: "巾", meaning_bn: "ঝুলানো কাপড়", role_bn: "পুরো ছবি — দুই পাশ ঝুলে পড়া" },
    ],
    story_bn: "মাঝখানে সোজা রেখা, দুই পাশে কাপড় নুইয়ে ঝুলে আছে — একটাই ছবি: 'কাপড়, গামছা'।",
  },
  {
    id: "k_n2_0390", char: "捻",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — পেঁচানো" },
      { component: "念", meaning_bn: "মনে ধরা", role_bn: "ডানপাশের অংশ — টান" },
    ],
    story_bn: "হাতে (扌) সুতোর দুই প্রান্ত ধরে মনের মতো (念) পেঁচিয়ে গিঁট বানানো — সেই পেঁচানো গিঁটই 'গিঁট'।",
  },
  {
    id: "k_n2_0391", char: "桁",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — বড় কড়িকাঠ" },
      { component: "行", meaning_bn: "সারি", role_bn: "ডানপাশের অংশ — পাশাপাশি" },
    ],
    story_bn: "কাঠের (木) মোটা দণ্ড সারি সারি (行) বসিয়ে ছাদের ভার ধরানো — সেই অনুভূমিক কাঠই 'কড়িকাঠ'।",
  },
  {
    id: "k_n2_0392", char: "潰",
    components: [
      { component: "氵", meaning_bn: "পানি, রস", role_bn: "বামের অংশ — নরম" },
      { component: "貴", meaning_bn: "ভারী চাপ", role_bn: "ডানপাশের অংশ — চেপে ভাঙা" },
    ],
    story_bn: "রসালো (氵) ফলের ওপর ভারী চাপ (貴) দিলে সেটা চিপে ভেঙে যায় — সেই চেপে ভাঙাই 'ভাঙা'।",
  },
  {
    id: "k_n2_0393", char: "箋",
    components: [
      { component: "竹", meaning_bn: "বাঁশের পাতলা পাতা", role_bn: "উপরের অংশ — কাগজ" },
      { component: "前", meaning_bn: "সামনে লেখা", role_bn: "নিচের অংশ — নাম" },
    ],
    story_bn: "বাঁশের পাতলা পাতায় (竹) সামনের দিকে (前) নাম বা বার্তা লিখে দেওয়া — সেই ছোট্ট লেখা কাগজই 'পাতা, চিঠি'।",
  },
  {
    id: "k_n2_0394", char: "羨",
    components: [
      { component: "羊", meaning_bn: "ভেড়া", role_bn: "উপরের অংশ — অন্যের সম্পদ" },
      { component: "次", meaning_bn: "পাশে দাঁড়ানো", role_bn: "নিচের অংশ — মনের টান" },
    ],
    story_bn: "অন্যের ভেড়ার (羊) পাল পাশে (次) দাঁড়িয়ে দেখে নিজেরও তাই চাইতে মন টানে — সেই মনোভাবই 'ঈর্ষা'।",
  },
  {
    id: "k_n2_0395", char: "肘",
    components: [
      { component: "月", meaning_bn: "মাংস, বাহু", role_bn: "বামের অংশ — হাত" },
      { component: "寸", meaning_bn: "বাঁকানো মাপ", role_bn: "ডানপাশের অংশ — কোণ" },
    ],
    story_bn: "বাহুর (月) মাঝখানে হাত বাঁকানোর (寸) একটা কোণ তৈরি হয় — সেই বাঁকা জোড়াই 'কনুই'।",
  },
  {
    id: "k_n2_0396", char: "遜",
    components: [
      { component: "辶", meaning_bn: "হাঁটা", role_bn: "বাইরের অংশ — পেছনে সরে" },
      { component: "孫", meaning_bn: "নাতি, ছোট", role_bn: "ভেতরের অংশ — নম্রতা" },
    ],
    story_bn: "ছোট্ট নাতির (孫) মতো পেছনে সরে (辶) পথ দিয়ে দেওয়া — সেই নিজেকে ছোট মনে করা ভাবই 'নম্র'।",
  },
  {
    id: "k_n2_0397", char: "遡",
    components: [
      { component: "辶", meaning_bn: "হাঁটা", role_bn: "বাইরের অংশ — উল্টো পথ" },
      { component: "朔", meaning_bn: "আদি, শুরু", role_bn: "ভেতরের অংশ — উৎস" },
    ],
    story_bn: "নদীর স্রোতের উল্টো দিকে (辶) হেঁটে আদি উৎসের (朔) দিকে ফিরে যাওয়া — সেই উল্টো চলাই 'উপরিমুখে, অতীতে ফেরা'।",
  },
  {
    id: "k_n2_0398", char: "隙",
    components: [
      { component: "阝", meaning_bn: "পাহাড়ি দেওয়াল", role_bn: "বামের অংশ — দুই ভাগ" },
      { component: "小", meaning_bn: "সরু ফাঁক", role_bn: "নিচের অংশ — ছিদ্র" },
    ],
    story_bn: "দুটো দেওয়ালের (阝) মাঝে সরু ছিদ্র (小) পড়ে আছে, আলো সেখান দিয়ে আসে — সেই সরু ফাঁকই 'ফাঁক'।",
  },
];

const dataPath = path.join(ROOT, "data", "kanji_n2.json");
const original = fs.readFileSync(dataPath, "utf8");
const data = JSON.parse(original);
const trailingNewline = original.endsWith("\n") ? "\n" : "";
if (original !== JSON.stringify(data, null, 2) + trailingNewline) throw new Error("মূল JSON-এর indent অপ্রত্যাশিত");
if (MAP.length !== 98 || new Set(MAP.map((m) => m.id)).size !== 98) throw new Error("৯৮টা ইউনিক এন্ট্রি নেই");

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


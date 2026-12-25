/* N2 গল্প পুনর্লিখন — ব্যাচ ৩ (k_n2_0201 … k_n2_0300, ১০০ কাঞ্জি)
   এক কমান্ডে apply: node scripts/rewrite-n2-stories-b3.js
   শুধু story_bn ও components বদলে; বাকি সব ফিল্ড ও JSON ফরম্যাট অক্ষত।
   ধ্বনি-হিন্ট বাংলা উচ্চারণে, ল্যাটিন নয়।
   ১০টা অনুমোদিত নমুনা (皮 柔 濃 液 凍 紅 快 塩 毛 甘) অক্ষুণ্ণভাবে ব্যবহার করা হয়েছে। */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const MAP = [
  {
    id: "k_n2_0201", char: "骨",
    components: [
      { component: "冎", meaning_bn: "কঙ্কালের খাঁচা", role_bn: "উপরের অংশ — পাঁজর" },
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "নিচের অংশ — হাড়ের গঠন" },
    ],
    story_bn: "পাঁজরের (冎) খাঁচার ভেতরে দেহের (月) শক্ত কাঠামো টিকে আছে — মাংস খসে গেলেও যা বাকি থাকে সেই 'হাড়'।",
  },
  {
    id: "k_n2_0202", char: "傾",
    components: [
      { component: "亻", meaning_bn: "মানুষ", role_bn: "বামের অংশ — দাঁড়ানো" },
      { component: "頁", meaning_bn: "মাথা", role_bn: "ডানপাশের অংশ — নুইয়ে পড়া" },
    ],
    story_bn: "মানুষের (亻) মাথা (頁) এক পাশে নুইয়ে ভারের দিকে ঝুঁকে পড়ে — সেই একদিকে ঝোঁকাই 'হেলানো, ঢলে পড়া'।",
  },
  {
    id: "k_n2_0203", char: "届",
    components: [
      { component: "尸", meaning_bn: "শোওয়া, ছায়া", role_bn: "বাইরের অংশ — ঘর" },
      { component: "由", meaning_bn: "উৎস", role_bn: "ভেতরের অংশ — পাঠানোর জায়গা" },
    ],
    story_bn: "এক জায়গা থেকে (由) বান্ডিল নিয়ে ঘরের (尸) ভেতরে পৌঁছে দেওয়া — গন্তব্যে এসে পড়াই 'পৌঁছান'।",
  },
  {
    id: "k_n2_0204", char: "巻",
    components: [
      { component: "龹", meaning_bn: "দুই ভাগ", role_bn: "উপরের অংশ — খোলা কাগজ" },
      { component: "己", meaning_bn: "নিজের চিহ্ন", role_bn: "নিচের অংশ — পাক দেওয়া" },
    ],
    story_bn: "দুই পাশের কাগজ (龹) নিচের দিক থেকে পাক (己) দিয়ে গোল করে বাঁধা — সেই পাকানো কাগজের ভাগই 'মোটা, খণ্ড'।",
  },
  {
    id: "k_n2_0205", char: "燃",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "বামের অংশ — জ্বালা" },
      { component: "然", meaning_bn: "এমনিই", role_bn: "ডানপাশের অংশ — কাঠ" },
    ],
    story_bn: "আগুন (火) কাঠে (然) লেগে সুন্দরভাবে জ্বলে ওঠে, ধোঁয়া ওঠে — সেই জ্বলেই 'জ্বলন'।",
  },
  {
    id: "k_n2_0206", char: "跡",
    components: [
      { component: "辶", meaning_bn: "হাঁটা", role_bn: "বাইরের অংশ — পদচারণা" },
      { component: "亦", meaning_bn: "পড়ে থাকা ছাপ", role_bn: "ভেতরের অংশ — ধ্বনি" },
    ],
    story_bn: "পায়ে (辶) হেঁটে যাওয়ার পর মাটিতে পড়ে থাকা ছাপ (亦) দেখে পথ চেনা — সেই পড়ে থাকা ছাপই 'চিহ্ন'।",
  },
  {
    id: "k_n2_0207", char: "包",
    components: [
      { component: "勹", meaning_bn: "চারপাশে বাঁকা আবরণ", role_bn: "বাইরের অংশ — মুড়ি" },
      { component: "巳", meaning_bn: "ভেতরের বস্তু", role_bn: "ভেতরের অংশ — আটকে থাকা" },
    ],
    story_bn: "কাপড়ের আবরণ (勹) দিয়ে ভেতরের জিনিস (巳) চারপাশ থেকে মুড়ে বেঁধে রাখা — সেই মুড়ে বাঁধা বান্ডিলই 'ব্যাগ'।",
  },
  {
    id: "k_n2_0208", char: "駐",
    components: [
      { component: "馬", meaning_bn: "ঘোড়া", role_bn: "বামের অংশ — বাহন" },
      { component: "主", meaning_bn: "মালিক", role_bn: "ডানপাশের অংশ — নির্দিষ্ট জায়গা" },
    ],
    story_bn: "মালিকের (主) নির্দিষ্ট জায়গায় ঘোড়া (馬) বেঁধে রাখা হয় — সেই এক জায়গায় থাকা বা মালিকের অধীনে রাখাই 'নিয়োগ'।",
  },
  {
    id: "k_n2_0209", char: "弱",
    components: [
      { component: "弓", meaning_bn: "ধনুক", role_bn: "দুই পাশে — দুই নমনীয় ধনুক" },
      { component: "冫", meaning_bn: "বরফের ঠান্ডা", role_bn: "ভেতরের দাগ — বল কমে যাওয়া" },
    ],
    story_bn: "দুটো ধনুক (弓+弓) শক্তির বদলে নরম হয়ে নুইয়ে পড়েছে, ভেতরে ঠান্ডার (冫) দাগ — সেই বল কমে যাওয়াই 'দুর্বল'।",
  },
  {
    id: "k_n2_0210", char: "紹",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — বাঁধন" },
      { component: "召", meaning_bn: "ডাকা", role_bn: "ডানপাশের অংশ — পরিচয়" },
    ],
    story_bn: "সুতোর (糸) মতো বাঁধন দিয়ে একজনকে (召) অন্যের সামনে হাত ধরিয়ে ডেকে নিয়ে যাওয়া — সেই পরিচয় করিয়ে দেওয়াই 'উপস্থাপন'।",
  },
  {
    id: "k_n2_0211", char: "雇",
    components: [
      { component: "戶", meaning_bn: "দরজা", role_bn: "উপরের অংশ — ঘর" },
      { component: "隹", meaning_bn: "পাখি", role_bn: "নিচের অংশ — কাজের লোক" },
    ],
    story_bn: "ঘরের (戶) দরজায় এসে পাখির (隹) মতো একটা ছোট্ট প্রাণী আশ্রয় নিয়েছে — তাকে ঘরের কাজে রেখে দেওয়াই 'নিয়োগ'।",
  },
  {
    id: "k_n2_0212", char: "替",
    components: [
      { component: "夫", meaning_bn: "ফসল, মানুষ", role_bn: "উপরের অংশ — আগের কাজ" },
      { component: "日", meaning_bn: "দিন", role_bn: "মাঝের অংশ — পরের দিন" },
      { component: "皿", meaning_bn: "ভাঁড়", role_bn: "নিচের অংশ — নতুন ভার" },
    ],
    story_bn: "আগের দিনের (日) কাজ শেষ করে পরের দিন নতুন ভাঁড় (皿) তুলে নেওয়া — একজনের বদলে আরেকজন বা একটার বদলে একটা দেওয়াই 'প্রতিস্থাপন'।",
  },
  {
    id: "k_n2_0213", char: "預",
    components: [
      { component: "予", meaning_bn: "আগে দেওয়া", role_bn: "বামের অংশ — আগাম" },
      { component: "頁", meaning_bn: "মাথা, দায়িত্ব", role_bn: "ডানপাশের অংশ — গ্রহণ" },
    ],
    story_bn: "কাজ শুরুর আগেই (予) টাকা বা জিনিস কারো হাতে (頁) তুলে দেওয়া — আগে থেকে রেখে দেওয়াই 'অগ্রিম'।",
  },
  {
    id: "k_n2_0214", char: "焼",
    components: [
      { component: "火", meaning_bn: "আগুন", role_bn: "বামের অংশ — তাপ" },
      { component: "堯", meaning_bn: "উঁচু চূড়া", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "আগুনের (火) তাপে কাঠ বা খাবার শক্ত হয়ে রঙ বদলায় — সেই আগুনে পাক করাই 'পোড়া'। ডানপাশের অংশ 'শোউ' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0215", char: "簡",
    components: [
      { component: "竹", meaning_bn: "বাঁশের ফলক", role_bn: "উপরের অংশ — লেখার পাতা" },
      { component: "間", meaning_bn: "মাঝের ফাঁক", role_bn: "ভেতরের অংশ — ঝটপট" },
    ],
    story_bn: "বাঁশের পাতায় (竹) মাঝের ফাঁক (間) রেখে শুধু দরকারি কথাটাই লেখা — বাড়তি বাদ দেওয়াই 'সরল, সংক্ষিপ্ত'।",
  },
  {
    id: "k_n2_0216", char: "章",
    components: [
      { component: "立", meaning_bn: "দাঁড়ানো", role_bn: "উপরের অংশ — শীর্ষভাগ" },
      { component: "早", meaning_bn: "সকাল", role_bn: "নিচের অংশ — সময়" },
    ],
    story_bn: "সকালে (早) দাঁড়িয়ে (立) ছোট ছোট ভাগে লেখা কবিতা বা অধ্যায় সাজানো — সেই সাজানো লেখার ভাগই 'অধ্যায়'।",
  },
  {
    id: "k_n2_0217", char: "臓",
    components: [
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "বামের অংশ — শরীর" },
      { component: "蔵", meaning_bn: "ভাণ্ডার", role_bn: "ডানপাশের অংশ — ভেতরের অংশ" },
    ],
    story_bn: "শরীরের (月) ভেতরে ভাণ্ডারের (蔵) মতো এক একটা থলি বা ভাগ যত্নে কাজ করছে — সেই ভেতরের অংশই 'অঙ্গ'।",
  },
  {
    id: "k_n2_0218", char: "律",
    components: [
      { component: "彳", meaning_bn: "হাঁটা", role_bn: "বামের অংশ — আচরণ" },
      { component: "聿", meaning_bn: "কলম", role_bn: "ডানপাশের অংশ — লিখিত নিয়ম" },
    ],
    story_bn: "কলমে (聿) লিখিত নিয়ম মেনে পায়ে (彳) সমান ছন্দে চলা — সেই একই ছন্দ আর লিখিত বিধানই 'নিয়ম'।",
  },
  {
    id: "k_n2_0219", char: "贈",
    components: [
      { component: "貝", meaning_bn: "মুদ্রা, উপহার", role_bn: "বামের অংশ — দান" },
      { component: "曽", meaning_bn: "পরপর", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "পরপর (曽) যত্ন সহকারে মুদ্রা বা জিনিস (貝) অন্যের হাতে তুলে দেওয়া — সেই দানই 'উপহার'।",
  },
  {
    id: "k_n2_0220", char: "照",
    components: [
      { component: "昭", meaning_bn: "উজ্জ্বল", role_bn: "উপরের অংশ — আলো" },
      { component: "灬", meaning_bn: "আগুন", role_bn: "নিচের অংশ — জ্যোতি" },
    ],
    story_bn: "নিচে আগুনের (灬) মতো উজ্জ্বল (昭) আলো পড়ে চারপাশ উঠে যায় — সেই আলো ছড়ানোই 'আলো'।",
  },
  {
    id: "k_n2_0221", char: "薄",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — পাতলা" },
      { component: "溥", meaning_bn: "পাতলা প্রসার", role_bn: "নিচের অংশ — ধ্বনি" },
    ],
    story_bn: "ঘাসের (艹) পাতার মতো পাতলা করে চা বা কাগজ ছড়িয়ে দেওয়া — সেই পাতলা ভাবই 'পাতলা, কম ঘন'।",
  },
  {
    id: "k_n2_0222", char: "群",
    components: [
      { component: "君", meaning_bn: "প্রভু", role_bn: "বামের অংশ — নেতা" },
      { component: "羊", meaning_bn: "ভেড়া", role_bn: "ডানপাশের অংশ — পাল" },
    ],
    story_bn: "প্রভুর (君) পেছনে ভেড়ার (羊) পাল একসাথে দাঁড়িয়ে আছে — সেই একসাথে থাকা প্রাণীদেরই 'দল'।",
  },
  {
    id: "k_n2_0223", char: "秒",
    components: [
      { component: "禾", meaning_bn: "ধানগাছ", role_bn: "বামের অংশ — সরু দাগ" },
      { component: "少", meaning_bn: "কম", role_bn: "ডানপাশের অংশ — অতি ক্ষুদ্র" },
    ],
    story_bn: "ধানের (禾) খুব ছোট (少) একটা দানা সময়ের মাপে ছোট্ট ভাগ — সেই ক্ষুদ্রতম সময়ই 'সেকেন্ড'।",
  },
  {
    id: "k_n2_0224", char: "奥",
    components: [
      { component: "冫", meaning_bn: "উপরের দিক", role_bn: "উপরের অংশ — ভেতরের কোণ" },
      { component: "米", meaning_bn: "চাল", role_bn: "মাঝের অংশ — ভাণ্ডার" },
      { component: "大", meaning_bn: "বড়", role_bn: "নিচের অংশ — বড় ঘর" },
    ],
    story_bn: "বড় (大) ঘরের ভেতরে ভাণ্ডার (米) আরও ভেতরের কোণে (冫) সাজানো — সামনে থেকে না দেখা সেই ভেতরের গভীরতাই 'গভীর'।",
  },
  {
    id: "k_n2_0225", char: "詰",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — প্রশ্ন" },
      { component: "吉", meaning_bn: "জবাব", role_bn: "ডানপাশের অংশ — চাপ" },
    ],
    story_bn: "একের পর এক কথা (言) দিয়ে জবাব (吉) আটকে দেওয়া, আর জিনিসও ভরে ভরে বন্ধ করা — সেই ভরে চাপা অবস্থাই 'চাপ'।",
  },
  {
    id: "k_n2_0226", char: "双",
    components: [
      { component: "又", meaning_bn: "হাত", role_bn: "বামের অংশ — প্রথম হাত" },
      { component: "又", meaning_bn: "হাত", role_bn: "ডানপাশের অংশ — দ্বিতীয় হাত" },
    ],
    story_bn: "দুই হাত (又+又) একসাথে জোড়া লাগিয়ে একটা জিনিস ধরে রাখা — দুটো মিলে এক জোড়া, সেটাই 'জোড়া'।",
  },
  {
    id: "k_n2_0227", char: "孝",
    components: [
      { component: "耂", meaning_bn: "বৃদ্ধ", role_bn: "উপরের অংশ — বাবা-মা" },
      { component: "子", meaning_bn: "শিশু", role_bn: "নিচের অংশ — সন্তান" },
    ],
    story_bn: "বৃদ্ধ বাবা-মাকে (耂) কাঁধে বা কোলে (子) নিয়ে যত্নে বহন করা সন্তান — সেই যত্ন ও শ্রদ্ধাই 'শ্রদ্ধা'।",
  },
  {
    id: "k_n2_0228", char: "刺",
    components: [
      { component: "朿", meaning_bn: "কাঁটা", role_bn: "বামের অংশ — ফুটো করা" },
      { component: "刂", meaning_bn: "ছুরি", role_bn: "ডানপাশের অংশ — ধার" },
    ],
    story_bn: "ছুরির (刂) ধারের মতো কাঁটা (朿) গায়ে ফুঁড়ে ঢুকে যায় — সেই ফুঁড়ে আঘাত দেওয়াই 'ছুরি, কাঁটা'।",
  },
  {
    id: "k_n2_0229", char: "純",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — একটানা" },
      { component: "屯", meaning_bn: "আদি, মিশ্রণহীন", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "সুতো (糸) থেকে অন্য কোনো রঙ বা তন্তু না মেশিয়ে একটানা রাখা — সেই মিশ্রণহীনতাই 'খাঁটি'।",
  },
  {
    id: "k_n2_0230", char: "翌",
    components: [
      { component: "羽", meaning_bn: "পালক", role_bn: "উপরের অংশ — পরের উড়ান" },
      { component: "立", meaning_bn: "দাঁড়ানো", role_bn: "নিচের অংশ — পরের দিন" },
    ],
    story_bn: "আজকের পালক (羽) ঝরে পড়ে, কালকে আবার নতুন করে (立) উড়ার দিন আসে — সেই আগামী দিনই 'পরের'।",
  },
  {
    id: "k_n2_0231", char: "快",
    components: [
      { component: "忄", meaning_bn: "মন", role_bn: "বামের অংশ — হালকা" },
      { component: "夬", meaning_bn: "খোলা", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "মনের (忄) বাঁধন খুলে (夬) গেলে মন হালকা হয়, কাজও তাড়াতাড়ি এগিয়ে যায় — 'দ্রুত, মনপ্রফুল্ল'। ডানপাশের অংশ 'কাই' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0232", char: "片",
    components: [
      { component: "片", meaning_bn: "ভাঙা পাতলা টুকরো", role_bn: "পুরো ছবি — কাঠের এক পাশ" },
    ],
    story_bn: "গোটা কাঠ ভেঙে এক পাশের পাতলা চিরকোণা টুকরো আলাদা হয়ে গেছে — একটাই ছবি: 'খণ্ড, পাতা'।",
  },
  {
    id: "k_n2_0233", char: "敬",
    components: [
      { component: "苟", meaning_bn: "যত্ন", role_bn: "বামের অংশ — নম্রতা" },
      { component: "攵", meaning_bn: "হাতের আদেশ", role_bn: "ডানপাশের অংশ — সেবা" },
    ],
    story_bn: "যত্নে (苟) মাথা নুইয়ে হাত (攵) জোড়া করে সেবা করা — সেই নম্র আচরণই 'সম্মান'।",
  },
  {
    id: "k_n2_0234", char: "悩",
    components: [
      { component: "忄", meaning_bn: "মন", role_bn: "বামের অংশ — চিন্তা" },
      { component: "脳", meaning_bn: "মস্তিষ্ক", role_bn: "ডানপাশের অংশ — ঘুরপাক" },
    ],
    story_bn: "মস্তিষ্কে (脳) একই ভাবনা বারবার ঘুরে মনে (忄) আঘাত দেয় — সেই মথা-মথানি আর চিন্তাই 'দুশ্চিন্তা'।",
  },
  {
    id: "k_n2_0235", char: "泉",
    components: [
      { component: "白", meaning_bn: "সাদা ফেনা", role_bn: "উপরের অংশ — স্বচ্ছ জল" },
      { component: "水", meaning_bn: "পানি", role_bn: "নিচের অংশ — উৎস" },
    ],
    story_bn: "মাটির নিচ থেকে সাদা ফেনা (白) তুলে স্বচ্ছ পানি (水) বেরিয়ে আসছে — সেই উৎসই 'পানিস্রোত'।",
  },
  {
    id: "k_n2_0236", char: "皮",
    components: [
      { component: "皮", meaning_bn: "চামড়া", role_bn: "পুরো ছবি — টেনে শুকানো পশুর চামড়া" },
    ],
    story_bn: "হাত দিয়ে পশুর গায় থেকে চামড়া টেনে খোসা ছাড়িয়ে সমতল করে শুকানো — সেই খোসাই 'চামড়া, ত্বক'। এটি একটাই ছবি, আলাদা ধ্বনি-অংশ নেই।",
  },
  {
    id: "k_n2_0237", char: "漁",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — সমুদ্র" },
      { component: "魚", meaning_bn: "মাছ", role_bn: "ডানপাশের অংশ — শিকার" },
    ],
    story_bn: "পানিতে (氵) জাল নামিয়ে মাছ (魚) ধরা — সেই মাছ ধরার কাজই 'মাছ ধরা'।",
  },
  {
    id: "k_n2_0238", char: "荒",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — জন্মানো" },
      { component: "巟", meaning_bn: "খালি নিচু জমি", role_bn: "নিচের অংশ — জনশূন্য" },
    ],
    story_bn: "জমিতে কোনো চাষ না হওয়ায় ঘাস-পাতা (艹) যতমতো বেড়ে খালি (巟) জমি ঢেকেছে — সেই রুক্ষ, কেউ না থাকা ভাবই 'রুক্ষ, জনশূন্য'।",

  },
  {
    id: "k_n2_0239", char: "貯",
    components: [
      { component: "貝", meaning_bn: "মুদ্রা", role_bn: "বামের অংশ — সঞ্চয়" },
      { component: "宁", meaning_bn: "নিরাপদ ঘর", role_bn: "ডানপাশের অংশ — রেখে দেওয়া" },
    ],
    story_bn: "মুদ্রা (貝) নিরাপদ ঘরে (宁) গুছিয়ে রেখে দেওয়া — ভবিষ্যতের জন্য রাখাই 'জমা'।",
  },
  {
    id: "k_n2_0240", char: "硬",
    components: [
      { component: "石", meaning_bn: "পাথর", role_bn: "বামের অংশ — শক্তি" },
      { component: "更", meaning_bn: "আরও", role_bn: "ডানপাশের অংশ — আরও শক্ত" },
    ],
    story_bn: "পাথরের (石) ওপর আরও (更) চাপ দিয়ে শক্ত করে বানানো — সেই নমানো কঠিন ভাবই 'কঠিন'।",
  },
  {
    id: "k_n2_0241", char: "埋",
    components: [
      { component: "土", meaning_bn: "মাটি", role_bn: "বামের অংশ — ঢেকা" },
      { component: "里", meaning_bn: "ভেতরের জায়গা", role_bn: "ডানপাশের অংশ — গভীরে" },
    ],
    story_bn: "জিনিসটাকে মাটির (土) ভেতরের (里) গভীরে রেখে ওপর ঢেলে দেওয়া — সেই ঢেকে রাখাই 'পুঁত'।",
  },
  {
    id: "k_n2_0242", char: "柱",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — দণ্ড" },
      { component: "主", meaning_bn: "প্রধান", role_bn: "ডানপাশের অংশ — ভার ধরা" },
    ],
    story_bn: "বড় কাঠের (木) সোজা দণ্ড মাটিতে পুঁতে ছাদের প্রধান (主) ভার ধরে রাখে — সেই ভার-ধারী দণ্ডই 'স্তম্ভ'।",
  },
  {
    id: "k_n2_0243", char: "祭",
    components: [
      { component: "月", meaning_bn: "মাংস, উপহার", role_bn: "উপরের অংশ — নৈবেদ্য" },
      { component: "又", meaning_bn: "হাত", role_bn: "মাঝের অংশ — তুলে দেওয়া" },
      { component: "示", meaning_bn: "দেবতা", role_bn: "নিচের অংশ — পূজা" },
    ],
    story_bn: "দেবতার (示) সামনে হাতে (又) উপহার (月) তুলে নিবেদন করা — সেই পূজা ও আনন্দের দিনই 'উৎসব'।",
  },
  {
    id: "k_n2_0244", char: "袋",
    components: [
      { component: "代", meaning_bn: "বদলে রাখা", role_bn: "উপরের অংশ — ধ্বনি" },
      { component: "衣", meaning_bn: "পোশাক", role_bn: "নিচের অংশ — কাপড়ের থলি" },
    ],
    story_bn: "কাপড়ের (衣) থলি বানিয়ে জিনিস বদলে (代) ভেতরে তুলে রাখা — সেই বাঁধা কাপড়ের থলিই 'ব্যাগ'।",
  },
  {
    id: "k_n2_0245", char: "筆",
    components: [
      { component: "竹", meaning_bn: "বাঁশের দণ্ড", role_bn: "উপরের অংশ — কলমের গা" },
      { component: "聿", meaning_bn: "লেখার হাত", role_bn: "নিচের অংশ — কালি লাগানো" },
    ],
    story_bn: "বাঁশের (竹) দণ্ডের আগায় কালি লাগিয়ে হাতে (聿) ধরে লেখা — সেই লেখার হাতিয়ারই 'কলম'।",
  },
  {
    id: "k_n2_0246", char: "訓",
    components: [
      { component: "言", meaning_bn: "কথা", role_bn: "বামের অংশ — ব্যাখ্যা" },
      { component: "川", meaning_bn: "নদী", role_bn: "ডানপাশের অংশ — ধারাবাহিক" },
    ],
    story_bn: "নদীর (川) প্রবাহের মতো একের পর এক কথা (言) দিয়ে অর্থ বুঝিয়ে দেওয়া — সেই ব্যাখ্যাই 'পাঠ'।",
  },
  {
    id: "k_n2_0247", char: "浴",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — স্নান" },
      { component: "谷", meaning_bn: "উপত্যকা", role_bn: "ডানপাশের অংশ — ঢালা" },
    ],
    story_bn: "পাহাড়ি ঝর্ণার মতো পানি (氵) উপত্যকায় (谷) ঢেলে দেহ ধোয়া — সেই ধোয়াই 'স্নান'।",
  },
  {
    id: "k_n2_0248", char: "童",
    components: [
      { component: "立", meaning_bn: "দাঁড়ানো", role_bn: "উপরের অংশ — ছোট দেহ" },
      { component: "里", meaning_bn: "গ্রাম, ভেতর", role_bn: "নিচের অংশ — অল্প বয়স" },
    ],
    story_bn: "গ্রামের (里) মাঝে ছোট্ট দেহ নিয়ে দাঁড়িয়ে (立) আছে এক শিশু — সেই ছোট্ট মানুষই 'শিশু'।",
  },
  {
    id: "k_n2_0249", char: "宝",
    components: [
      { component: "宀", meaning_bn: "ছাদ", role_bn: "উপরের অংশ — তোশাখানা" },
      { component: "玉", meaning_bn: "রত্ন", role_bn: "নিচের অংশ — মূল্যবান" },
    ],
    story_bn: "ছাদের (宀) নিচে সুন্দর রত্ন (玉) যত্নে তালাবদ্ধ করে রাখা — সেই মূল্যবান জিনিসই 'সম্পদ'।",
  },
  {
    id: "k_n2_0250", char: "封",
    components: [
      { component: "圭", meaning_bn: "দুই রত্ন", role_bn: "বামের অংশ — ভেতরের মাল" },
      { component: "寸", meaning_bn: "হাতের মাপ", role_bn: "ডানপাশের অংশ — চাপ দেওয়া" },
    ],
    story_bn: "দুই রত্নের (圭) বান্ডিলে হাত (寸) দিয়ে মোহর চেপে বন্ধ করা — সেই বন্ধ করার চিহ্নই 'সিল'।",
  },
  {
    id: "k_n2_0251", char: "胸",
    components: [
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "বামের অংশ — বুক" },
      { component: "匃", meaning_bn: "ভেতরের আবরণ", role_bn: "ডানপাশের অংশ — মন" },
    ],
    story_bn: "দেহের (月) সামনের ভেতরে অনুভূতি আর ভাবনা (匃) লুকিয়ে থাকে — সেই বুকের ভেতরই 'বক্ষ'।",
  },
  {
    id: "k_n2_0252", char: "砂",
    components: [
      { component: "石", meaning_bn: "পাথর", role_bn: "বামের অংশ — কণা" },
      { component: "少", meaning_bn: "ছোট, অল্প", role_bn: "ডানপাশের অংশ — ছোট ভাগ" },
    ],
    story_bn: "পাথর (石) ভেঙে ছোট ছোট (少) অসংখ্য কণায় পরিণত হয়েছে — সেই ছোট্ট কণাই 'বালি'।",
  },
  {
    id: "k_n2_0253", char: "塩",
    components: [
      { component: "土", meaning_bn: "মাটি", role_bn: "বামের অংশ — সাদা দানা" },
      { component: "卜", meaning_bn: "চিহ্ন", role_bn: "মাঝের অংশ — আলাদা দাগ" },
      { component: "皿", meaning_bn: "থালা", role_bn: "নিচের অংশ — রাখার পাত্র" },
    ],
    story_bn: "মাটির (土) সাদা দানা থালায় (皿) তুলে রেখে খাবারে ছিটিয়ে দেওয়া — সেই দানাই 'লবণ'।",
  },
  {
    id: "k_n2_0254", char: "賢",
    components: [
      { component: "臣", meaning_bn: "মন্ত্রী", role_bn: "উপরের বামে — বিচক্ষণতা" },
      { component: "又", meaning_bn: "হাত", role_bn: "উপরের ডানে — কাজ" },
      { component: "貝", meaning_bn: "মুদ্রা", role_bn: "নিচের অংশ — মূল্য" },
    ],
    story_bn: "মন্ত্রীর (臣) মতো বিচক্ষণ হাতে (又) মুদ্রার (貝) চেয়ে মূল্যবান জ্ঞান সাজিয়ে রাখা — সেই জ্ঞানী মানুষই 'জ্ঞানী'।",
  },
  {
    id: "k_n2_0255", char: "腕",
    components: [
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "বামের অংশ — হাত" },
      { component: "宛", meaning_bn: "নমনীয়", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "দেহের (月) নমনীয় (宛) অংশ কাঁধ থেকে কোণি পর্যন্ত নামে, হাতে কাজ করার শক্তি আছে — সেই অংশই 'বাহু'।",
  },
  {
    id: "k_n2_0256", char: "兆",
    components: [
      { component: "兆", meaning_bn: "ফাটা দাগ", role_bn: "পুরো ছবি — কবচে ফাটল" },
    ],
    story_bn: "কবচের ওপর আগে থেকেই ফাটার দাগ পড়ে আছে, যা ভবিষ্যতের ইশারা দেয় — একটাই ছবি: 'লক্ষণ'।",
  },
  {
    id: "k_n2_0257", char: "床",
    components: [
      { component: "广", meaning_bn: "ছাউনি", role_bn: "বাইরের অংশ — ঘর" },
      { component: "木", meaning_bn: "কাঠ", role_bn: "ভেতরের অংশ — বিছানার চৌকাঠ" },
    ],
    story_bn: "ঘরের (广) ভেতরে কাঠের (木) চৌকাঠ পেতে সেখানে শুয়ে ঘুমানো — সেই কাঠের শয্যাই 'বিছানা'।",
  },
  {
    id: "k_n2_0258", char: "毛",
    components: [
      { component: "毛", meaning_bn: "চুল, লোম", role_bn: "পুরো ছবি — চামড়া থেকে উঠা লোম" },
    ],
    story_bn: "চামড়ার ওপর থেকে সোজা সোজা সরু লোম বেরিয়ে আছে — একটাই ছবি: 'চুল, লোম, পালক'। আলাদা ধ্বনি-অংশ নেই।",
  },
  {
    id: "k_n2_0259", char: "緑",
    components: [
      { component: "糸", meaning_bn: "সুতো", role_bn: "বামের অংশ — বোনা কাপড়" },
      { component: "彔", meaning_bn: "গাছের রঙ", role_bn: "ডানপাশের অংশ — সবুজ" },
    ],
    story_bn: "গাছের পাতার রঙে (彔) সুতো (糸) রঞ্জিত করে কাপড় বোনা — সেই সবুজ রঙই 'সবুজ'।",
  },
  {
    id: "k_n2_0260", char: "尊",
    components: [
      { component: "酋", meaning_bn: "উঁচু পাত্র", role_bn: "উপরের অংশ — সুন্দর ভাণ্ডার" },
      { component: "寸", meaning_bn: "হাত", role_bn: "নিচের অংশ — দুই হাতে তোলা" },
    ],
    story_bn: "দুই হাতে (寸) উঁচু সুন্দর পাত্র (酋) যত্নে তুলে সামনে রাখা — সেই সম্মানে তোলা জিনিসই 'মূল্যবান'।",
  },
  {
    id: "k_n2_0261", char: "祝",
    components: [
      { component: "礻", meaning_bn: "বেদি", role_bn: "বামের অংশ — পূজা" },
      { component: "兄", meaning_bn: "ভাই", role_bn: "ডানপাশের অংশ — শুভেচ্ছা" },
    ],
    story_bn: "বেদির (礻) সামনে ভাইয়ের (兄) মঙ্গল কামনা করে শুভেচ্ছা জানানো — সেই মঙ্গল-কামনাই 'অভিনন্দন'।",
  },
  {
    id: "k_n2_0262", char: "柔",
    components: [
      { component: "矛", meaning_bn: "বর্শা", role_bn: "উপরের অংশ — দণ্ড" },
      { component: "木", meaning_bn: "কাঠ", role_bn: "নিচের অংশ — নমনীয়" },
    ],
    story_bn: "বর্শার (矛) দণ্ডে বাঁধা কাঠ (木) হাতে চাপ দিলেই বাঁকে — সেই নমনীয়তাই 'নরম, কোমল'।",
  },
  {
    id: "k_n2_0263", char: "殿",
    components: [
      { component: "展", meaning_bn: "প্রসারিত", role_bn: "বামের অংশ — বড় হল" },
      { component: "殳", meaning_bn: "হাতে দণ্ড", role_bn: "ডানপাশের অংশ — পাহারা" },
    ],
    story_bn: "প্রসারিত (展) বড় হলের সামনে হাতে দণ্ড (殳) নিয়ে পাহারা দেওয়া — সেই বড় প্রাসাদ ও তার অধিপতিই 'মহাশয়, মহল'।",
  },
  {
    id: "k_n2_0264", char: "濃",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — তরল" },
      { component: "農", meaning_bn: "কৃষি", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "কৃষির (農) জমিতে পানি (氵) যত বেশি ঢেলে দেওয়া হয়, কাদা ও রস তত গাঢ় হয় — 'ঘন, গাঢ়'। ডানপাশের অংশ 'নোউ' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0265", char: "液",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — তরল" },
      { component: "夜", meaning_bn: "রাত", role_bn: "ডানপাশের অংশ — সময়" },
    ],
    story_bn: "রাতে (夜) পাত্রে পানি (氵) ঢেলে দিলে তা ধরে না, বয়ে যায় — সেই বয়ে যাওয়া রসই 'তরল, পানীয় রস'।",
  },
  {
    id: "k_n2_0266", char: "衣",
    components: [
      { component: "衣", meaning_bn: "পোশাক", role_bn: "পুরো ছবি — কলার, হাতা আর লম্বা আঁচল" },
    ],
    story_bn: "ওপরে কলার, দুই পাশে হাতা, নিচে লম্বা আঁচল ছড়িয়ে আছে — একটাই ছবি: 'পোশাক'।",
  },
  {
    id: "k_n2_0267", char: "肩",
    components: [
      { component: "戶", meaning_bn: "দরজার কপাট", role_bn: "উপরের অংশ — কাঁধের গঠন" },
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "নিচের অংশ — বাহুর জোড়া" },
    ],
    story_bn: "দেহের (月) ওপর দরজার কপাটের (戶) মতো চওড়া ভারী অংশ বসে বাহুর ভার ধরে — সেই জায়গাই 'কাঁধ'।",
  },
  {
    id: "k_n2_0268", char: "零",
    components: [
      { component: "雨", meaning_bn: "বৃষ্টি", role_bn: "উপরের অংশ — ছোট ফোঁটা" },
      { component: "令", meaning_bn: "আদেশ, সংখ্যা", role_bn: "নিচের অংশ — ধ্বনি" },
    ],
    story_bn: "বৃষ্টির (雨) ফোঁটা ঝরে শেষে আকাশে কিছুই বাকি থাকে না — সেই 'কিছু না'র সংখ্যাই 'শূন্য'। ডানপাশের অংশ 'রেই' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0269", char: "幼",
    components: [
      { component: "幺", meaning_bn: "ছোট সূতা", role_bn: "বামের অংশ — ছোট্ট" },
      { component: "力", meaning_bn: "শক্তি", role_bn: "ডানপাশের অংশ — এখনও কম" },
    ],
    story_bn: "ছোট্ট সূতার (幺) মতো নাজুক দেহে শক্তি (力) এখনও কম — সেই ছোট্ট বয়সই 'অল্পবয়সী'।",
  },
  {
    id: "k_n2_0270", char: "荷",
    components: [
      { component: "艹", meaning_bn: "ঘাস-বোঝা", role_bn: "উপরের অংশ — কাঁধের ভার" },
      { component: "何", meaning_bn: "কী বহন", role_bn: "নিচের অংশ — ধ্বনি" },
    ],
    story_bn: "কাঁধে ঘাস-পাতার (艹) বড় বোঝা তুলে পথ চলা — সেই বহন করতে হওয়া ভারই 'চাপ, বোঝা'।",
  },
  {
    id: "k_n2_0271", char: "泊",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — নোঙর" },
      { component: "白", meaning_bn: "সাদা, শান্ত", role_bn: "ডানপাশের অংশ — বিশ্রাম" },
    ],
    story_bn: "নৌকা পানিতে (氵) নোঙর ফেলে সাদা শান্ত (白) জায়গায় রাত কাটায় — সেই রাত্রিযাপনই 'অবস্থান'।",
  },
  {
    id: "k_n2_0272", char: "黄",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — পাকা ফসল" },
      { component: "由", meaning_bn: "মাঝের রঙ", role_bn: "মাঝের অংশ — হলুদ" },
      { component: "八", meaning_bn: "দুই পাশ", role_bn: "নিচের অংশ — ছড়ানো" },
    ],
    story_bn: "রোদে পাকা ঘাস-পাতার (艹) রঙ মাঝখানে (由) হলুদ হয়ে দুই পাশে (八) ছড়িয়ে পড়ে — সেই পাকা রঙই 'হলুদ'।",
  },
  {
    id: "k_n2_0273", char: "寿",
    components: [
      { component: "士", meaning_bn: "বৃদ্ধ, শ্রদ্ধেয়", role_bn: "উপরের অংশ — দীর্ঘ জীবন" },
      { component: "寸", meaning_bn: "হাতের মাপ", role_bn: "নিচের অংশ — মাপা সময়" },
    ],
    story_bn: "শ্রদ্ধেয় বৃদ্ধের (士) জীবনের মাপ (寸) বাড়তে বাড়তে অনেক দিন হয়ে যায় — সেই দীর্ঘ আয়ুই 'দীর্ঘজীবন'।",
  },
  {
    id: "k_n2_0274", char: "甘",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "নিচের অংশ — চাখা" },
      { component: "一", meaning_bn: "এক টুকরো", role_bn: "মুখের ভেতরের রেখা — মিষ্টি খাবার" },
    ],
    story_bn: "মুখের (口) ভেতরে একটা মিষ্টি টুকরো (一) রেখে চেখে দেখা — সেই স্বাদই 'মিষ্টি'। আলাদা ধ্বনি-অংশ নেই।",
  },
  {
    id: "k_n2_0275", char: "臣",
    components: [
      { component: "臣", meaning_bn: "রাজার চাকর", role_bn: "পুরো ছবি — নত হয়ে দাঁড়ানো চাকর" },
    ],
    story_bn: "রাজার সামনে মাথা নুইয়ে দুই হাত বেঁধে দাঁড়িয়ে আছেন এক চাকর — সেই অধীনতাই 'বশীন'।",
  },
  {
    id: "k_n2_0276", char: "浅",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — জল" },
      { component: "戔", meaning_bn: "ছোট ভাগ", role_bn: "ডানপাশের অংশ — অগভীর" },
    ],
    story_bn: "পানির (氵) ওপরের ছোট্ট (戔) ভাগেই পা পৌঁছায়, নিচে এখনও গভীর বাকি — সেই কম গভীরতাই 'পাতলা, অগভীর'।",
  },
  {
    id: "k_n2_0277", char: "掃",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — ঝাড়ু চালানো" },
      { component: "帚", meaning_bn: "ঝাড়ু", role_bn: "ডানপাশের অংশ — ধুলো সরানো" },
    ],
    story_bn: "হাতে (扌) ঝাড়ু (帚) নিয়ে মেঝের ধুলো এক দিকে ঠেলে সাফ করা — সেই ঝাড়া কাজই 'মোছা'।",
  },
  {
    id: "k_n2_0278", char: "雲",
    components: [
      { component: "雨", meaning_bn: "বৃষ্টি", role_bn: "উপরের অংশ — আকাশ" },
    ],
    story_bn: "বৃষ্টির (雨) মতো আকাশে ভেসে থাকা সাদা ভাঁজ সূর্যকে আড়াল করে — সেই ভেসে বেড়ানো ভাঁজই 'মেঘ'। নিচের অংশ 'উন' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0279", char: "掘",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — খোঁড়া" },
      { component: "屈", meaning_bn: "নিচে নামা", role_bn: "ডানপাশের অংশ — গভীরে" },
    ],
    story_bn: "হাতে (扌) কোদাল নিয়ে মাটি ভেতরে (屈) নামিয়ে খুঁড়ে গর্ত করা — সেই মাটি খোঁড়াই 'খনন'।",
  },
  {
    id: "k_n2_0280", char: "捨",
    components: [
      { component: "扌", meaning_bn: "হাত", role_bn: "বামের অংশ — ছেড়ে দেওয়া" },
      { component: "舍", meaning_bn: "ঘর, পরিত্যাগ", role_bn: "ডানপাশের অংশ — ফেলে রাখা" },
    ],
    story_bn: "হাত (扌) থেকে জিনিস খসে পুরোনো ঘরের (舍) মতো পেছনে ফেলে রাখা — আর না রাখাই 'ত্যাগ'।",
  },
  {
    id: "k_n2_0281", char: "軟",
    components: [
      { component: "車", meaning_bn: "গাড়ি", role_bn: "বামের অংশ — কাঠামো" },
      { component: "欠", meaning_bn: "নমনীয়তা", role_bn: "ডানপাশের অংশ — নরম" },
    ],
    story_bn: "গাড়ির (車) শক্ত কাঠামোর বদলে নরম (欠) ভাঁজযুক্ত আসন বসানো — সেই চাপে নুইয়ে যাওয়া ভাবই 'নরম'।",
  },
  {
    id: "k_n2_0282", char: "沈",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — জল" },
      { component: "冘", meaning_bn: "নিচে নামা", role_bn: "ডানপাশের অংশ — ডুব" },
    ],
    story_bn: "পানির (氵) ভেতরে ভারী জিনিস (冘) সোজা নেমে তলায় চলে যায় — সেই তলায় নামাই 'নিমজ্জিত'।",
  },
  {
    id: "k_n2_0283", char: "凍",
    components: [
      { component: "冫", meaning_bn: "বরফ", role_bn: "বামের অংশ — ঠান্ডা" },
      { component: "東", meaning_bn: "পূর্ব", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "শীতের বরফের (冫) ঠান্ডা পূর্বের (東) জমিতে নামলেই পানি জমে শক্ত হয়ে যায় — 'জমে যাওয়া, বরফ'। ডানপাশের অংশ 'তোউ' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0284", char: "乳",
    components: [
      { component: "孚", meaning_bn: "বুকে ধরা", role_bn: "বামের অংশ — সন্তান" },
      { component: "乚", meaning_bn: "নিচের বাঁকা দাগ", role_bn: "ডানপাশের অংশ — ফোঁটা" },
    ],
    story_bn: "মা সন্তানকে (孚) বুকে আগলে ধরে রাখে, সেখান থেকে সাদা ফোঁটা (乚) ঝরে পড়ে — সেই সাদা ফোঁটাই 'দুধ'।",
  },
  {
    id: "k_n2_0285", char: "恋",
    components: [
      { component: "亦", meaning_bn: "আরেকজন", role_bn: "উপরের অংশ — প্রিয় মানুষ" },
      { component: "心", meaning_bn: "হৃদয়", role_bn: "নিচের অংশ — টান" },
    ],
    story_bn: "অন্যের (亦) দিকে হৃদয়ের (心) টানে মন বারবার ছুটে যায় — সেই অনুরাগই 'প্রেম'।",
  },
  {
    id: "k_n2_0286", char: "紅",
    components: [
      { component: "糸", meaning_bn: "সুতা", role_bn: "বামের অংশ — বোনা" },
      { component: "工", meaning_bn: "কাজ", role_bn: "ডানপাশের অংশ — রঞ্জন" },
    ],
    story_bn: "কারিগরের কাজে (工) সুতো (糸) গাঢ় লাল রঙে ডুবিয়ে রঞ্জিত করা — সেই রঙই 'লাল, গাঢ় লাল'। ডানপাশের অংশ 'কোউ' ধ্বনি দেয়।",
  },
  {
    id: "k_n2_0287", char: "郊",
    components: [
      { component: "交", meaning_bn: "মিলিত হওয়া", role_bn: "বামের অংশ — রাস্তা" },
      { component: "阝", meaning_bn: "পাহাড়ি ঢাল", role_bn: "ডানপাশের অংশ — শহরের বাইরে" },
    ],
    story_bn: "শহরের পাহাড়ি সীমানা (阝) পেরিয়ে রাস্তা (交) মাঠে মিলিত হয়েছে — শহরের বাইরের সেই এলাকাই 'গ্রামীণ'।",
  },
  {
    id: "k_n2_0288", char: "腰",
    components: [
      { component: "月", meaning_bn: "মাংস, দেহ", role_bn: "বামের অংশ — রুটির নিচ" },
      { component: "要", meaning_bn: "মূল ভার", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "দেহের (月) মাঝখানে ভারী কোমর (要) বাঁকা হয়ে ওপরের ভার ধরে আছে — সেই মাঝের ভাগই 'কোমর'।",
  },
  {
    id: "k_n2_0289", char: "炭",
    components: [
      { component: "山", meaning_bn: "পাহাড়", role_bn: "উপরের অংশ — মাটির চাপ" },
      { component: "灰", meaning_bn: "ছাই", role_bn: "নিচের অংশ — পোড়া কাঠ" },
    ],
    story_bn: "পাহাড়ের (山) নিচে চাপা পড়ে কাঠ পুড়ে ছাই-কালো (灰) হয়ে পড়ে আছে — সেই কালো জ্বালানিই 'কয়লা'।",
  },
  {
    id: "k_n2_0290", char: "踊",
    components: [
      { component: "足", meaning_bn: "পা", role_bn: "বামের অংশ — লাফ" },
      { component: "甬", meaning_bn: "ছন্দে ওঠা", role_bn: "ডানপাশের অংশ — ধ্বনি" },
    ],
    story_bn: "ছন্দে (甬) পা (足) উঠিয়ে লাফ দিয়ে নাচছে ভিড়ের মাঝে — সেই ছন্দময় লাফই 'নৃত্য'।",
  },
  {
    id: "k_n2_0291", char: "冊",
    components: [
      { component: "冊", meaning_bn: "সুতোয় বাঁধা পাতা", role_bn: "পুরো ছবি — সাজানো পাতার মোটা বই" },
    ],
    story_bn: "কয়েকটা সমতল পাতা এক লাইনে সাজিয়ে মাঝখানে সুতো বেঁধে একটা বই বানানো — একটাই ছবি: 'খণ্ড, বই'।",
  },
  {
    id: "k_n2_0292", char: "勇",
    components: [
      { component: "甬", meaning_bn: "সামনে এগোনো", role_bn: "উপরের অংশ — ধ্বনি" },
      { component: "力", meaning_bn: "শক্তি", role_bn: "নিচের অংশ — সাহস" },
    ],
    story_bn: "ভয় থাকলেও সামনে এগিয়ে (甬) পুরো শক্তি (力) দিয়ে কাজে লাফিয়ে পড়া — সেই নির্ভীকতাই 'সাহস'।",
  },
  {
    id: "k_n2_0293", char: "械",
    components: [
      { component: "木", meaning_bn: "কাঠ", role_bn: "বামের অংশ — হাতিয়ার" },
      { component: "戒", meaning_bn: "সতর্কতা", role_bn: "ডানপাশের অংশ — ব্যবহার" },
    ],
    story_bn: "কাঠ বা ধাতুর (木) তৈরি সতর্কতার (戒) সাথে ব্যবহৃত হাতিয়ার — সেই সাজানো হাতিয়ারই 'যন্ত্র'।",
  },
  {
    id: "k_n2_0294", char: "菜",
    components: [
      { component: "艹", meaning_bn: "ঘাস-পাতা", role_bn: "উপরের অংশ — সবুজ" },
      { component: "采", meaning_bn: "বাছাই করা", role_bn: "নিচের অংশ — তোলা" },
    ],
    story_bn: "বাগান থেকে সবুজ পাতা (艹) বাছাই (采) করে তুলে রান্না করা — সেই বাছাই করা পাতাই 'সবজি'।",
  },
  {
    id: "k_n2_0295", char: "珍",
    components: [
      { component: "王", meaning_bn: "রত্ন", role_bn: "বামের অংশ — মূল্য" },
      { component: "㐱", meaning_bn: "অদ্ভুত, কম পাওয়া", role_bn: "ডানপাশের অংশ — বিরল" },
    ],
    story_bn: "রত্নের (王) মতো খুব কমই পাওয়া যায় এমন অদ্ভুত (㐱) জিনিস যত্নে রাখা — সেই দুর্লভতাই 'বিরল'।",
  },
  {
    id: "k_n2_0296", char: "卵",
    components: [
      { component: "卵", meaning_bn: "ডিম", role_bn: "পুরো ছবি — গোল আবরণে ভেতরের কণা" },
    ],
    story_bn: "গোল মসৃণ খোলসের ভেতরে একটা ছোট্ট কণা টিকে আছে — একটাই ছবি: 'ডিম'।",
  },
  {
    id: "k_n2_0297", char: "湖",
    components: [
      { component: "氵", meaning_bn: "পানি", role_bn: "বামের অংশ — বড় জলাশয়" },
      { component: "胡", meaning_bn: "বিস্তৃত", role_bn: "ডানপাশের অংশ — চারপাশের জমি" },
    ],
    story_bn: "চারপাশে জমি (胡) দিয়ে ঘেরা বিশাল শান্ত পানি (氵) — সেই বড় বেষ্টিত জলাশয়ই 'সরোবর'।",
  },
  {
    id: "k_n2_0298", char: "喫",
    components: [
      { component: "口", meaning_bn: "মুখ", role_bn: "বামের অংশ — খাওয়া" },
      { component: "契", meaning_bn: "আঘাত, গ্রহণ", role_bn: "ডানপাশের অংশ — ভেতরে নেওয়া" },
    ],
    story_bn: "মুখে (口) খাবার বা পানীয় তুলে ভেতরে (契) গ্রহণ করা — সেই গ্রহণই 'খাওয়া'।",
  },
  {
    id: "k_n2_0299", char: "干",
    components: [
      { component: "干", meaning_bn: "শুকনো কাঠি", role_bn: "পুরো ছবি — রোদে শুকানো" },
    ],
    story_bn: "রোদে শুকিয়ে পানি শেষ হয়ে গেছে, কাঠি আর নরম নেই — একটাই ছবি: 'শুকনো, শুকানো'।",
  },
  {
    id: "k_n2_0300", char: "虫",
    components: [
      { component: "虫", meaning_bn: "পোকা", role_bn: "পুরো ছবি — বাঁকা দেহ ও ছোট মাথা" },
    ],
    story_bn: "মাথা ছোট্ট, দেহ বাঁকা বাঁকা, নিচে পা ছড়ানো — সামনাসামনি দেখা ছোট্ট প্রাণী: 'পোকা'।",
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


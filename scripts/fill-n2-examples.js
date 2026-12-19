/*
 * Fill empty `meaning_bn` in N2 example sentences (data/kanji_n2.json).
 *
 * Rule 1 of CLAUDE.md: translate from the entry's own existing English field
 * (meaning_en). No invented data — each translation below was produced from
 * the paired English sentence shown in the comment next to it.
 *
 * This script is a one-shot migration: it maps example id -> Bengali text and
 * only writes where meaning_bn is currently empty. Re-running it is a no-op
 * for already-filled entries.
 *
 * Batch 1: first 30 entries (rule 4: sample before bulk).
 */
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "..", "data", "kanji_n2.json");

// id -> Bengali translation of that entry's English sentence
const TRANSLATIONS = {
  // k_n2_0001_s1 "Two groups united to form a party."
  k_n2_0001_s1: "দুটি দল একত্রিত হয়ে একটি রাজনৈতিক দল গঠন করেছে।",
  // k_n2_0001_s2 "He assumed the leadership of the political party."
  k_n2_0001_s2: "তিনি সেই রাজনৈতিক দলের নেতৃত্ব গ্রহণ করেন।",
  // k_n2_0003_s1 "The Prime Minister has resigned."
  k_n2_0003_s1: "প্রধানমন্ত্রী পদত্যাগ করেছেন।",
  // k_n2_0003_s2 "The Prime Minister nominated him as Foreign Minister."
  k_n2_0003_s2: "প্রধানমন্ত্রী তাকে পররাষ্ট্রমন্ত্রী নিয়োগ করেন।",
  // k_n2_0004_s1 "You must not park your car in a no parking zone."
  k_n2_0004_s1: "পার্কিং-নিষিদ্ধ এলাকায় গাড়ি রাখা যাবে না।",
  // k_n2_0004_s2 "Prefectures are governmental divisions of France and Japan."
  k_n2_0004_s2: "প্রিফেকচার (ফু ও কেন) ফ্রান্স ও জাপানের প্রশাসনিক বিভাগ।",
  // k_n2_0005_s1 "This report isn't to the point."
  k_n2_0005_s1: "এই রিপোর্টে মূল বক্তব্য পরিষ্কার নয়।",
  // k_n2_0005_s2 "My sister is clumsy, which is a disadvantage to her."
  k_n2_0005_s2: "আমার বোন অগোছালো স্বভাবের, তাতে ক্ষতিটাই বেশি হয়।",
  // k_n2_0008_s1 "Lately you see more young couples making out at the train station ticket gates acting as though nobody in the world existed."
  k_n2_0008_s1: "সম্প্রতি স্টেশনের টিকিট গেটের কাছে নির্লজ্জভাবে মাখামাখি করা তরুণ জুটি বেশি চোখে পড়ে — যেন পৃথিবীতে আর কেউ নেই।",
  // k_n2_0008_s2 "The timetable has been revised."
  k_n2_0008_s2: "সময়সূচি সংশোধন করা হয়েছে।",
  // k_n2_0010_s1 "A policeman was sent for at once."
  k_n2_0010_s1: "সঙ্গে সঙ্গে একজন পুলিশ ডেকে পাঠানো হলো।",
  // k_n2_0010_s2 "The policeman was on his usual nightly round."
  k_n2_0010_s2: "পুলিশটি যথারীতি রাতের টহলে ছিল।",
  // k_n2_0013_s1 "Even the apartment buildings were the same as they used to be."
  k_n2_0013_s1: "ফ্ল্যাটগুলোও আগের মতোই আছে।",
  // k_n2_0013_s2 "Light escaped from the apartment complex surrounding the park."
  k_n2_0013_s2: "পার্ক ঘিরে থাকা ফ্ল্যাটগুলো থেকে আলো বেরিয়ে আসছে।",
  // k_n2_0014_s1 "Each of the students has to attend the meeting."
  k_n2_0014_s1: "প্রত্যেক ছাত্রকেই সভায় উপস্থিত থাকতে হবে।",
  // k_n2_0014_s2 "Each student received his diploma in turn."
  k_n2_0014_s2: "প্রত্যেক ছাত্র পালা করে ডিপ্লোমা গ্রহণ করে।",
  // k_n2_0015_s1 "A humid climate is characteristic of the peninsula."
  k_n2_0015_s1: "আর্দ্র জলবায়ু এই উপদ্বীপের বৈশিষ্ট্য।",
  // k_n2_0015_s2 "I am looking forward to walking around the Izu Peninsula with some of my friends during summer vacation."
  k_n2_0015_s2: "এই গ্রীষ্মের ছুটিতে কয়েকজন বন্ধুর সঙ্গে ইজু উপদ্বীপ হেঁটে ঘুরে বেড়ানোর প্রত্যাশায় আছি।",
  // k_n2_0018_s1 "He stood in an upright position."
  k_n2_0018_s1: "তিনি সোজা হয়ে দাঁড়িয়ে ছিলেন।",
  // k_n2_0018_s2 "He lay down in a comfortable position."
  k_n2_0018_s2: "তিনি আরামের ভঙ্গিতে শুয়ে পড়েন।",
  // k_n2_0019_s1 "My weight has not increased or decreased for several years."
  k_n2_0019_s1: "কয়েক বছর ধরে আমার ওজন বাড়েনি বা কমেনি।",
  // k_n2_0020_s1 "He telephoned me again and again."
  k_n2_0020_s1: "তিনি বারবার আমাকে ফোন করেন।",
  // k_n2_0020_s2 "Time after time I've invited them to come over and visit us but time and time again they've never come."
  k_n2_0020_s2: "একের পর এক বার তাদের বাড়িতে ডেকেছি, কিন্তু বারবার তারা আসেনি।",
  // k_n2_0021_s1 "Do you have anything to declare?"
  k_n2_0021_s1: "ঘোষণা করার মতো কিছু আছে কি? (শুল্কে)",
  // k_n2_0021_s2 "Import goods are subject to high taxes."
  k_n2_0021_s2: "আমদানি পণ্যের ওপর প্রচুর কর আরোপিত হয়।",
  // k_n2_0023_s1 "I felt it was a relatively difficult jigsaw puzzle."
  k_n2_0023_s1: "মনে হয়েছিল এটা তুলনামূলক কঠিন জিগস পাজেল।",
  // k_n2_0023_s2 "There's a comparatively large cinema complex inside the mall."
  k_n2_0023_s2: "মলের ভেতরে তুলনামূলক বড় সিনেমা কমপ্লেক্স আছে।",
  // k_n2_0024_s1 "Chocolate acts to prevent LDL oxidisation."
  k_n2_0024_s1: "চকলেটে LDL জারণ ঠেকানোর ক্ষমতা আছে।",
  // k_n2_0024_s2 "He belongs to the Society for the Prevention of Cruelty to Animals."
  k_n2_0024_s2: "তিনি পশু নির্যাতন প্রতিরোধ সংস্থার সদস্য।",
  // k_n2_0025_s1 "You had better supplement your diet with vitamins."
  k_n2_0025_s1: "খাদ্যতালিকায় ভিটামিন যোগ করা ভালো।",
};

const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
let filled = 0;
const skipped = [];
const OVERWRITE = process.argv.includes("--overwrite");
for (const k of data.kanji || []) {
  for (const ex of k.examples || []) {
    if (ex.id in TRANSLATIONS) {
      if (!OVERWRITE && ex.meaning_bn && ex.meaning_bn.trim()) {
        skipped.push(ex.id);
        continue;
      }
      ex.meaning_bn = TRANSLATIONS[ex.id];
      filled++;
    }
  }
}
if (skipped.length) {
  console.error("Already filled, skipped:", skipped.join(", "));
}
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log("Filled:", filled, "of", Object.keys(TRANSLATIONS).length);

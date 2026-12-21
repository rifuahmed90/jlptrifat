// fill-n1-sample30.js — fill meaning_bn for the first 30 empty N1 example sentences.
// CLAUDE.md Rule 4 (sample of 30 before bulk). Only meaning_bn is touched; the file
// is re-serialized with 2-space indent to match the existing format.
const fs = require("fs");
const PATH = "data/kanji_n1.json";

// Translations done by hand from the Japanese sentence (not from meaning_en).
const BN = {
  k_n1_0001_s1: "মানুষ বংশের চেয়ে লালন-পালনই বেশি গুরুত্বপূর্ণ।",
  k_n1_0002_s1: "সম্রাট হলেন জাতির ঐক্যের প্রতীক।",
  k_n1_0002_s2: "দুটি দেশ একটি সরকারের অধীনে একীভূত হয়েছিল।",
  k_n1_0003_s1: "কলম্বাস এই অঞ্চলটি নিশ্চিত দখলে রেখেছিলেন।",
  k_n1_0003_s2: "আমি তোমার জন্য চাকরি জোগাড় করে দিতে পারি।",
  k_n1_0004_s1: "প্রথমেই এই কাজটি শেষ করতে হবে।",
  k_n1_0004_s2: "প্রথম শ্রেণিতে পাঁচটি ক্লাস ছিল।",
  k_n1_0005_s1: "কয়েক বছর আগে যক্ষ্মা হয়েছে জেনে জানা মানে মৃত্যুদণ্ডের রায় শোনার মতোই ছিল।",
  k_n1_0005_s2: "এই রাজ্যগুলো একত্র হয়ে একটি দেশ হয়েছিল।",
  k_n1_0006_s1: "সেই ভাস্কর রেনেসাঁ ঘরানার অন্তর্ভুক্ত।",
  k_n1_0006_s2: "তিনি একসময় ফুকুদা ঘরানার অন্তর্ভুক্ত ছিলেন।",
  k_n1_0007_s1: "এই বিলটি আমাদের নীতির সঙ্গে সঙ্গতিপূর্ণ।",
  k_n1_0007_s2: "বিলটি সম্ভবত খারিজ হবে।",
  k_n1_0008_s1: "সততা কখনোই সর্বোত্তম কৌশল নয়।",
  k_n1_0008_s2: "আমি মনে করি সততাই সর্বোত্তম কৌশল।",
  k_n1_0009_s1: "সিঙ্গাপুরের কেন্দ্রীয় তহবিল পেনশন প্রদান করে।",
  k_n1_0009_s2: "এতিমদের সাহায্যের জন্য তহবিল প্রতিষ্ঠিত হয়েছিল।",
  k_n1_0011_s1: "আমরা বিয়েকে লক্ষ্য করে প্রেমের সম্পর্কে আছি।",
  k_n1_0011_s2: "সেই পূর্বধারণাটি যুক্তিসঙ্গত কি না ভালো করে ভাবা উচিত।",
  k_n1_0012_s1: "সেই প্রদেশের গভর্নর জুলাইয়ের নির্বাচনে বিজয় অর্জন করেছিলেন।",
  k_n1_0012_s2: "নির্বাচনে জেতার জন্য কত শতাংশ নির্ভর করে চেহারার উপর?",
  k_n1_0013_s1: "এই ভবনগুলোর সাময়িক মেরামত দরকার।",
  k_n1_0013_s2: "বড় ভূমিকম্প হওয়া থেকে জরুরি ব্যবস্থা শেষ হওয়া পর্যন্ত উদ্ধারকাজের ধারাবাহিকতা এটি।",
  k_n1_0014_s1: "আমি তোমার পরিকল্পনায় অংশ নিচ্ছি।",
  k_n1_0014_s2: "সেই পরিকল্পনার জন্য তার অনুমোদন প্রয়োজন।",
  k_n1_0015_s1: "আইনজীবী প্ররোচিত জিজ্ঞাসাবাদ করেছিলেন।",
  k_n1_0015_s2: "দুই বছরের কারাদণ্ডের রায়ে জেলা অভিযোজক সন্তুষ্ট ছিলেন না।",
  k_n1_0017_s1: "এই আংটিটি তার ঝিলিক হারিয়েছে।",
  k_n1_0018_s1: "এই মামলার বিচার কে করবে?",
  k_n1_0018_s2: "তাঁর পুত্রকে বিশ্বাস করে না এমন কেউ ধিক্কার খাবে না।",
};

const d = JSON.parse(fs.readFileSync(PATH, "utf8"));
const targets = new Set(Object.keys(BN));
let beforeEmpty = 0, filled = 0, missing = [], alreadyFilled = [];

for (const k of d.kanji) {
  for (const ex of (k.examples || [])) {
    const isEmpty = !ex.meaning_bn || !String(ex.meaning_bn).trim();
    if (isEmpty) beforeEmpty++;
    if (targets.has(ex.id)) {
      if (!isEmpty) { alreadyFilled.push(ex.id); continue; }
      ex.meaning_bn = BN[ex.id];
      filled++;
      targets.delete(ex.id);
    }
  }
}

if (targets.size) missing = [...targets];
if (missing.length || alreadyFilled.length) {
  console.error("ABORT — missing:", missing, "alreadyFilled:", alreadyFilled);
  process.exit(1);
}

fs.writeFileSync(PATH, JSON.stringify(d, null, 2) + "\n");
console.log(JSON.stringify({ beforeEmpty, filled, afterEmpty: beforeEmpty - filled }));

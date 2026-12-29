const fs = require("fs");
const file = "data/kanji_n1.json";
const data = JSON.parse(fs.readFileSync(file, "utf8"));

let changes = [];

function findOwner(exId) {
  for (const k of data.kanji) for (const ex of (k.examples || [])) if (ex.id === exId) return { k, ex };
  return null;
}
function findOwnerAll(exId) {
  const out = [];
  for (const k of data.kanji) for (const ex of (k.examples || [])) if (ex.id === exId) out.push({ k, ex });
  return out;
}

// --- 1. k_n1_0097_s3 (遣): sentence has 使 not 遣 -> new sentence with 遣い (vocab w_n1_1869: つかい, verified)
{
  const hits = findOwnerAll("k_n1_0097_s3");
  const { ex } = hits[0];
  ex.japanese = "彼は東京への遣いに出された。";
  ex.reading = "かれは とうきょうへの つかいに だされた。";
  ex.romaji = "Kare wa Tōkyō e no tsukai ni dasareta.";
  ex.meaning_en = "He was sent on an errand to Tokyo.";
  ex.meaning_bn = "তাকে টোকিওতে কাজে পাঠানো হয়েছিল।";
  ex.japanese_ruby = "<ruby>彼<rt>かれ</rt></ruby>は<ruby>東京<rt>とうきょう</rt></ruby>への<ruby>遣<rt>つか</rt></ruby>いに<ruby>出<rt>だ</rt></ruby>された。";
  ex.tts = ex.japanese;
  changes.push("k_n1_0097_s3: sentence replaced with 遣い (verified つかい)");
}

// --- 2. k_n1_1067_s3 (綜): sentence has 総 not 綜 -> 綜合 (on ソウ verified from kanji entry)
{
  const { ex } = findOwner("k_n1_1067_s3");
  ex.japanese = "綜合的な判断が必要だ。";
  ex.reading = "そうごうてきな はんだんが ひつようだ。";
  ex.romaji = "Sōgō-teki na handan ga hitsuyō da.";
  ex.meaning_en = "Comprehensive judgment is needed.";
  ex.meaning_bn = "সমগ্র পরিস্থিতি বিবেচনা করে সিদ্ধান্ত প্রয়োজন।";
  ex.japanese_ruby = "<ruby>綜合<rt>そうごう</rt></ruby>적인<ruby>判断<rt>はんだん</rt></ruby>が<ruby>必要<rt>ひつよう</rt></ruby>だ。";
  ex.tts = ex.japanese;
  changes.push("k_n1_1067_s3: 総合 -> 綜合 (on ソウ verified)");
}

// --- 3. k_n1_0939_s3 under k_n1_0939 (閑): 住宅街 reading fix + full-sentence EN
{
  const hits = findOwnerAll("k_n1_0939_s3");
  for (const { k, ex } of hits) {
    if (k.id === "k_n1_0939") {
      ex.reading = "かんせいな じゅうたくがいに すむ。";
      ex.romaji = "Kansei na jūtakugai ni sumu.";
      ex.meaning_en = "I live in a quiet residential area.";
      ex.meaning_bn = "আমি একটি শান্ত আবাসিক পাড়ায় থাকি।";
      ex.japanese_ruby = "<ruby>閑静<rt>かんせい</rt></ruby>な<ruby>住宅街<rt>じゅうたくがい</rt></ruby>に<ruby>住<rt>す</rt></ruby>む。";
      changes.push("k_n1_0939_s3 (閑): じゅうたくしがい -> じゅうたくがい, full-sentence EN/BN");
    }
  }
}

// --- 4. duplicate k_n1_0939_s3 under k_n1_0943 (曹) -> rename to k_n1_0943_s3, fix BN
{
  const hits = findOwnerAll("k_n1_0939_s3");
  for (const { k, ex } of hits) {
    if (k.id === "k_n1_0943") {
      ex.id = "k_n1_0943_s3";
      ex.meaning_bn = "সার্জেন্ট মেজর আদেশ দিলেন।";
      changes.push("k_n1_0943_s3: id renamed from duplicate k_n1_0939_s3, BN fixed");
    }
  }
}

// --- 5. k_n1_1221_s3 (嵩): 嵩高い かさだかい/romaji Kasataka unnatural -> sentence with 嵩張る (vocab-verified かさばる)
{
  const { ex } = findOwner("k_n1_1221_s3");
  ex.japanese = "大きな荷物は嵩張るので送った。";
  ex.reading = "おおきな にもつは かさばるので おくった。";
  ex.romaji = "Ōkina nimotsu wa kasabaru node okutta.";
  ex.meaning_en = "I sent the big luggage because it is bulky.";
  ex.meaning_bn = "বড় মালপত্র জায়গা জায়গা করে, তাই পাঠিয়ে দিলাম।";
  ex.japanese_ruby = "<ruby>大<rt>おお</rt></ruby>きな<ruby>荷物<rt>にもつ</rt></ruby>は<ruby>嵩張<rt>かさば</rt></ruby>るので<ruby>送<rt>おく</rt></ruby>った。";
  ex.tts = ex.japanese;
  changes.push("k_n1_1221_s3: replaced with 嵩張る sentence (vocab-verified かさばる)");
}

// --- 6. k_n1_1222_s3 (弄): romaji glue "ijin de iru" -> "ijinde iru" (reading いじ.る kun verified)
{
  const { ex } = findOwner("k_n1_1222_s3");
  ex.romaji = "Kami o ijinde iru.";
  changes.push("k_n1_1222_s3: romaji 'ijin de iru' -> 'ijinde iru'");
}

// --- 7. k_n1_1043_s1 (霜): BN says তুষার (snow) but EN says frost
{
  const { ex } = findOwner("k_n1_1043_s1");
  ex.meaning_bn = "আজ সকালে খুব ঠান্ডা ছিল, উঠোনের ঘাসে সাদা কুয়াশা জমে ছিল।";
  changes.push("k_n1_1043_s1: BN তুষার (snow) -> কুয়াশা জমা (frost)");
}

// --- Bengali corrections, translated from existing meaning_en
const bnFixes = {
  "k_n1_0547_s3": "আমি আমার হাঁটু ঘষে ফেলেছি।",
  "k_n1_0577_s3": "প্রতিভাবান মানুষকে হাতছাড়া করো না।",
  "k_n1_0611_s3": "সে তার বন্ধুর থেকে দূরে সরে গেছে।",
  "k_n1_0752_s3": "যাতে কেউ ক্ষুধায় মরে না, সেজন্য সহায়তা দিন।",
  "k_n1_1060_s3": "আমি আমার ভ্রু পরিষ্কার করে ছিলাম।",
  "k_n1_1081_s3": "আমরা মৌচাকটি সরিয়ে ফেলেছি।",
  "k_n1_1091_s3": "পুতুল উৎসবের জন্য সাজসজ্জা বের করেছি।"
};
for (const [id, bn] of Object.entries(bnFixes)) {
  const hit = findOwner(id);
  if (hit) { hit.ex.meaning_bn = bn; changes.push(id + ": BN corrected from EN"); }
}

fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
console.log("Changes applied:", changes.length);
changes.forEach(c => console.log(" -", c));

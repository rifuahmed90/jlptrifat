/* Step 17(c):
   1. Deduplicate 耳 (k_n4_0167 N4 kept, k_n3_0358 N3 removed):
      - Remap/dedupe vocabulary links into k_n4_0167
      - Keep k_n3_0358's story_bn (follows Rule 6: visual scene + sound hint)
      - Preserve k_n3_0358_s1 in k_n4_0167.examples so no example is lost
   2. Fix un-ruby kanji in 22 of 23 examples (19 N3 + 3 N1) from verified data readings;
      leave k_n3_0369_s1 (友理子) unchanged and report as unmatched.
   Preserves 2-space JSON indent and trailing newline style.
*/
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");

function readJsonExact(filename) {
  const p = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(p, "utf8");
  return { p, data: JSON.parse(raw), trailing: raw.endsWith("\n") };
}

function writeJsonExact(p, data, trailing) {
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + (trailing ? "\n" : ""), "utf8");
}

function stripRuby(s) {
  return s.replace(/<ruby>(.*?)<rt>.*?<\/rt><\/ruby>/g, "$1");
}

function hasUnrubyKanji(s) {
  const outside = s.replace(/<ruby>.*?<rt>.*?<\/rt><\/ruby>/g, "");
  return /[\u4E00-\u9FFF\u3400-\u4DBF々]/.test(outside);
}

const n4 = readJsonExact("kanji_n4.json");
const n3 = readJsonExact("kanji_n3.json");
const n1 = readJsonExact("kanji_n1.json");

// --- 1. Deduplicate 耳 ---
const k4 = n4.data.kanji.find((k) => k.id === "k_n4_0167");
const k3Idx = n3.data.kanji.findIndex((k) => k.id === "k_n3_0358");
if (!k4 || k3Idx === -1) throw new Error("Could not find both 耳 entries");
const k3 = n3.data.kanji[k3Idx];
if (k4.character !== "耳" || k3.character !== "耳") throw new Error("Character mismatch");

const k4VocabBefore = k4.vocabulary.length;
const k3VocabCount = k3.vocabulary.length;
const existingIds = new Set(k4.vocabulary.map((v) => (typeof v === "string" ? v : v.id)));
let newLinksAdded = 0;
for (const v of k3.vocabulary) {
  const vid = typeof v === "string" ? v : v.id;
  if (!existingIds.has(vid)) {
    k4.vocabulary.push(v);
    existingIds.add(vid);
    newLinksAdded++;
  } else {
    const target = k4.vocabulary.find((x) => (typeof x === "string" ? x : x.id) === vid);
    if (target && typeof target === "object" && typeof v === "object") {
      const tags = new Set([...(target.situation_tags || []), ...(v.situation_tags || [])]);
      if (tags.size) target.situation_tags = Array.from(tags);
    }
  }
}

const storyBefore = k4.story_bn;
k4.story_bn = k3.story_bn; // Visual scene + sound hint ("এই কাঞ্জি \"ji\" ধ্বনি দেয়।") per Rule 6

// Preserve k3's example so no example is lost
const exIds = new Set((k4.examples || []).map((e) => e.id));
let exCopied = 0;
for (const ex of k3.examples || []) {
  if (!exIds.has(ex.id)) {
    k4.examples.push(ex);
    exIds.add(ex.id);
    exCopied++;
  }
}

n3.data.kanji.splice(k3Idx, 1);

// --- 2. Fix 22 un-ruby examples (19 N3 + 3 N1) ---
const RUBY_FIXES = {
  // N3 (19 fixed; k_n3_0369_s1 友理子 skipped - not in data)
  k_n3_0016_s1: {
    ruby: "<ruby>私<rt>わたし</rt></ruby>は<ruby>美術<rt>びじゅつ</rt></ruby>に<ruby>非常<rt>ひじょう</rt></ruby>な<ruby>関心<rt>かんしん</rt></ruby>を<ruby>抱<rt>いだ</rt></ruby>いています。",
  },
  k_n3_0026_s2: {
    ruby: "<ruby>私<rt>わたし</rt></ruby>は<ruby>彼女<rt>かのじょ</rt></ruby>の<ruby>年<rt>とし</rt></ruby>を４０<ruby>歳<rt>さい</rt></ruby>と<ruby>見当<rt>けんとう</rt></ruby>をつけた。",
  },
  k_n3_0058_s1: {
    ruby: "<ruby>私達<rt>わたしたち</rt></ruby>がよく<ruby>野球<rt>やきゅう</rt></ruby>をして<ruby>遊<rt>あそ</rt></ruby>んだ<ruby>原<rt>はら</rt></ruby>は<ruby>今<rt>いま</rt></ruby>すっかり<ruby>家<rt>いえ</rt></ruby>が<ruby>建<rt>た</rt></ruby>て<ruby>込<rt>こ</rt></ruby>んでしまった。",
  },
  k_n3_0069_s1: {
    ruby: "<ruby>彼<rt>かれ</rt></ruby>は<ruby>私<rt>わたし</rt></ruby>の<ruby>警告<rt>けいこく</rt></ruby>に<ruby>全<rt>まった</rt></ruby>く<ruby>注意<rt>ちゅうい</rt></ruby>を<ruby>払<rt>はら</rt></ruby>わなかった。",
  },
  k_n3_0089_s1: {
    ruby: "<ruby>今<rt>いま</rt></ruby>、<ruby>誰<rt>だれ</rt></ruby>か<ruby>係<rt>かか</rt></ruby>りの<ruby>者<rt>もの</rt></ruby>を<ruby>差<rt>さ</rt></ruby>し<ruby>向<rt>む</rt></ruby>けます。",
  },
  k_n3_0107_s2: {
    ruby: "<ruby>能<rt>のう</rt></ruby>は<ruby>伝統<rt>でんとう</rt></ruby><ruby>的<rt>てき</rt></ruby>な<ruby>日本<rt>にほん</rt></ruby>の<ruby>芸術<rt>げいじゅつ</rt></ruby>である。",
  },
  k_n3_0118_s2: {
    ruby: "<ruby>球<rt>たま</rt></ruby>は<ruby>小川<rt>おがわ</rt></ruby>の<ruby>中<rt>なか</rt></ruby>に<ruby>転<rt>ころ</rt></ruby>がり<ruby>込<rt>こ</rt></ruby>んだ。",
  },
  k_n3_0130_s2: {
    ruby: "あなたがなんと<ruby>言<rt>い</rt></ruby>おうと、<ruby>私<rt>わたし</rt></ruby>はやはりその<ruby>説<rt>せつ</rt></ruby>が<ruby>正<rt>ただ</rt></ruby>しいと<ruby>思<rt>おも</rt></ruby>う。",
  },
  k_n3_0147_s1: {
    ruby: "<ruby>彼<rt>かれ</rt></ruby>は<ruby>私<rt>わたし</rt></ruby>の<ruby>警告<rt>けいこく</rt></ruby>に<ruby>全<rt>まった</rt></ruby>く<ruby>注意<rt>ちゅうい</rt></ruby>を<ruby>払<rt>はら</rt></ruby>わなかった。",
  },
  k_n3_0152_s2: {
    ruby: "<ruby>私達<rt>わたしたち</rt></ruby>は<ruby>彼<rt>かれ</rt></ruby>に<ruby>少<rt>すこ</rt></ruby>しケーキを<ruby>残<rt>のこ</rt></ruby>してあげた。",
  },
  k_n3_0187_s1: {
    ruby: "<ruby>彼<rt>かれ</rt></ruby>は<ruby>階段<rt>かいだん</rt></ruby>を<ruby>一度<rt>いちど</rt></ruby>に<ruby>三<rt>さん</rt></ruby><ruby>段<rt>だん</rt></ruby>ずつかけあがった。",
  },
  k_n3_0187_s2: {
    ruby: "<ruby>私<rt>わたし</rt></ruby>は<ruby>一度<rt>いちど</rt></ruby>に<ruby>２段<rt>にだん</rt></ruby><ruby>駆<rt>か</rt></ruby>け<ruby>上<rt>あ</rt></ruby>がった。",
  },
  k_n3_0251_s1: {
    ruby: "<ruby>私<rt>わたし</rt></ruby>たちは<ruby>余分<rt>よぶん</rt></ruby>に１０ドル<ruby>必要<rt>ひつよう</rt></ruby>だ。",
  },
  k_n3_0259_s1: {
    ruby: "<ruby>何<rt>なに</rt></ruby>の<ruby>冒険<rt>ぼうけん</rt></ruby>もしないなら、<ruby>何<rt>なに</rt></ruby>も<ruby>得<rt>え</rt></ruby>られない。",
  },
  k_n3_0302_s1: {
    ruby: "<ruby>市長<rt>しちょう</rt></ruby>は<ruby>私達<rt>わたしたち</rt></ruby>の<ruby>願<rt>ねが</rt></ruby>いを<ruby>聞<rt>き</rt></ruby>き<ruby>入<rt>い</rt></ruby>れてくれた。",
  },
  k_n3_0302_s2: {
    ruby: "<ruby>私<rt>わたし</rt></ruby>の<ruby>願<rt>ねが</rt></ruby>いはパリで<ruby>絵<rt>え</rt></ruby>の<ruby>勉強<rt>べんきょう</rt></ruby>をすることです。",
  },
  k_n3_0340_s1: {
    ruby: "ご<ruby>飯<rt>はん</rt></ruby>を<ruby>食<rt>た</rt></ruby>べる<ruby>前<rt>まえ</rt></ruby>に<ruby>手<rt>て</rt></ruby>を<ruby>洗<rt>あら</rt></ruby>いましょう。",
  },
  k_n3_0343_s1: {
    ruby: "<ruby>彼女<rt>かのじょ</rt></ruby>の<ruby>親切<rt>しんせつ</rt></ruby>な<ruby>助言<rt>じょげん</rt></ruby>に<ruby>対<rt>たい</rt></ruby>して<ruby>彼<rt>かれ</rt></ruby>は<ruby>礼<rt>れい</rt></ruby>を<ruby>述<rt>の</rt></ruby>べた。",
  },
  k_n3_0359_s1: {
    ruby: "<ruby>私達<rt>わたしたち</rt></ruby>はついに<ruby>頂上<rt>ちょうじょう</rt></ruby>へたどり<ruby>着<rt>つ</rt></ruby>いた。",
  },
  // N1 (3 fixed, plus reading field cleanup)
  k_n1_0752_s3: {
    ruby: "<ruby>餓死<rt>がし</rt></ruby><ruby>者<rt>しゃ</rt></ruby>が<ruby>出<rt>で</rt></ruby>ないよう<ruby>支援<rt>しえん</rt></ruby>を。",
    reading: "がししゃがでないようしえんを。",
  },
  k_n1_0933_s3: {
    ruby: "<ruby>巌<rt>いわ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>にも<ruby>三<rt>さん</rt></ruby><ruby>年<rt>ねん</rt></ruby>。",
    reading: "いわのうえにもさんねん。",
  },
  k_n1_1067_s3: {
    ruby: "<ruby>綜合<rt>そうごう</rt></ruby><ruby>的<rt>てき</rt></ruby>な<ruby>判断<rt>はんだん</rt></ruby>が<ruby>必要<rt>ひつよう</rt></ruby>だ。",
    reading: "そうごうてきなはんだんがひつようだ。",
  },
};

let fixedExamples = 0;
for (const dataset of [n3.data, n1.data]) {
  for (const k of dataset.kanji || []) {
    for (const ex of k.examples || []) {
      const fix = RUBY_FIXES[ex.id];
      if (!fix) continue;
      if (stripRuby(fix.ruby) !== ex.japanese) {
        throw new Error(`Strip mismatch for ${ex.id}: ${stripRuby(fix.ruby)} !== ${ex.japanese}`);
      }
      if (hasUnrubyKanji(fix.ruby)) {
        throw new Error(`Still has unruby kanji for ${ex.id}: ${fix.ruby}`);
      }
      ex.japanese_ruby = fix.ruby;
      if (fix.reading) ex.reading = fix.reading;
      fixedExamples++;
    }
  }
}
if (fixedExamples !== 22) throw new Error(`Expected 22 examples fixed, got ${fixedExamples}`);

writeJsonExact(n4.p, n4.data, n4.trailing);
writeJsonExact(n3.p, n3.data, n3.trailing);
writeJsonExact(n1.p, n1.data, n1.trailing);

console.log("=== STEP 17(c) APPLIED ===");
console.log("1. 耳 deduplication:", {
  kept: "k_n4_0167 (N4)",
  removed: "k_n3_0358 (N3)",
  k4VocabBefore,
  k3VocabCount,
  newLinksAdded,
  k4VocabAfter: k4.vocabulary.length,
  exCopied,
  storyBefore,
  storyAfter: k4.story_bn,
});
console.log("2. Examples ruby fixed:", fixedExamples, "(unmatched: k_n3_0369_s1 友理子)");

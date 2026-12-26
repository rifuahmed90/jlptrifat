/* Step 28: single-pass Words data fix (approved sample in reports/step28-words-fix-sample.md).
   Fixes 19 wrong POS + fills 137 empty POS, fixes 31 garbage English + 7 contaminated Bangla meanings,
   adds kanji_form to 216 kana words, adds Bangla names for 5 new POS codes, renders kanji_form in UI,
   and bumps cache v136 -> v137. Idempotence guarded by strict preflight checks. */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const write = (p, s) => fs.writeFileSync(path.join(ROOT, p), s);
const JSON_WRITE = (p, o) => {
  const raw = read(p);
  write(p, JSON.stringify(o, null, 2) + (raw.endsWith("\n") ? "\n" : ""));
};
const assert = (cond, msg) => { if (!cond) throw new Error("PREFLIGHT: " + msg); };

const LEVELS = ["n5", "n4", "n3", "n2", "n1"];
const LV = { n5: "N5", n4: "N4", n3: "N3", n2: "N2", n1: "N1" };
const data = {};
const byId = new Map();
const byLvWord = new Map();
for (const lv of LEVELS) {
  data[lv] = JSON.parse(read("data/kanji_" + lv + ".json"));
  for (const w of data[lv].vocabulary) {
    assert(!byId.has(lv + ":" + w.id), "duplicate id within level " + lv + ":" + w.id);
    byId.set(lv + ":" + w.id, { lv, w });
    const key = LV[lv] + ":" + w.word;
    if (!byLvWord.has(key)) byLvWord.set(key, []);
    byLvWord.get(key).push(w);
  }
}
const idLv = new Map();
for (const [key] of byId) {
  const [lv, id] = key.split(":");
  if (!idLv.has(id)) idLv.set(id, []);
  idLv.get(id).push(lv);
}
const getById = (id, lv) => {
  const key = lv.toLowerCase() + ":" + id;
  const hit = byId.get(key);
  assert(hit, "target id not found at level: " + key);
  return hit;
};
const empties = [];
for (const lv of LEVELS) for (const w of data[lv].vocabulary) {
  if (!(w.part_of_speech || "").trim()) empties.push({ lv, w });
}
const emptyDist = {};
for (const e of empties) emptyDist[LV[e.lv]] = (emptyDist[LV[e.lv]] || 0) + 1;

const POS_FIX = {
  "w_n5_0382": "adj-pn",
  "w_n5_0550": "adj-pn",
  "w_n5_0623": "adj-pn",
  "w_n5_0694": "adj-pn",
  "w_n5_0555": "adj-pn",
  "w_n5_0435": "adj-pn",
  "w_n5_0646": "adj-pn",
  "w_n5_0573": "conj",
  "w_n5_0584": "conj",
  "w_n5_0619": "conj",
  "w_n5_0675": "conj",
  "w_n5_0707": "prt",
  "w_n5_0846": "prt",
  "w_n5_0398": "adj-na",
  "w_n5_0289": "noun",
  "w_n4_0657": "noun",
  "w_n4_0829": "noun",
  "w_n3_0437": "noun",
  "w_n2_0891": "adv"
};
const POS_FIX_CHECK = {
  "w_n5_0382": {
    "lv": "N5",
    "word": "あの",
    "from": "noun"
  },
  "w_n5_0550": {
    "lv": "N5",
    "word": "この",
    "from": "noun"
  },
  "w_n5_0623": {
    "lv": "N5",
    "word": "その",
    "from": "noun"
  },
  "w_n5_0694": {
    "lv": "N5",
    "word": "どの",
    "from": "noun"
  },
  "w_n5_0555": {
    "lv": "N5",
    "word": "こんな",
    "from": "noun"
  },
  "w_n5_0435": {
    "lv": "N5",
    "word": "大きな",
    "from": "noun"
  },
  "w_n5_0646": {
    "lv": "N5",
    "word": "小さな",
    "from": "noun"
  },
  "w_n5_0573": {
    "lv": "N5",
    "word": "しかし",
    "from": "noun"
  },
  "w_n5_0584": {
    "lv": "N5",
    "word": "じゃ",
    "from": "noun"
  },
  "w_n5_0619": {
    "lv": "N5",
    "word": "そうして",
    "from": "noun"
  },
  "w_n5_0675": {
    "lv": "N5",
    "word": "でも",
    "from": "noun"
  },
  "w_n5_0707": {
    "lv": "N5",
    "word": "など",
    "from": "noun"
  },
  "w_n5_0846": {
    "lv": "N5",
    "word": "より",
    "from": "noun"
  },
  "w_n5_0398": {
    "lv": "N5",
    "word": "いかが",
    "from": "adverb"
  },
  "w_n5_0289": {
    "lv": "N4",
    "word": "国際",
    "from": "na_adjective"
  },
  "w_n4_0657": {
    "lv": "N4",
    "word": "最初",
    "from": "na_adjective"
  },
  "w_n4_0829": {
    "lv": "N4",
    "word": "パート",
    "from": "na_adjective"
  },
  "w_n3_0437": {
    "lv": "N3",
    "word": "グランド",
    "from": "adj-f"
  },
  "w_n2_0891": {
    "lv": "N2",
    "word": "せめて",
    "from": "n"
  }
};
const FILL_WORD = {
  "あんな": "adj-pn",
  "そんな": "adj-pn",
  "別の": "adj-pn",
  "しかる": "adj-pn",
  "けれど": "conj",
  "すると": "conj",
  "それで": "conj",
  "だから": "conj",
  "または": "conj",
  "それに": "conj",
  "其れ共": "conj",
  "私": "pronoun",
  "私たち": "pronoun",
  "何々": "pronoun",
  "東京": "proper_noun",
  "京都": "proper_noun",
  "銀座": "proper_noun",
  "英国": "proper_noun",
  "真面目": "na_adjective",
  "色々な": "na_adjective",
  "楽な": "na_adjective",
  "嫋か": "na_adjective",
  "中腹": "na_adjective",
  "有る": "verb",
  "起こす": "verb",
  "終わる": "verb",
  "勉強する": "verb",
  "一台": "counter",
  "二台": "counter",
  "一足": "counter",
  "早く": "adverb",
  "多分": "adverb",
  "同時に": "adverb",
  "代わりに": "adverb",
  "矢鱈に": "adverb",
  "一段と": "adverb",
  "煌々と": "adverb",
  "仕方ない": "phrase",
  "気分が悪い": "phrase",
  "いっていらっしゃい": "phrase",
  "おまちください": "phrase",
  "おげんきで": "phrase",
  "ごぞんじですか": "phrase",
  "何曜日": "phrase",
  "ちゃん": "suffix",
  "はず": "noun",
  "試着": "noun",
  "読み方": "noun",
  "本屋": "noun",
  "駅前": "noun",
  "悪口": "n"
};
const MEANING_FIX = {
  "w_n3_0213": {
    "lv": "N3",
    "word": "カード",
    "from": "card, curd",
    "to": "card"
  },
  "w_n3_0436": {
    "lv": "N3",
    "word": "グラス",
    "from": "glass, grass",
    "to": "glass"
  },
  "w_n3_0437": {
    "lv": "N3",
    "word": "グランド",
    "from": "gland, grand, (electrical) ground",
    "to": "grand, (electrical) ground"
  },
  "w_n3_0704": {
    "lv": "N3",
    "word": "ジュース",
    "from": "juice, soft drink, deuce",
    "to": "juice, soft drink"
  },
  "w_n3_0954": {
    "lv": "N3",
    "word": "ダイヤ",
    "from": "dyer, diagram, (railway) schedule, diamond",
    "to": "diagram, (railway) schedule, diamond"
  },
  "w_n3_1617": {
    "lv": "N3",
    "word": "ライター",
    "from": "lighter, rider, writer",
    "to": "lighter"
  },
  "w_n3_1642": {
    "lv": "N3",
    "word": "ロケット",
    "from": "locket, rocket",
    "to": "rocket"
  },
  "w_n3_1312": {
    "lv": "N3",
    "word": "バン",
    "from": "bun, van (caravan), VAN (value-added network)",
    "to": "van (caravan), VAN (value-added network)"
  },
  "w_n3_1437": {
    "lv": "N3",
    "word": "ボール",
    "from": "ball, bowl",
    "to": "ball"
  },
  "w_n4_0855": {
    "lv": "N4",
    "word": "ビル",
    "from": "building or bill",
    "to": "building"
  },
  "w_n3_0051": {
    "lv": "N3",
    "word": "あんまり",
    "from": "not very, not much, remainder, rest",
    "to": "not very, not much"
  },
  "w_n3_0047": {
    "lv": "N3",
    "word": "案",
    "from": "plan, suffix meaning draft",
    "to": "plan"
  },
  "w_n5_0612": {
    "lv": "N5",
    "word": "せっけん",
    "from": "economy",
    "to": "soap"
  },
  "w_n2_0891": {
    "lv": "N2",
    "word": "せめて",
    "from": "offense, method of attack",
    "to": "at least"
  },
  "w_n2_1053": {
    "lv": "N2",
    "word": "チョーク",
    "from": "chock, chalk",
    "to": "chalk"
  },
  "w_n2_0566": {
    "lv": "N2",
    "word": "コレクション",
    "from": "collection, correction",
    "to": "collection"
  },
  "w_n2_1731": {
    "lv": "N2",
    "word": "ランチ",
    "from": "launch, lunch",
    "to": "lunch"
  },
  "w_n2_1458": {
    "lv": "N2",
    "word": "ブラシ",
    "from": "brushy, brush",
    "to": "brush"
  },
  "w_n2_0999": {
    "lv": "N2",
    "word": "ダム",
    "from": "dumb",
    "to": "dam"
  },
  "w_n1_1567": {
    "lv": "N1",
    "word": "ゼリー",
    "from": "jelly, Jerry",
    "to": "jelly"
  },
  "w_n1_0576": {
    "lv": "N1",
    "word": "カンニング",
    "from": "cunning, cheat",
    "to": "cheat"
  },
  "w_n1_2368": {
    "lv": "N1",
    "word": "ハンガー",
    "from": "hangar, (coat) hanger, hunger",
    "to": "(coat) hanger"
  },
  "w_n1_2466": {
    "lv": "N1",
    "word": "ファン",
    "from": "fan, fun",
    "to": "fan"
  },
  "w_n1_2561": {
    "lv": "N1",
    "word": "ペア",
    "from": "pair, pear",
    "to": "pair"
  },
  "w_n1_2632": {
    "lv": "N1",
    "word": "ホール",
    "from": "hall, hole",
    "to": "hall"
  },
  "w_n1_2987": {
    "lv": "N1",
    "word": "ランプ",
    "from": "lamp, ramp, headlight, light",
    "to": "lamp, headlight, light"
  },
  "w_n1_0775": {
    "lv": "N1",
    "word": "クラブ",
    "from": "club, crab",
    "to": "club"
  },
  "w_n1_2339": {
    "lv": "N1",
    "word": "バット",
    "from": "bat, vat",
    "to": "bat"
  },
  "w_n1_0071": {
    "lv": "N1",
    "word": "あら",
    "from": "oh, ah, saw-edged perch (Niphon spinosus)",
    "to": "oh, ah"
  },
  "w_n1_1997": {
    "lv": "N1",
    "word": "と",
    "from": "if (conjunction), promoted pawn (shogi) (abbreviation)",
    "to": "if (conjunction)"
  },
  "w_n2_0256": {
    "lv": "N2",
    "word": "拡張",
    "from": "expansion, extension, enlargement, escape (ESC)",
    "to": "expansion, extension, enlargement"
  }
};
const BN_FIX = {
  "w_n3_1617": {
    "from": "লাইটার, রাইডার, রাইটার",
    "to": "লাইটার"
  },
  "w_n3_1312": {
    "from": "ভ্যান (গাড়ি), বান (রুটি)",
    "to": "ভ্যান (গাড়ি)"
  },
  "w_n3_1437": {
    "from": "বল (খেলার), বাটি",
    "to": "বল (খেলার)"
  },
  "w_n4_0855": {
    "from": "ভবন বা বিল",
    "to": "ভবন"
  },
  "w_n3_0051": {
    "from": "খুব একটা না, তেমন না; অবশিষ্ট",
    "to": "খুব একটা না, তেমন না"
  },
  "w_n5_0612": {
    "from": "মিতব্যয়িতা / সাশ্রয়",
    "to": "সাবান"
  },
  "w_n1_2632": {
    "from": "হল, গর্ত",
    "to": "হল"
  },
  "w_n1_0775": {
    "from": "ক্লাব, কাঁকড়া",
    "to": "ক্লাব"
  }
};
const KANA_KANJI = [["N5","あさって","明後日"],["N5","あなた","貴方"],["N5","あびる","浴びる"],["N5","あまり","余り"],["N5","ある","有る"],["N5","ありがとう","有難う"],["N5","いかが","如何"],["N5","いくつ","幾つ"],["N5","いくら","幾ら"],["N5","いす","椅子"],["N5","いただきます","頂きます"],["N5","いつも","何時も"],["N5","いろいろ","色々"],["N5","おなか","お腹"],["N5","おばあさん","お祖母さん"],["N5","おはよう","お早う"],["N5","おまわりさん","お巡りさん"],["N5","おもしろい","面白い"],["N5","かかる","掛かる"],["N5","かぎ","鍵"],["N5","かける","掛ける"],["N5","かわいい","可愛い"],["N5","きれい","綺麗"],["N5","ください","下さい"],["N5","こんにちは","今日は"],["N5","こんばんは","今晩は"],["N5","ごめんなさい","御免なさい"],["N5","ごちそうさま","ご馳走様"],["N5","すぐ","直ぐ"],["N5","すぐに","直ぐに"],["N5","すみません","済みません"],["N5","せっけん","石鹸"],["N5","そば","側"],["N5","たいへん","大変"],["N5","たくさん","沢山"],["N5","たて","縦"],["N5","たばこ","煙草"],["N5","たぶん","多分"],["N5","だんだん","段々"],["N5","ちゃわん","茶碗"],["N5","ちょうど","丁度"],["N5","つける","付ける"],["N5","つまらない","詰まらない"],["N5","できる","出来る"],["N5","どう","如何"],["N5","どこ","何処"],["N5","どなた","何方"],["N5","なぜ","何故"],["N5","など","等"],["N5","なる","成る"],["N5","はく","履く"],["N5","はし","箸"],["N5","はじめまして","初めまして"],["N5","ふろ","風呂"],["N5","ほか","他"],["N5","ほんとう","本当"],["N5","まずい","不味い"],["N5","また","又"],["N5","まだ","未だ"],["N5","まっすぐ","真っ直ぐ"],["N5","みんな","皆"],["N5","よく","良く"],["N5","りっぱ","立派"],["N4","あかちゃん","赤ちゃん"],["N4","いじめる","苛める"],["N4","いただく","頂く"],["N4","いっぱい","一杯"],["N4","うかがう","伺う"],["N4","うち","家 / 内"],["N4","うまい","上手い / 美味い"],["N4","おっしゃる","仰る"],["N4","おつり","お釣り"],["N4","おもちゃ","玩具"],["N4","かっこう","格好"],["N4","かまう","構う"],["N4","くださる","下さる"],["N4","くれる","呉れる"],["N4","こと","事"],["N4","このあいだ","この間"],["N4","このごろ","この頃"],["N4","ごらんになる","ご覧になる"],["N4","さっき","先刻"],["N4","しっかり","確り"],["N4","しばらく","暫く"],["N4","じゃま","邪魔"],["N4","ずいぶん","随分"],["N4","すく","空く"],["N4","ぜひ","是非"],["N4","ぜんぜん","全然"],["N4","それほど","それ程"],["N4","たいてい","大抵"],["N4","だめ","駄目"],["N4","つき","月"],["N4","つもり","積もり"],["N4","できるだけ","出来るだけ"],["N4","とこや","床屋"],["N4","なるべく","成るべく"],["N4","におい","匂い"],["N4","ねだん","値段"],["N4","ねっしん","熱心"],["N4","のど","喉"],["N4","ひげ","髭"],["N4","ひどい","酷い"],["N4","ぶどう","葡萄"],["N4","ほど","程"],["N4","ほめる","褒める"],["N4","まじめ","真面目"],["N4","まず","先ず"],["N4","または","又は"],["N4","もし","若し"],["N4","もっとも","最も"],["N4","もうすぐ","もう直ぐ"],["N4","やっと","漸と"],["N4","やはり","矢張り"],["N4","よろしい","宜しい"],["N3","あいにく","生憎"],["N3","あと","後 / 跡"],["N3","あんまり","余り"],["N3","あらゆる","有らゆる"],["N3","いたずら","悪戯"],["N3","いち","市"],["N3","いけない","行けない"],["N3","いずれ","何れ"],["N3","いつでも","何時でも"],["N3","いらいら","苛々"],["N3","いわゆる","言わゆる"],["N3","うがい","含嗽"],["N3","おそらく","恐らく"],["N3","おまえ","お前"],["N3","おめでとう","御目出度う"],["N3","およそ","凡そ"],["N3","かなり","可成り"],["N3","かもしれない","かも知れない"],["N3","かわいそう","可哀想"],["N3","かわいらしい","可愛らしい"],["N3","これら","これ等"],["N3","しきりに","頻りに"],["N3","したがって","従って"],["N3","すてき","素敵"],["N3","すなわち","即ち"],["N3","そのうち","その内"],["N3","たとえ","例え"],["N3","たびたび","度々"],["N3","たまらない","堪らない"],["N3","ちょうだい","頂戴"],["N3","つまり","詰まり"],["N3","ところが","所が"],["N3","なお","尚"],["N3","なぜなら","何故なら"],["N3","なにも","何も"],["N3","まさに","正に"],["N3","ますます","益々"],["N3","よい","良い"],["N3","よろしく","宜しく"],["N2","あいかわらず","相変わらず"],["N2","あいまい","曖昧"],["N2","あくび","欠伸"],["N2","あたりまえ","当たり前"],["N2","あてはまる","当てはまる"],["N2","あてはめる","当てはめる"],["N2","あらすじ","粗筋"],["N2","あわただしい","慌ただしい"],["N2","あわてる","慌てる"],["N2","いちいち","一々"],["N2","いってらっしゃい","行ってらっしゃい"],["N2","いつのまにか","いつの間にか"],["N2","おおざっぱ","大雑把"],["N2","おかげさまで","お陰様で"],["N2","おさきに","お先に"],["N2","おじゃまします","お邪魔します"],["N2","おだいじに","お大事に"],["N2","おどかす","脅かす"],["N2","おとなしい","大人しい"],["N2","おまたせしました","お待たせしました"],["N2","おやすみ","お休み"],["N2","かしこまりました","畏まりました"],["N2","かわいがる","可愛がる"],["N2","くだらない","下らない"],["N2","くっつく","くっ付く"],["N2","ごくろうさま","ご苦労様"],["N2","こぼれる","零れる"],["N2","さわやか","爽やか"],["N2","しあさって","明々後日"],["N2","しっぽ","尻尾"],["N2","しぼむ","萎む"],["N2","ずうずうしい","図々しい"],["N2","すくなくとも","少なくとも"],["N2","すっぱい","酸っぱい"],["N2","すまない","済まない"],["N2","ぜひとも","是非とも"],["N2","そういえば","そう言えば"],["N2","そのうえ","その上"],["N2","そのほか","その他"],["N2","だいいち","第一"],["N2","ちぎる","千切る"],["N2","ついで","次いで / 序で"],["N2","どなる","怒鳴る"],["N2","なぐる","殴る"],["N2","なにしろ","何しろ"],["N2","なんとなく","何となく"],["N2","なんとも","何とも"],["N2","ばからしい","馬鹿らしい"],["N2","ひとまず","一先ず"],["N2","ひとりでに","独りでに"],["N2","ひゃっかじてん","百科事典"],["N2","ぶらさげる","ぶら下げる"],["N2","ほどく","解く"],["N2","みじめ","惨め"],["N2","めちゃくちゃ","滅茶苦茶"],["N2","やむをえない","やむを得ない"],["N2","よる","寄る"],["N2","ローマじ","ローマ字"],["N1","いやいや","否々"],["N1","こもる","籠もる"],["N1","とりわけ","取り分け"],["N1","なんだかんだ","何だかんだ"]];
const NEW_POS = {
  "adj-pn": "নির্দেশক (বিশেষ্যের আগে)",
  "conj": "সংযোজক",
  "prt": "অব্যয় / পার্টিকেল",
  "adj-na": "な-বিশেষণ",
  "suffix": "প্রত্যয়"
};

/* ---- Preflight: verify BEFORE any write ---- */
assert(Object.keys(POS_FIX).length === 19, "POS_FIX must be 19");
for (const [id, to] of Object.entries(POS_FIX)) {
  const hit = getById(id, POS_FIX_CHECK[id].lv), c = POS_FIX_CHECK[id];
  assert(hit && hit.w.word === c.word && LV[hit.lv] === c.lv, "POS_FIX id/word/level mismatch: " + id);
  assert(hit.w.part_of_speech === c.from, "POS_FIX current POS mismatch: " + id + " = " + hit.w.part_of_speech);
  assert(to !== c.from, "POS_FIX no-op: " + id);
}
assert(empties.length === 137, "empty POS count must be 137, got " + empties.length);
assert(JSON.stringify(emptyDist) === JSON.stringify({ N4: 126, N2: 5, N1: 6 }), "empty POS level distribution mismatch: " + JSON.stringify(emptyDist));
const fillPlan = new Map();
for (const e of empties) fillPlan.set(e.w.id, { lv: e.lv, pos: FILL_WORD[e.w.word] || "noun" });
const fillDist = {};
for (const { pos } of fillPlan.values()) fillDist[pos] = (fillDist[pos] || 0) + 1;
const EXPECTED_FILL_DIST = {
  noun: 91, conj: 7, adverb: 7, phrase: 7, na_adjective: 5, "adj-pn": 4,
  verb: 4, proper_noun: 4, pronoun: 3, counter: 3, n: 1, suffix: 1,
};
assert(JSON.stringify(Object.keys(fillDist).sort()) === JSON.stringify(Object.keys(EXPECTED_FILL_DIST).sort()), "fill POS codes mismatch: " + JSON.stringify(fillDist));
for (const k of Object.keys(EXPECTED_FILL_DIST)) assert(fillDist[k] === EXPECTED_FILL_DIST[k], "fill dist " + k + " = " + fillDist[k] + " expected " + EXPECTED_FILL_DIST[k]);

assert(Object.keys(MEANING_FIX).length === 31 && Object.keys(BN_FIX).length === 8, "meaning fix counts");
for (const [id, m] of Object.entries(MEANING_FIX)) {
  const hit = getById(id, m.lv);
  assert(hit && hit.w.word === m.word && LV[hit.lv] === m.lv, "MEANING_FIX id/word/level mismatch: " + id);
  assert(hit.w.meaning_en === m.from, "MEANING_FIX current meaning_en mismatch: " + id + " = " + hit.w.meaning_en);
  assert(m.to && m.from !== m.to, "MEANING_FIX no-op: " + id);
}
for (const [id, b] of Object.entries(BN_FIX)) {
  const hit = getById(id, MEANING_FIX[id].lv);
  assert(hit && hit.w.meaning_bn === b.from, "BN_FIX current meaning_bn mismatch: " + id + " = " + hit.w.meaning_bn);
  assert(b.to && b.from !== b.to, "BN_FIX no-op: " + id);
}
assert(KANA_KANJI.length === 216, "kana list must be 216");
const kanaTargets = new Map();
for (const [lv, word, kanji] of KANA_KANJI) {
  const hits = byLvWord.get(lv + ":" + word) || [];
  assert(hits.length === 1, "kana target not unique: " + lv + ":" + word + " (" + hits.length + ")");
  const w = hits[0];
  assert(!/[\u4e00-\u9fff\u3400-\u4dbf]/.test(w.word), "kana word contains kanji: " + word);
  assert(!("kanji_form" in w), "kanji_form already present: " + word);
  assert(!kanaTargets.has(w.id), "duplicate kana target id: " + w.id);
  kanaTargets.set(w.id, { lv, kanji });
}
const taxonomy = data.n5.taxonomy.part_of_speech;
assert(Object.keys(taxonomy).length === 10, "taxonomy POS codes must be 10");
for (const k of Object.keys(NEW_POS)) assert(!(k in taxonomy), "taxonomy already has " + k);
const indexHtml = read("index.html"), swJs = read("sw.js"), verifyBuild = read("scripts/verify-build.js");
assert((indexHtml.match(/\?v=136/g) || []).length === 8, "index.html must have 8 ?v=136");
assert(swJs.includes("kanji-dark-v136"), "sw.js missing kanji-dark-v136");
assert((verifyBuild.match(/cache136/g) || []).length === 6, "verify-build.js must have 3 cache136 checks (6 occurrences)");

/* ---- Apply (one pass) ---- */
const before = {
  posWrong: Object.keys(POS_FIX).length, posEmpty: empties.length,
  garbageEn: Object.keys(MEANING_FIX).length, dirtyBn: Object.keys(BN_FIX).length,
  kanjiForm: 0, taxonomyPos: Object.keys(taxonomy).length,
};
for (const [id, to] of Object.entries(POS_FIX)) getById(id, POS_FIX_CHECK[id].lv).w.part_of_speech = to;
for (const [id, { lv, pos }] of fillPlan) getById(id, lv).w.part_of_speech = pos;
for (const [id, m] of Object.entries(MEANING_FIX)) getById(id, m.lv).w.meaning_en = m.to;
for (const [id, b] of Object.entries(BN_FIX)) getById(id, MEANING_FIX[id].lv).w.meaning_bn = b.to;
for (const [id, { lv, kanji }] of kanaTargets) getById(id, lv).w.kanji_form = kanji;
Object.assign(taxonomy, NEW_POS);

for (const lv of LEVELS) JSON_WRITE("data/kanji_" + lv + ".json", data[lv]);

const replaceOnce = (p, from, to) => {
  const s = read(p);
  const nl = s.includes("\r\n") ? "\r\n" : "\n";
  const f = from.replace(/\n/g, nl), t = to.replace(/\n/g, nl);
  assert(s.split(f).length === 2, p + ": expected exactly 1 occurrence of " + from.slice(0, 60));
  write(p, s.replace(f, t));
};
const viewsPosAnchor = `      phrase: "বাক্যাংশ",\n    },`;
replaceOnce("js/views.js", viewsPosAnchor,
  `      phrase: "বাক্যাংশ",\n${Object.entries(NEW_POS).map(([k, v]) => "      " + JSON.stringify(k) + ': "' + v + '",').join("\n")}\n    },`);
const viewsWordAnchor = '          <span class="vocab-word">${w.ruby || escapeHtml(w.word)}</span>';
replaceOnce("js/views.js", viewsWordAnchor,
  viewsWordAnchor + '\n          ${w.kanjiForm ? `<span class="word-kanji" title="কাঞ্জি রূপ">(${escapeHtml(w.kanjiForm)})</span>` : ""}');
const buildAnchor = `    tts: item.tts || item.reading || item.word,`;
replaceOnce("scripts/build-data.js", buildAnchor,
  buildAnchor + `\n    ...(item.kanji_form ? { kanjiForm: item.kanji_form } : {}),`);

write("index.html", indexHtml.replace(/\?v=136/g, "?v=137"));
write("sw.js", swJs.replace("kanji-dark-v136", "kanji-dark-v137"));
let vb = verifyBuild;
vb = vb.replace(/cache136/g, "cache137");
vb = vb.replace(/\?v=136/g, "?v=137").replace(/\?v=135/g, "?v=136");
vb = vb.replace(/kanji-dark-v136/g, "kanji-dark-v137").replace(/kanji-dark-v135/g, "kanji-dark-v136");
write("scripts/verify-build.js", vb);

/* ---- Postflight counts ---- */
const after = {
  posWrong: 0, posEmpty: 0, garbageEn: 0, dirtyBn: 0, kanjiForm: 0,
  taxonomyPos: Object.keys(data.n5.taxonomy.part_of_speech).length,
};
for (const lv of LEVELS) for (const w of data[lv].vocabulary) {
  if (!(w.part_of_speech || "").trim()) after.posEmpty++;
  if ("kanji_form" in w) after.kanjiForm++;
}
for (const id of Object.keys(POS_FIX)) {
  const w = getById(id, POS_FIX_CHECK[id].lv).w;
  if (w.part_of_speech === POS_FIX_CHECK[id].from) after.posWrong++;
}
for (const [id, m] of Object.entries(MEANING_FIX)) if (getById(id, m.lv).w.meaning_en === m.from) after.garbageEn++;
for (const [id, b] of Object.entries(BN_FIX)) if (getById(id, MEANING_FIX[id].lv).w.meaning_bn === b.from) after.dirtyBn++;
assert(after.posWrong === 0 && after.posEmpty === 0 && after.garbageEn === 0 && after.dirtyBn === 0, "postflight mismatch");
assert(after.kanjiForm === 216, "postflight kanji_form count must be 216");
assert(after.taxonomyPos === 15, "postflight taxonomy POS count must be 15");
console.log("STEP28 APPLIED", JSON.stringify({ before, after, fillDist, emptyDist }));

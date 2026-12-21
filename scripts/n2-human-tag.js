// KanjiTomo — N2 মানব-যাচাই ধাপ: মালিকের নিশ্চিত করা ৮৯ বাক্যের পড়া বসানো
// (মালিক-তালিকা 2026-12-21)। ওকুরিগানা ট্যাগের বাইরে (applyRuby নিয়ম)।
// প্রতিটা পড়া মালিক-দেওয়া (উৎস O); বাক্যের জোড়া একই পড়া পাবে।
// এছাড়া N3-এর ৩টা hex-rt ফিক্স (মালিক-অনুমোদিত): 前=まえ, 妻=つま, 前=まえ।
// Run: node scripts/n2-human-tag.js
'use strict';
const fs = require('fs');
const path = require('path');
const { applyRuby } = require('./lib-n3-ruby');

const ROOT = path.resolve(__dirname, '..');

// মালিকের তালিকা (verbatim) — [word, reading] প্রতি বাক্যে
const OWNER_PLANS = {
  k_n2_0004_s2: [['県','けん']],
  k_n2_0010_s2: [['巡回中','じゅんかいちゅう']],
  k_n2_0013_s1: [['昔','むかし']],
  k_n2_0015_s2: [['僕','ぼく'],['数人','すうにん'],['伊豆半島','いずはんとう'],['歩','ある'],['一周','いっしゅう']],
  k_n2_0018_s2: [['彼','かれ'],['横','よこ']],
  k_n2_0019_s1: [['数年','すうねん']],
  k_n2_0021_s1: [['品','ひん']],
  k_n2_0021_s2: [['品','ひん']],
  k_n2_0024_s2: [['彼','かれ'],['虐待','ぎゃくたい'],['会','かい'],['入','はい']],
  k_n2_0030_s2: [['私','わたし'],['手荷物','てにもつ'],['中','ちゅう']],
  k_n2_0035_s2: [['江戸','えど'],['刀','かたな'],['本','ほん'],['刺','さ']],
  k_n2_0037_s1: [['車','くるま']],
  k_n2_0039_s1: [['追','お']],
  k_n2_0043_s1: [['圏','けん'],['事','こと']],
  k_n2_0050_s1: [['私','わたし'],['中','ちゅう']],
  k_n2_0050_s2: [['湖','みずうみ']],
  k_n2_0060_s1: [['私達','わたしたち'],['二本','にほん'],['柱','はしら'],['間','あいだ'],['張','は']],
  k_n2_0064_s1: [['初期','しょき']],
  k_n2_0077_s1: [['求','もと'],['方','かた']],
  k_n2_0081_s2: [['氏','し'],['持','も']],
  k_n2_0083_s1: [['行方','ゆくえ'],['捜','さが']],
  k_n2_0083_s2: [['鍵','かぎ'],['机','つくえ'],['中','なか'],['捜','さが']],
  k_n2_0085_s1: [['私','わたし'],['年収','ねんしゅう'],['万円','まんえん'],['超','こ']],
  k_n2_0085_s2: [['超','こ']],
  k_n2_0086_s2: [['川','かわ']],
  k_n2_0088_s1: [['私達','わたしたち']],
  k_n2_0090_s1: [['日','ひ'],['後','ご']],
  k_n2_0095_s1: [['来','き']],
  k_n2_0097_s1: [['言','い']],
  k_n2_0104_s1: [['船','ふね'],['通','とお']],
  k_n2_0107_s1: [['一握','ひとにぎ'],['取','と']],
  k_n2_0113_s2: [['社員達','しゃいんたち'],['予告','よこく'],['解雇','かいこ']],
  k_n2_0114_s2: [['私','わたし'],['気','き']],
  k_n2_0119_s1: [['心','こころ'],['人','ひと']],
  k_n2_0119_s2: [['水','みず'],['清','きよ'],['魚','うお'],['住','す']],
  k_n2_0131_s1: [['彼','かれ'],['他','ほか'],['出','だ']],
  k_n2_0131_s2: [['小笠原諸島','おがさわらしょとう'],['入','はい']],
  k_n2_0133_s1: [['性','せい']],
  k_n2_0136_s1: [['固','かた']],
  k_n2_0140_s1: [['皆既日食','かいきにっしょく']],
  k_n2_0140_s2: [['銀河系','ぎんがけい'],['波長','はちょう']],
  k_n2_0142_s2: [['厚','あつ'],['私','わたし'],['出','で'],['行','い'],['言','い']],
  k_n2_0148_s2: [['皆','みな'],['話','はな']],
  k_n2_0153_s1: [['彼','かれ'],['職','しょく']],
  k_n2_0162_s2: [['入札','にゅうさつ']],
  k_n2_0173_s1: [['春','はる']],
  k_n2_0176_s1: [['書','しょ']],
  k_n2_0178_s1: [['私','わたし'],['家','いえ']],
  k_n2_0184_s1: [['種','しゅ'],['広','ひろ']],
  k_n2_0195_s2: [['得','え'],['彼','かれ']],
  k_n2_0204_s2: [['行','い']],
  k_n2_0221_s1: [['光','ひかり'],['中','なか'],['彼','かれ'],['顔','かお'],['見','み']],
  k_n2_0229_s1: [['君','きみ']],
  k_n2_0229_s2: [['子','こ'],['心','こころ'],['持','も']],
  k_n2_0237_s1: [['島','しま'],['人','ひと'],['住','す']],
  k_n2_0244_s1: [['欠','か']],
  k_n2_0245_s2: [['彼','かれ'],['編','へん'],['中','ちゅう']],
  k_n2_0247_s1: [['春田','はるた'],['見','み'],['披露目','ひろめ']],
  k_n2_0247_s2: [['楽','たの']],
  k_n2_0264_s1: [['食塩水','しょくえんすい'],['方','かた']],
  k_n2_0266_s2: [['私達','わたしたち']],
  k_n2_0271_s1: [['一晩','ひとばん']],
  k_n2_0289_s1: [['支部','しぶ'],['属','ぞく']],
  k_n2_0301_s1: [['私達','わたしたち'],['通','つう']],
  k_n2_0314_s1: [['不届','ふとど'],['野郎','やろう'],['顔','かお'],['拝','おが']],
  k_n2_0341_s2: [['粉','こ']],
  k_n2_0345_s1: [['粒','つぶ'],['涙','なみだ']],
  k_n2_0354_s1: [['私','わたし'],['父','ちち'],['青','あお'],['持','も']],
  k_n2_0358_s2: [['店','みせ'],['釜','かま'],['絶品','ぜっぴん']],
  k_n2_0359_s1: [['風通','かぜとお'],['良','よ']],
  k_n2_0361_s1: [['私','わたし'],['手','て'],['貝','かい']],
  k_n2_0368_s1: [['家','いえ']],
  k_n2_0371_s1: [['気密性','きみつせい'],['窓','まど']],
  k_n2_0374_s1: [['彼','かれ'],['丼','どんぶり']],
  k_n2_0376_s2: [['餅','もち'],['餅屋','もちや']],
  k_n2_0377_s2: [['本','ほん']],
  k_n2_0380_s1: [['山','やま'],['麓','ふもと'],['日','ひ'],['登','のぼ']],
  k_n2_0381_s1: [['六歳','ろくさい']],
  k_n2_0392_s1: [['彼','かれ'],['平然','へいぜん'],['取引','とりひき']],
  k_n2_0392_s2: [['彼','かれ'],['私','わたし']],
  k_n2_0393_s1: [['便','びん'],['打','う'],['出','だ']],
  k_n2_0395_s1: [['私','わたし'],['肘','ひじ'],['押','お']],
  k_n2_0396_s1: [['彼','かれ'],['賞賛','しょうさん']],
  k_n2_0396_s2: [['論者','ろんしゃ'],['思','おも']],
  k_n2_0398_s1: [['歯','は'],['空','あ']],
};

// একই বাক্যের জোড়া — এক প্ল্যান দুই id-তে
const DUP_PAIRS = [
  ['k_n2_0037_s2', 'k_n2_0004_s2'],
  ['k_n2_0052_s1', 'k_n2_0021_s1'],
  ['k_n2_0052_s2', 'k_n2_0021_s2'],
  ['k_n2_0266_s1', 'k_n2_0247_s1'],
];

// N3 hex-rt ফিক্স (মালিক-অনুমোদিত প্রস্তাব)
const N3_FIX = [
  { file: 'kanji_n3.json', id: 'k_n3_0029_s1', from: '<ruby>前<rt>#1392580</rt></ruby>', to: '<ruby>前<rt>まえ</rt></ruby>' },
  { file: 'kanji_n3.json', id: 'k_n3_0078_s2', from: '<ruby>妻<rt>#1294330</rt></ruby>', to: '<ruby>妻<rt>つま</rt></ruby>' },
  { file: 'kanji_n3.json', id: 'k_n3_0279_s1', from: '<ruby>前<rt>#1392580</rt></ruby>', to: '<ruby>前<rt>まえ</rt></ruby>' },
];

const n2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_n2.json'), 'utf8'));
const byId = new Map();
for (const k of n2.kanji) for (const ex of k.examples || []) byId.set(ex.id, { ex, k });

const report = [], failed = [];
let done = 0;

// প্ল্যান কার্যকর করার ফাংশন
function runPlan(id, plan) {
  const hit = byId.get(id);
  if (!hit) { failed.push({ id, reason: 'not found' }); return false; }
  const ex = hit.ex;
  const base = ex.japanese_ruby && ex.japanese_ruby.includes('<ruby>') ? ex.japanese_ruby : ex.japanese;
  try {
    const { out, used } = applyRuby(base, plan);
    ex.japanese_ruby = out;
    done++;
    report.push({ id, char: hit.k.character, src: 'O(মালিক)', ruby: used.join(' | '), final: out });
    return true;
  } catch (e) {
    failed.push({ id, reason: e.message.slice(0, 200), plan });
    return false;
  }
}

for (const [id, plan] of Object.entries(OWNER_PLANS)) runPlan(id, plan);
for (const [dup, orig] of DUP_PAIRS) runPlan(dup, OWNER_PLANS[orig]);

// N3 hex ফিক্স
const n3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'kanji_n3.json'), 'utf8'));
let n3Fixed = 0;
for (const k of n3.kanji) for (const ex of k.examples || []) {
  const f = N3_FIX.find(x => x.id === ex.id);
  if (!f) continue;
  const r = ex.japanese_ruby || '';
  if (!r.includes(f.from)) { failed.push({ id: ex.id, reason: 'N3 hex pattern not found' }); continue; }
  ex.japanese_ruby = r.split(f.from).join(f.to);
  n3Fixed++;
  report.push({ id: ex.id, char: k.character, src: 'O(মালিক-অনুমোদিত)', ruby: f.from + ' → ' + f.to });
}

fs.writeFileSync(path.join(ROOT, 'data', 'kanji_n2.json'), JSON.stringify(n2, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, 'data', 'kanji_n3.json'), JSON.stringify(n3, null, 1) + '\n');
fs.writeFileSync(path.join(ROOT, 'n2-human-tag-report.json'), JSON.stringify({ done: report, failed }, null, 1));

console.log('N2 tagged:', done, '/', OWNER_PLANS.length + DUP_PAIRS.length, '| N3 hex fixed:', n3Fixed, '/ 3 | failed:', failed.length);
for (const f of failed) console.log('FAILED:', f.id, '—', f.reason);

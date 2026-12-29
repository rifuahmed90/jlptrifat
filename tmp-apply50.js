// tmp-apply50.js — hand-written ruby for work-list items 1..50 (all "plain", no reading field)
// Ground truth: standard kanji readings. Self-check: stripped ruby must equal japanese.
const fs = require('fs');
const file = 'data/kanji_n1.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = Array.isArray(json) ? json : (json.kanji || json.entries || Object.values(json));

const RUBIES = {
  'k_n1_0002_s1': '<ruby>天皇<rt>てんのう</rt></ruby>は<ruby>国民<rt>こくみん</rt></ruby>の<ruby>統合<rt>とうごう</rt></ruby>の<ruby>象徴<rt>しょうちょう</rt></ruby>である。',
  'k_n1_0006_s1': 'その<ruby>彫刻家<rt>ちょうこくか</rt></ruby>はルネサンス<ruby>派<rt>は</rt></ruby>に<ruby>属<rt>ぞく</rt></ruby>する。',
  'k_n1_0006_s2': '彼は<ruby>福田<rt>ふくだ</rt></ruby><ruby>派<rt>は</rt></ruby>に<ruby>属<rt>ぞく</rt></ruby>していました。',
  'k_n1_0009_s1': 'シンガポールの<ruby>中央基金<rt>ちゅうおうききん</rt></ruby>は<ruby>年金<rt>ねんきん</rt></ruby>を<ruby>支給<rt>しきゅう</rt></ruby>する。',
  'k_n1_0012_s1': 'その<ruby>県知事<rt>けんちじ</rt></ruby>は７月の<ruby>選挙<rt>せんきょ</rt></ruby>で<ruby>勝利<rt>しょうり</rt></ruby>をおさめました。',
  'k_n1_0013_s2': '<ruby>大地震<rt>だいじしん</rt></ruby>の<ruby>発生<rt>はっせい</rt></ruby>から、<ruby>応急対策<rt>おうきゅうたいさく</rt></ruby>の<ruby>収束<rt>しゅうそく</rt></ruby>までの<ruby>避難<rt>ひなん</rt></ruby>の流れです。',
  'k_n1_0015_s2': '<ruby>懲役<rt>ちょうえき</rt></ruby>２年の<ruby>判決<rt>はんけつ</rt></ruby>に<ruby>地方検事<rt>ちほうけんじ</rt></ruby>は<ruby>不満<rt>ふまん</rt></ruby>だった。',
  'k_n1_0019_s1': 'しかし、あなた方は私たちの<ruby>証<rt>あかし</rt></ruby>を受け入れません。',
  'k_n1_0021_s1': '<ruby>教育施設<rt>きょういくしせつ</rt></ruby>を<ruby>拡充<rt>かくじゅう</rt></ruby>する金をもっと多くと望んでいる。',
  'k_n1_0023_s1': '<ruby>来年<rt>らいねん</rt></ruby>から<ruby>日本<rt>にほん</rt></ruby>では<ruby>介護保険制度<rt>かいごほけんせいど</rt></ruby>が始まるね。',
  'k_n1_0023_s2': '彼らは手の空いた<ruby>時間<rt>じかん</rt></ruby>の<ruby>一部<rt>いちぶ</rt></ruby>を<ruby>病人<rt>びょうじん</rt></ruby>の<ruby>介護<rt>かいご</rt></ruby>にあてている。',
  'k_n1_0024_s1': 'その<ruby>事件<rt>じけん</rt></ruby>の<ruby>進展<rt>しんてん</rt></ruby>について<ruby>逐一<rt>ちくいち</rt></ruby>知らせてください。',
  'k_n1_0026_s1': '月は<ruby>鮮<rt>あざ</rt></ruby>やかに<ruby>輝<rt>かがや</rt></ruby>いていた。',
  'k_n1_0027_s1': '彼は<ruby>衛生監視員<rt>えいせいかんしいん</rt></ruby>である。',
  'k_n1_0028_s1': 'ＥＣ<ruby>諸国<rt>しょこく</rt></ruby>は<ruby>新た<rt>あらた</rt></ruby>な<ruby>安全保障条約<rt>あんぜんほしょうじょうやく</rt></ruby>を<ruby>検討中<rt>けんとうちゅう</rt></ruby>です。',
  'k_n1_0029_s1': 'きつつきは、長く<ruby>尖<rt>とが</rt></ruby>ったくちばしで、木の<ruby>幹<rt>みき</rt></ruby>をつついて、<ruby>中<rt>なか</rt></ruby>にいる<ruby>虫<rt>むし</rt></ruby>を食べます。',
  'k_n1_0033_s1': '彼は<ruby>衛生監視員<rt>えいせいかんしいん</rt></ruby>である。',
  'k_n1_0035_s1': '彼は<ruby>衛生監視員<rt>えいせいかんしいん</rt></ruby>である。',
  'k_n1_0037_s1': 'その問題は<ruby>審議中<rt>しんぎちゅう</rt></ruby>です。',
  'k_n1_0040_s2': '私の父は今、<ruby>株式取引<rt>かぶしきとりひき</rt></ruby>にとても<ruby>夢中<rt>むちゅう</rt></ruby>になっている。',
  'k_n1_0045_s1': 'その<ruby>劇<rt>げき</rt></ruby>は<ruby>好評<rt>こうひょう</rt></ruby>を<ruby>得<rt>え</rt></ruby>た。',
  'k_n1_0052_s1': 'その<ruby>別荘<rt>べっそう</rt></ruby>は<ruby>清潔<rt>せいけつ</rt></ruby>で<ruby>整然<rt>せいぜん</rt></ruby>としていた。',
  'k_n1_0052_s2': '彼らはいすを<ruby>集<rt>あつ</rt></ruby>めて<ruby>整然<rt>せいぜん</rt></ruby>と<ruby>列<rt>れつ</rt></ruby>に<ruby>並<rt>なら</rt></ruby>べた。',
  'k_n1_0054_s1': 'これらの<ruby>箱<rt>はこ</rt></ruby>はプラスチック<ruby>製<rt>せい</rt></ruby>です。',
  'k_n1_0054_s2': '<ruby>何社製<rt>なんしゃせい</rt></ruby>のコンピューターをお使いですか。',
  'k_n1_0055_s1': '<ruby>議案<rt>ぎあん</rt></ruby>は１０<ruby>票<rt>ひょう</rt></ruby>の<ruby>小差<rt>しょうさ</rt></ruby>で<ruby>通過<rt>つうか</rt></ruby>した。',
  'k_n1_0055_s2': '彼は<ruby>双方<rt>そうほう</rt></ruby>の<ruby>候補者<rt>こうほしゃ</rt></ruby>から<ruby>票<rt>ひょう</rt></ruby>を<ruby>奪<rt>うば</rt></ruby>った。',
  'k_n1_0059_s1': '<ruby>法案通過<rt>ほうあんつうか</rt></ruby>を<ruby>推進<rt>すいしん</rt></ruby>しているロビイストは、<ruby>運動資金<rt>うんどうしきん</rt></ruby>に<ruby>賄賂<rt>わいろ</rt></ruby>の金をまぎれこませました。',
  'k_n1_0060_s1': '彼は私の<ruby>要請<rt>ようせい</rt></ruby>については何も<ruby>言<rt>い</rt></ruby>わなかった。',
  'k_n1_0061_s1': '彼は<ruby>将来国家<rt>しょうらいこっか</rt></ruby>の<ruby>棟梁<rt>とうりょう</rt></ruby>たるべき<ruby>器<rt>うつわ</rt></ruby>だ。',
  'k_n1_0062_s1': '彼は<ruby>法学修士<rt>ほうがくしゅうし</rt></ruby>の<ruby>学位<rt>がくい</rt></ruby>を<ruby>得<rt>え</rt></ruby>た。',
  'k_n1_0064_s1': '彼は<ruby>来客攻<rt>らいきゃくぜ</rt></ruby>めにあった。',
  'k_n1_0068_s1': '彼らは<ruby>一連<rt>いちれん</rt></ruby>の<ruby>音楽会<rt>おんがくかい</rt></ruby>を<ruby>開催<rt>かいさい</rt></ruby>した。',
  'k_n1_0074_s2': '彼女はアメリカ<ruby>系<rt>けい</rt></ruby>である。',
  'k_n1_0077_s2': '彼女の４人の<ruby>姉妹<rt>しまい</rt></ruby>のうち１人は<ruby>他界<rt>かかい</rt></ruby>したが、ほかは<ruby>健在<rt>けんざい</rt></ruby>だ。',
  'k_n1_0078_s1': '<ruby>戦争<rt>せんそう</rt></ruby>の<ruby>直前<rt>ちょくぜん</rt></ruby>、<ruby>日本<rt>にほん</rt></ruby>がフランスと<ruby>同盟<rt>どうめい</rt></ruby>を<ruby>結<rt>むす</rt></ruby>びました。',
  'k_n1_0080_s1': 'バグ<ruby>改修<rt>かいしゅう</rt></ruby>、終わりました。',
  'k_n1_0080_s2': 'このバグを<ruby>改修<rt>かいしゅう</rt></ruby>してます。',
  'k_n1_0082_s1': '目の細かい<ruby>織<rt>お</rt></ruby>りのカーペットが<ruby>一般<rt>いっぱん</rt></ruby>的には<ruby>価値<rt>かち</rt></ruby>が<ruby>高<rt>たか</rt></ruby>い。',
  'k_n1_0083_s2': '<ruby>科学者<rt>かがくしゃ</rt></ruby>たちはエイズ・ウイルスの<ruby>拡散<rt>かくさん</rt></ruby>をくい止めようと<ruby>戦<rt>たたか</rt></ruby>っています。',
  'k_n1_0085_s1': '<ruby>政府<rt>せいふ</rt></ruby>は<ruby>工業<rt>こうぎょう</rt></ruby>の<ruby>振興計画<rt>しんこうけいかく</rt></ruby>を開始した。',
  'k_n1_0085_s2': '<ruby>政府<rt>せいふ</rt></ruby>は<ruby>国内産業振興<rt>こくないさんぎょうしんこう</rt></ruby>の<ruby>方策<rt>ほうさく</rt></ruby>を<ruby>講<rt>こう</rt></ruby>じた。',
  'k_n1_0087_s1': '僕も<ruby>学生<rt>がくせい</rt></ruby>の時はよく<ruby>就業<rt>しゅうぎょう</rt></ruby>をサボったよ。',
  'k_n1_0090_s1': '彼は<ruby>群衆<rt>ぐんしゅう</rt></ruby>に向かって<ruby>厳<rt>おごそ</rt></ruby>かに<ruby>語<rt>かた</rt></ruby>りかけた。',
  'k_n1_0090_s2': '彼らは<ruby>船長<rt>せんちょう</rt></ruby>の<ruby>命令<rt>めいれい</rt></ruby>を<ruby>厳密<rt>げんみつ</rt></ruby>に<ruby>実行<rt>じっこう</rt></ruby>した。',
  'k_n1_0091_s1': '<ruby>繊維産業<rt>せんいさんぎょう</rt></ruby>をとりまく<ruby>状況<rt>じょうきょう</rt></ruby>は<ruby>変化<rt>へんか</rt></ruby>した。',
  'k_n1_0091_s2': '<ruby>繊維<rt>せんい</rt></ruby>ニュースは<ruby>繊維産業関係者<rt>せんいさんぎょうかんけいしゃ</rt></ruby>に<ruby>愛読者<rt>あいどくしゃ</rt></ruby>が多い。',
  'k_n1_0092_s1': '私たちは<ruby>浜<rt>はま</rt></ruby>へ<ruby>泳<rt>およ</rt></ruby>ぎに行った。',
  'k_n1_0093_s1': '新しい<ruby>遺跡<rt>いせき</rt></ruby>で<ruby>未発掘<rt>みはっくつ</rt></ruby>はいくつだったのですか。',
  'k_n1_0096_s1': '<ruby>芝刈り機<rt>しばかりき</rt></ruby>が<ruby>簡素<rt>かんそ</rt></ruby>な作りの<ruby>荷車<rt>にぐるま</rt></ruby>に積んである。',
};

const byId = new Map();
list.forEach(item => (item.examples || []).forEach(ex => byId.set(ex.id, ex)));

let applied = 0, missing = [], mismatch = [];
for (const [id, ruby] of Object.entries(RUBIES)) {
  const ex = byId.get(id);
  if (!ex) { missing.push(id); continue; }
  const stripped = ruby.replace(/<rt>[^<]*<\/rt>/g, '').replace(/<\/?ruby>/g, '');
  if (stripped !== ex.japanese) { mismatch.push({ id, stripped, j: ex.japanese }); continue; }
  ex.japanese_ruby = ruby;
  applied++;
}

console.log('applied:', applied, '/', Object.keys(RUBIES).length);
if (missing.length) console.log('MISSING ids:', missing);
if (mismatch.length) {
  console.log('MISMATCH (stripped != japanese):');
  mismatch.forEach(m => console.log(m.id, JSON.stringify(m.stripped), '!=', JSON.stringify(m.j)));
  process.exit(1);
}
fs.writeFileSync(file, JSON.stringify(json, null, 2), 'utf8');
console.log('written to', file);

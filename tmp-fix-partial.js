// Fix 39 partial-tagged rubies (tag remaining kanji) + 3 human-check + 2 name entries
const fs = require('fs');
const path = 'data/kanji_n1.json';
const raw = fs.readFileSync(path, 'utf8');
const data = JSON.parse(raw);

const fixes = {
  'k_n1_0006_s2': '彼は<ruby>福田<rt>ふくだ</rt></ruby><ruby>派<rt>は</rt></ruby>に<ruby>属<rt>ぞく</rt></ruby>していました。',
  'k_n1_0012_s1': 'その<ruby>県知事<rt>けんちじ</rt></ruby>は７<ruby>月<rt>がつ</rt></ruby>の<ruby>選挙<rt>せんきょ</rt></ruby>で<ruby>勝利<rt>しょうり</rt></ruby>をおさめました。',
  'k_n1_0013_s2': '<ruby>大地震<rt>だいじしん</rt></ruby>の<ruby>発生<rt>はっせい</rt></ruby>から、<ruby>応急<rt>おうきゅう</rt></ruby><ruby>対策<rt>たいさく</rt></ruby>の<ruby>収束<rt>しゅうそく</rt></ruby>までの<ruby>避難<rt>ひなん</rt></ruby>の<ruby>流<rt>なが</rt></ruby>れです。',
  'k_n1_0015_s2': '<ruby>懲役<rt>ちょうえき</rt></ruby>２<ruby>年<rt>ねん</rt></ruby>の<ruby>判決<rt>はんけつ</rt></ruby>に<ruby>地方<rt>ちほう</rt></ruby><ruby>検事<rt>けんじ</rt></ruby>は<ruby>不満<rt>ふまん</rt></ruby>だった。',
  'k_n1_0019_s1': 'しかし、あなた<ruby>方<rt>がた</rt></ruby>は<ruby>私<rt>わたし</rt></ruby>たちの<ruby>証<rt>あかし</rt></ruby>を<ruby>受<rt>う</rt></ruby>け<ruby>入<rt>い</rt></ruby>れません。',
  'k_n1_0021_s1': '<ruby>教育<rt>きょういく</rt></ruby><ruby>施設<rt>しせつ</rt></ruby>を<ruby>拡充<rt>かくじゅう</rt></ruby>する<ruby>金<rt>かね</rt></ruby>をもっと<ruby>多<rt>おお</rt></ruby>くと<ruby>望<rt>のぞ</rt></ruby>んでいる。',
  'k_n1_0023_s1': '<ruby>来年<rt>らいねん</rt></ruby>から<ruby>日本<rt>にほん</rt></ruby>では<ruby>介護<rt>かいご</rt></ruby><ruby>保険<rt>ほけん</rt></ruby><ruby>制度<rt>せいど</rt></ruby>が<ruby>始<rt>はじ</rt></ruby>まるね。',
  'k_n1_0023_s2': '<ruby>彼<rt>かれ</rt></ruby>らは<ruby>手<rt>て</rt></ruby>の<ruby>空<rt>あ</rt></ruby>いた<ruby>時間<rt>じかん</rt></ruby>の<ruby>一部<rt>いちぶ</rt></ruby>を<ruby>病人<rt>びょうにん</rt></ruby>の<ruby>介護<rt>かいご</rt></ruby>にあてている。',
  'k_n1_0024_s1': 'その<ruby>事件<rt>じけん</rt></ruby>の<ruby>進展<rt>しんてん</rt></ruby>について<ruby>逐一<rt>ちくいち</rt></ruby><ruby>知<rt>し</rt></ruby>らせてください。',
  'k_n1_0026_s1': '<ruby>月<rt>つき</rt></ruby>は<ruby>鮮<rt>あざ</rt></ruby>やかに<ruby>輝<rt>かがや</rt></ruby>いていた。',
  'k_n1_0027_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>衛生<rt>えいせい</rt></ruby><ruby>監視<rt>かんし</rt></ruby><ruby>員<rt>いん</rt></ruby>である。',
  'k_n1_0029_s1': 'きつつきは、<ruby>長<rt>なが</rt></ruby>く<ruby>尖<rt>とが</rt></ruby>ったくちばしで、<ruby>木<rt>き</rt></ruby>の<ruby>幹<rt>みき</rt></ruby>をつついて、<ruby>中<rt>なか</rt></ruby>にいる<ruby>虫<rt>むし</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。',
  'k_n1_0033_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>衛生<rt>えいせい</rt></ruby><ruby>監視<rt>かんし</rt></ruby><ruby>員<rt>いん</rt></ruby>である。',
  'k_n1_0035_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>衛生<rt>えいせい</rt></ruby><ruby>監視<rt>かんし</rt></ruby><ruby>員<rt>いん</rt></ruby>である。',
  'k_n1_0037_s1': 'その<ruby>問題<rt>もんだい</rt></ruby>は<ruby>審議<rt>しんぎ</rt></ruby><ruby>中<rt>ちゅう</rt></ruby>です。',
  'k_n1_0040_s2': '<ruby>私<rt>わたし</rt></ruby>の<ruby>父<rt>ちち</rt></ruby>は<ruby>今<rt>いま</rt></ruby>、<ruby>株式<rt>かぶしき</rt></ruby><ruby>取引<rt>とりひき</rt></ruby>にとても<ruby>夢中<rt>むちゅう</rt></ruby>になっている。',
  'k_n1_0052_s2': '<ruby>彼<rt>かれ</rt></ruby>らはいすを<ruby>集<rt>あつ</rt></ruby>めて<ruby>整然<rt>せいぜん</rt></ruby>と<ruby>列<rt>れつ</rt></ruby>に<ruby>並<rt>なら</rt></ruby>べた。',
  'k_n1_0054_s2': '<ruby>何社<rt>なんしゃ</rt></ruby><ruby>製<rt>せい</rt></ruby>のコンピューターをお<ruby>使<rt>つか</rt></ruby>いですか。',
  'k_n1_0055_s2': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>双方<rt>そうほう</rt></ruby>の<ruby>候補者<rt>こうほしゃ</rt></ruby>から<ruby>票<rt>ひょう</rt></ruby>を<ruby>奪<rt>うば</rt></ruby>った。',
  'k_n1_0059_s1': '<ruby>法案<rt>ほうあん</rt></ruby><ruby>通過<rt>つうか</rt></ruby>を<ruby>推進<rt>すいしん</rt></ruby>しているロビイストは、<ruby>運動<rt>うんどう</rt></ruby><ruby>資金<rt>しきん</rt></ruby>に<ruby>賄賂<rt>わいろ</rt></ruby>の<ruby>金<rt>かね</rt></ruby>をまぎれこませました。',
  'k_n1_0060_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>私<rt>わたし</rt></ruby>の<ruby>要請<rt>ようせい</rt></ruby>については<ruby>何<rt>なに</rt></ruby>も<ruby>言<rt>い</rt></ruby>わなかった。',
  'k_n1_0061_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>将来<rt>しょうらい</rt></ruby><ruby>国家<rt>こっか</rt></ruby>の<ruby>棟梁<rt>とうりょう</rt></ruby>たるべき<ruby>器<rt>うつわ</rt></ruby>だ。',
  'k_n1_0062_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>法学<rt>ほうがく</rt></ruby><ruby>修士<rt>しゅうし</rt></ruby>の<ruby>学位<rt>がくい</rt></ruby>を<ruby>得<rt>え</rt></ruby>た。',
  'k_n1_0064_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>来客<rt>らいきゃく</rt></ruby><ruby>攻<rt>ぜ</rt></ruby>めにあった。',
  'k_n1_0068_s1': '<ruby>彼<rt>かれ</rt></ruby>らは<ruby>一連<rt>いちれん</rt></ruby>の<ruby>音楽<rt>おんがく</rt></ruby><ruby>会<rt>かい</rt></ruby>を<ruby>開催<rt>かいさい</rt></ruby>した。',
  'k_n1_0074_s2': '<ruby>彼女<rt>かのじょ</rt></ruby>はアメリカ<ruby>系<rt>けい</rt></ruby>である。',
  'k_n1_0077_s2': '<ruby>彼女<rt>かのじょ</rt></ruby>の４<ruby>人<rt>にん</rt></ruby>の<ruby>姉妹<rt>しまい</rt></ruby>のうち１<ruby>人<rt>にん</rt></ruby>は<ruby>他界<rt>たかい</rt></ruby>したが、ほかは<ruby>健在<rt>けんざい</rt></ruby>だ。',
  'k_n1_0080_s1': 'バグ<ruby>改修<rt>かいしゅう</rt></ruby>、<ruby>終<rt>お</rt></ruby>わりました。',
  'k_n1_0082_s1': '<ruby>目<rt>め</rt></ruby>の<ruby>細<rt>こま</rt></ruby>かい<ruby>織<rt>お</rt></ruby>りのカーペットが<ruby>一般<rt>いっぱん</rt></ruby>的には<ruby>価値<rt>かち</rt></ruby>が<ruby>高<rt>たか</rt></ruby>い。',
  'k_n1_0083_s2': '<ruby>科学者<rt>かがくしゃ</rt></ruby>たちはエイズ・ウイルスの<ruby>拡散<rt>かくさん</rt></ruby>をくい<ruby>止<rt>と</rt></ruby>めようと<ruby>戦<rt>たたか</rt></ruby>っています。',
  'k_n1_0085_s1': '<ruby>政府<rt>せいふ</rt></ruby>は<ruby>工業<rt>こうぎょう</rt></ruby>の<ruby>振興<rt>しんこう</rt></ruby><ruby>計画<rt>けいかく</rt></ruby>を<ruby>開始<rt>かいし</rt></ruby>した。',
  'k_n1_0087_s1': '<ruby>僕<rt>ぼく</rt></ruby>も<ruby>学生<rt>がくせい</rt></ruby>の<ruby>時<rt>とき</rt></ruby>はよく<ruby>就業<rt>しゅうぎょう</rt></ruby>をサボったよ。',
  'k_n1_0090_s1': '<ruby>彼<rt>かれ</rt></ruby>は<ruby>群衆<rt>ぐんしゅう</rt></ruby>に<ruby>向<rt>む</rt></ruby>かって<ruby>厳<rt>おごそ</rt></ruby>かに<ruby>語<rt>かた</rt></ruby>りかけた。',
  'k_n1_0090_s2': '<ruby>彼<rt>かれ</rt></ruby>らは<ruby>船長<rt>せんちょう</rt></ruby>の<ruby>命令<rt>めいれい</rt></ruby>を<ruby>厳密<rt>げんみつ</rt></ruby>に<ruby>実行<rt>じっこう</rt></ruby>した。',
  'k_n1_0091_s2': '<ruby>繊維<rt>せんい</rt></ruby>ニュースは<ruby>繊維<rt>せんい</rt></ruby><ruby>産業<rt>さんぎょう</rt></ruby><ruby>関係者<rt>かんけいしゃ</rt></ruby>に<ruby>愛読者<rt>あいどくしゃ</rt></ruby>が<ruby>多<rt>おお</rt></ruby>い。',
  'k_n1_0092_s1': '<ruby>私<rt>わたし</rt></ruby>たちは<ruby>浜<rt>はま</rt></ruby>へ<ruby>泳<rt>およ</rt></ruby>ぎに<ruby>行<rt>い</rt></ruby>った。',
  'k_n1_0093_s1': '<ruby>新<rt>あたら</rt></ruby>しい<ruby>遺跡<rt>いせき</rt></ruby>で<ruby>未<rt>み</rt></ruby><ruby>発掘<rt>はっくつ</rt></ruby>はいくつだったのですか。',
  'k_n1_0096_s1': '<ruby>芝<rt>しば</rt></ruby><ruby>刈<rt>か</rt></ruby>り<ruby>機<rt>き</rt></ruby>が<ruby>簡素<rt>かんそ</rt></ruby>な<ruby>作<rt>つく</rt></ruby>りの<ruby>荷車<rt>にぐるま</rt></ruby>に<ruby>積<rt>つ</rt></ruby>んである。',
  'k_n1_0100_s2': '<ruby>谷雄<rt>たにお</rt></ruby>がそのパーティーに<ruby>出席<rt>しゅっきょく</rt></ruby>していた。',
  'k_n1_0726_s1': '<ruby>森<rt>もり</rt></ruby>から<ruby>蛇<rt>へび</rt></ruby>が<ruby>現<rt>あらわ</rt></ruby>れた。',
  'k_n1_0733_s1': '<ruby>呉<rt>ご</rt></ruby>は<ruby>彼<rt>かれ</rt></ruby>の<ruby>国<rt>くに</rt></ruby>に<ruby>兵<rt>へい</rt></ruby>を<ruby>送<rt>おく</rt></ruby>った。',
  'k_n1_0784_s1': '<ruby>禎子<rt>さだこ</rt></ruby>の<ruby>友人<rt>ゆうじん</rt></ruby><ruby>達<rt>たち</rt></ruby>は、<ruby>彼女<rt>かのじょ</rt></ruby>と<ruby>原爆<rt>げんばく</rt></ruby>でなくなったすべての<ruby>子供<rt>こども</rt></ruby><ruby>達<rt>たち</rt></ruby>の<ruby>慰霊碑<rt>いれいひ</rt></ruby>を<ruby>建<rt>た</rt></ruby>てたいと<ruby>思<rt>おも</rt></ruby>った。',
  // human-check confirmed by owner:
  'k_n1_0875_s1': '<ruby>季節<rt>きせつ</rt></ruby>が<ruby>迭<rt>てつ</rt></ruby>り<ruby>替<rt>か</rt></ruby>わる。',
  'k_n1_0901_s1': '<ruby>篤<rt>あつ</rt></ruby>と<ruby>誠実<rt>せいじつ</rt></ruby>に<ruby>働<rt>はたら</rt></ruby>く<ruby>上司<rt>じょうし</rt></ruby>のおかげで、<ruby>会社<rt>かいしゃ</rt></ruby>の<ruby>雰囲気<rt>ふんいき</rt></ruby>が<ruby>良<rt>よ</rt></ruby>くなった。',
  'k_n1_0907_s1': '<ruby>古<rt>ふる</rt></ruby>い<ruby>商店街<rt>しょうてんがい</rt></ruby>を<ruby>亨<rt>とお</rt></ruby>と<ruby>歩<rt>ある</rt></ruby>いて、<ruby>懐<rt>なつ</rt></ruby>かしい<ruby>店<rt>みせ</rt></ruby>をいくつも<ruby>見<rt>み</rt></ruby>つけた。'
};

let applied = 0, missing = [];
for (const k of data.kanji) {
  for (const ex of (k.examples || [])) {
    if (fixes[ex.id] !== undefined) {
      if (!ex.japanese_ruby) { missing.push(ex.id); continue; }
      ex.japanese_ruby = fixes[ex.id];
      // fix garbage readings for the 3 human-check entries
      if (ex.id === 'k_n1_0875_s1') { ex.reading = 'きせつが てつりかわる。'; ex.romaji = 'Kisetsu ga tetsuri kawaru.'; }
      if (ex.id === 'k_n1_0901_s1') { ex.reading = 'あつと せいじつに はたらく じょうしの おかげで、 かいしゃの ふんいきが よく なった。'; ex.romaji = 'Atsuto seijitsu ni hataraku jōshi no okage de, kaisha no fun\'iki ga yoku natta.'; }
      if (ex.id === 'k_n1_0907_s1') { ex.reading = 'ふるい しょうてんがいを とおと あるいて、 なつかしい みせを いくつも みつけた。'; ex.romaji = 'Furui shōtengai o tōto aruite, natsukashii mise o ikutsumo mitsuketa.'; }
      if (ex.id === 'k_n1_0726_s1') { ex.reading = 'もりから へびが あらわれた。'; }
      if (ex.id === 'k_n1_0733_s1') { ex.reading = 'ごは かれの くにに へいを おくった。'; }
      applied++;
    }
  }
}
console.log('applied:', applied, 'of', Object.keys(fixes).length);
if (missing.length) console.log('MISSING ruby field:', missing);
fs.writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
console.log('saved');

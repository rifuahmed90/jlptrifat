const fs=require('fs');
const data=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));

const isK = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF);
};

function toHira(ch) {
  const c = ch.codePointAt(0);
  if (c >= 0x30A1 && c <= 0x30F6) return String.fromCodePoint(c - 0x60);
  return ch;
}

const isPunc = ch => {
  const c = ch.codePointAt(0);
  return (c >= 0x3000 && c <= 0x303F) ||
         (c >= 0x20 && c <= 0x2F) || (c >= 0x3A && c <= 0x40) ||
         (c >= 0x5B && c <= 0x60) || (c >= 0x7B && c <= 0x7E);
};

const tests=[
  {S:"季節が迭り替わる。", R:"きせつが つぎかがわる。"},
  {S:"篤と誠実に働く上司のおかげで、会社の雰囲気が良くなった。", R:"あつく せいじつに はたらく じょうしの おかげで、 かいしゃの ふんいきが よく なった。"},
  {S:"古い商店街を亨と歩いて、懐かしい店をいくつも見つけた。", R:"ふるい しょうてんがいを とおてあるいて、 なつかしい みせを いくつも みつけた。"},
  {S:"週末に家族とゆっくり過ごしたので、愉しい気分に満たされている。", R:"しゅうまつに かぞくと ゆっくり すごしたので、 ゆかいな きぶんに みたされている。"},
  {S:"地震だけでも大変なのに、台風まで来るなんて禍の重なりだ。", R:"じしんだけで たいへんなのに、 たいふうまで くるなんて わざわいの かさなりだ。"},
  {S:"山の奥にある渓谷は、夏でも水が冷たくて気持ちがいい。", R:"やまの おくに ある けいこくは、 なつまも みずが つめたくて きもちが いい。"},
  {S:"一度楽な方へ堕ちてしまうと、元の生活に戻るのは難しい。", R:"いちど らくは ほうへ おちて しまうと、 もとの せいかつに もどるのは むずかしい。"},
  {S:"沼のほとりに、大きな鴻が羽を休めているのが見えた。", R:"ぬまの ほとりに、 おおとりが はねを やすめているのが みえた。"},
  {S:"この店の麺は手打ちで、コシが強い。", R:"この みせの めんは てうちで コシが つよい。"},
  {S:"飢えた人々が道端で施しを乞うていました。", R:"うえた ひとびとが みちばたで たまわりを こうていました。"},
  {S:"会議に遅刻して上司に𠮟られました。", R:"かいぎに ちこくして じょうしに しかられました。"},
];

for(const t of tests){
  console.log('===', t.S);
  const Snorm = t.S.split('').map(toHira).join('');
  console.log('Snorm:', Snorm.split('').map((ch,i)=>ch+':'+(isK(ch)?'K':isPunc(ch)?'P':'H')).join(' '));
  const reading = t.R.replace(/\s+/g,'');
  console.log('R:', reading);
  console.log('R chars:', reading.split('').join(' '));
  console.log('---');
}

// Romaji converter v2: reading-field token based (v86 readings are space-separated).
// Human style (measured over the 166 human entries):
//  - は=wa, を=o, へ=e as separate words
//  - auto long vowels: お+う→ō, お+お→ō, う+う→ū, あ+あ→ā (え+い and い+い stay as-is: ei / ii)
//  - っ = doubled consonant (shuppatsu, kissaten, zasshi)
//  - N+中(ちゅう) → "-chū" suffix (kensetsu-chū); とちゅう etc. <4 kana stay whole
//  - して… splits: "shite iru", "shite imasu", "shite mita"
//  - て/で+います-family splits: "sunde imasu", "mite imasu"
//  - です splits: "atarashii desu"
//  - suru-noun stem + し-aux splits (allowlist of stems measured from the data): "jinin shimashita"
//  - fullwidth 。、！？ → . , ! ?; fullwidth digits → halfwidth; kana↔digit boundary gets a space

const base = {
  'あ':'a','い':'i','う':'u','え':'e','お':'o',
  'か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko',
  'が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go',
  'さ':'sa','し':'shi','す':'su','せ':'se','そ':'so',
  'ざ':'za','じ':'ji','ず':'zu','ぜ':'ze','ぞ':'zo',
  'た':'ta','ち':'chi','つ':'tsu','て':'te','と':'to',
  'だ':'da','ぢ':'ji','づ':'zu','で':'de','ど':'do',
  'な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no',
  'は':'ha','ひ':'hi','ふ':'fu','へ':'he','ほ':'ho',
  'ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo',
  'ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po',
  'ま':'ma','み':'mi','む':'mu','め':'me','も':'mo',
  'や':'ya','ゆ':'yu','よ':'yo',
  'ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro',
  'わ':'wa','ゐ':'i','ゑ':'e','ん':'n',
  'ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o',
  'ゃ':'','ゅ':'','ょ':'',
  'ー':'CH_LV','・':''
};
for (let c = 0x3041; c <= 0x3096; c++) {
  const h = String.fromCharCode(c), k = String.fromCharCode(c + 0x60);
  if (base[h] !== undefined) base[k] = base[h];
}

const digraphs = {
  'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho',
  'ちゃ':'cha','ちゅ':'chu','ちょ':'cho','じゃ':'ja','じゅ':'ju','じょ':'jo',
  'にゃ':'nya','にゅ':'nyu','にょ':'nyo','ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo',
  'みゃ':'mya','みゅ':'myu','みょ':'myo','りゃ':'rya','りゅ':'ryu','りょ':'ryo',
  'ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo','びゃ':'bya','びゅ':'byu','びょ':'byo',
  'ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo',
  'ふぁ':'fa','ふぃ':'fi','ふぇ':'fe','ふぉ':'fo','ふゅ':'fyu',
  'てぃ':'ti','でぃ':'di','とぅ':'tu','どぅ':'du',
  'つぁ':'tsa','つぃ':'tsi','つぇ':'tse','つぉ':'tso',
  'いぇ':'ye','うぇ':'we','うぃ':'wi','シェ':'she','チェ':'che','ジェ':'je',
  'ティ':'ti','ディ':'di','トゥ':'tu','ドゥ':'du','ファ':'fa','フィ':'fi','フェ':'fe','フォ':'fo',
  'フュ':'fyu','ウィ':'wi','ウェ':'we','ウォ':'wo','ヴァ':'va','ヴィ':'vi','ヴ':'vu','ヴェ':'ve','ヴォ':'vo',
  'ツァ':'tsa','ツィ':'tsi','ツェ':'tse','ツォ':'tso','イェ':'ye','シィ':'si'
};
for (const [h, r] of Object.entries(digraphs)) {
  if (/^[ぁ-ゖ]/.test(h)) {
    const k = [...h].map(ch => String.fromCharCode(ch.charCodeAt(0) + 0x60)).join('');
    if (!digraphs[k]) digraphs[k] = r;
  }
}

const smallY = {'ゃ':1,'ゅ':1,'ょ':1};
const FW_DIGIT = {'０':'0','１':'1','２':'2','３':'3','４':'4','５':'5','６':'6','７':'7','８':'8','９':'9'};

// auto long-vowel merge per measured human style
function pushV(out, v) {
  const last = out.slice(-1);
  if (v === 'u' && last === 'o') return out.slice(0, -1) + 'ō';
  if (v === 'u' && last === 'u') return out.slice(0, -1) + 'ū';
  if (v === 'a' && last === 'a') return out.slice(0, -1) + 'ā';
  if (v === 'o' && last === 'o') return out.slice(0, -1) + 'ō';
  return out + v;
}

function wordToRomaji(word) {
  let out = '';
  const chars = [...word];
  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    const two = c + (chars[i + 1] || '');
    if (c === 'っ' || c === 'ッ') {
      let next = '';
      const t2 = (chars[i + 1] || '') + (chars[i + 2] || '');
      if (digraphs[t2]) next = digraphs[t2];
      else if (base[chars[i + 1]]) next = base[chars[i + 1]];
      if (next && /^[kstpgzbdnfmryw]/.test(next)) {
        out += next.startsWith('ch') ? 't' : next[0];
      }
      i++;
      continue;
    }
    if (digraphs[two]) { out += digraphs[two]; i += 2; continue; }
    if (base[c] === 'CH_LV') {
      const ext = {a:'ā', i:'ī', u:'ū', e:'ē', o:'ō'}[out.slice(-1)];
      if (ext) out = out.slice(0, -1) + ext;
      i++;
      continue;
    }
    if (smallY[c]) { i++; continue; }
    if (c === 'ん') {
      const nxt = chars[i + 1] || '';
      const nxt2 = nxt + (chars[i + 2] || '');
      const nxtR = base[nxt] || digraphs[nxt2] || '';
      // this dataset keeps n before b/p/m (ganbatte, denpa, shinbun) — no m-assimilation
      if (nxt && 'あいうえおやゆよアイウエオヤユヨ'.includes(nxt)) out += "n'";
      else out += 'n';
      i++;
      continue;
    }
    if (FW_DIGIT[c] !== undefined) { out += FW_DIGIT[c]; i++; continue; }
    if (base[c] !== undefined) { out = pushV(out, base[c]); i++; continue; }
    out += c;
    i++;
  }
  return out;
}

// --- token pipeline -------------------------------------------------------
// suru-noun stems measured to split from し-aux in the 454 generated entries
const SPLIT_STEMS = [
  'じにん','にんめい','しょうたい','ようきゅう','ふんしつ','さんぷ','かいぞう','ていか',
  'せっきん','ろくおん','へいこう','べんきょう','あっしゅく','りゅうこう','ていし','ごうい',
  'えんちょう','かくりつ','ふきゅう','かんそく','りんりつ','ぼしゅう','にゅうがく','さいばい',
  'ぶんぷ','はつめい','こうこう','いそん','しつれん','かんそう','ししゃごにゅう','れいとう',
  'きしょう','いてん','かくにん','ゆだん','きょうかい'
];
// kana-piece overrides (compound splits / special names, from the 7 named-ID requirements)
const OVERRIDES = {
  'かいきにっしょく': 'kaiki nisshoku',
  'そうりだいじん': 'Sōri daijin',
  'いずはんとう': 'izu hantō',
  'こうつうじょうきょう': 'kōtsū jōkyō',
  'じゃんすきー': 'Janskī'
};
// particles stripped from token end (multi first so か of から doesn't misfire)
const PART_MULTI = ['ばかり', 'から', 'まで', 'だけ', 'より', 'ほど'];
const PART_SINGLE = ['は', 'を', 'が', 'の', 'で', 'に', 'と', 'も', 'へ', 'ね', 'よ', 'か'];
const PART_ROM = { 'は': 'wa', 'を': 'o', 'へ': 'e' };
const IMASU_AUX = { 'います': 'imasu', 'いました': 'imashita', 'いません': 'imasen', 'いませんでした': 'imasendeshita' };

const kanaLen = (s) => [...s].length;
// mora count: small y kana and ー don't count (とちゅう = 3 mora, けんせつちゅう = 6)
const moraLen = (s) => { let n = 0; for (const c of s) if (!smallY[c] && c !== 'ー') n++; return n; };
const isKana = (c) => /[ぁ-ゖー]/.test(c);

function pieceToWords(body) {
  if (!body) return [];
  // exact override
  if (OVERRIDES[body]) return OVERRIDES[body].split(' ');
  // suru-noun stem + し-aux (辞任した → jinin shita)
  for (const stem of SPLIT_STEMS) {
    if (body.startsWith(stem) && body.length > stem.length && body[stem.length] === 'し') {
      return [...pieceToWords(stem), ...pieceToWords(body.slice(stem.length))];
    }
  }
  // して + rest (している → shite iru; してよろしい → shite yoroshii; してみた → shite mita)
  let m = /^して(.+)$/.exec(body);
  if (m && kanaLen(m[1]) >= 2) return ['shite', ...pieceToWords(m[1])];
  // て/で + います-family (すんでいます → sunde imasu)
  m = /^(.+[てで])(います|いました|いません|いませんでした)$/.exec(body);
  if (m) return [...pieceToWords(m[1]), IMASU_AUX[m[2]]];
  // です split (いいんです → iin desu)
  m = /^(.+)です$/.exec(body);
  if (m && kanaLen(m[1]) >= 1) return [...pieceToWords(m[1]), 'desu'];
  // として (けっかとして → kekka toshite)
  m = /^(.{2,})として$/.exec(body);
  if (m) return [...pieceToWords(m[1]), 'toshite'];
  // N にした/して (境界にした → kyōkai ni shita; さかさにした → sakasa ni shita)
  m = /^(.{2,})に(した|して|します|しました)$/.exec(body);
  if (m) return [...pieceToWords(m[1]), 'ni', ...pieceToWords(m[2])];
  // particle strip from end (loop via recursion)
  for (const p of [...PART_MULTI, ...PART_SINGLE]) {
    if (!body.endsWith(p)) continue;
    const pre = body.slice(0, -p.length);
    if (kanaLen(pre) < 2) continue;
    if (pre.endsWith('っ')) continue;
    if ((p === 'と' || p === 'で') && pre.endsWith('ん')) {
      // noun ending ん + で/と splits (shinbun de, dōbutsuen de); verb んで glues (yonde):
      // ん preceded by a vowel kana = noun ending; consonant kana = verb stem
      const prevKana = pre.slice(-2, -1);
      if (!'あいうえおアイウエオ'.includes(prevKana)) continue;
    }
    return [...pieceToWords(pre), PART_ROM[p] || wordToRomaji(p)];
  }
  // mid-token を (ことを → koto o)
  m = /^(.+)を(.+)$/.exec(body);
  if (m) return [...pieceToWords(m[1]), 'o', ...pieceToWords(m[2])];
  return [convertWord(body)];
}

function convertWord(w) {
  // N+中: けんせつちゅう → kensetsu-chū (とちゅう etc. <4 mora stay whole)
  if (w.endsWith('ちゅう') && moraLen(w) >= 4 && !w.endsWith('っちゅう')) {
    return convertCore(w.slice(0, -3)) + '-chū';
  }
  return convertCore(w);
}

function convertCore(w) {
  // space at kana↔digit boundaries: はちょう14.6m → hachō 14.6m; ５０つう → 50 tsū
  const parts = w.split(/(?<=[ぁ-ゖー])(?=[０-９0-9])|(?<=[０-９0-9])(?=[ぁ-ゖー])/);
  return parts.map(wordToRomaji).join(' ');
}

function entryToRomaji(entry) {
  const reading = (entry.reading || '').trim();
  if (!reading) return '';
  const out = [];
  for (const tok of reading.split(/\s+/).filter(Boolean)) {
    const m = /([。、！？]+)$/.exec(tok);
    const punct = m ? m[1] : '';
    const body = punct ? tok.slice(0, tok.length - punct.length) : tok;
    if (!body) {
      if (punct && out.length) out[out.length - 1] += punct;
      continue;
    }
    if (body === 'ちゅう' && out.length && !out[out.length - 1].endsWith('chū')) {
      out[out.length - 1] += '-chū';
      if (punct) out[out.length - 1] += punct;
      continue;
    }
    out.push(...pieceToWords(body));
    if (punct && out.length) out[out.length - 1] += punct;
  }
  let text = out.join(' ')
    .replace(/ +([。、！？])/g, '$1')
    .replace(/ +/g, ' ')
    .replace(/。/g, '.').replace(/、/g, ',').replace(/！/g, '!').replace(/？/g, '?')
    .trim();
  if (text && /[a-z]/.test(text[0])) text = text[0].toUpperCase() + text.slice(1);
  return text;
}

function finalize(reading, romaji) {
  if (/[。.]\s*$/.test((reading || '').trim()) && !/[.!?]$/.test(romaji.trim())) romaji = romaji.trim() + '.';
  return romaji;
}

function rubySegments(ruby) {
  const segs = [];
  const re = /<ruby>([^<]*)<rt>([^<]*)<\/rt><\/ruby>|([^<]+)/g;
  let m;
  while ((m = re.exec(ruby))) {
    if (m[2] !== undefined) segs.push({ t: 'rt', kanji: m[1], rd: m[2] });
    else segs.push({ t: 'plain', txt: m[3] });
  }
  return segs;
}

module.exports = { wordToRomaji, entryToRomaji, rubySegments, finalize, pieceToWords };

// --- self test: mandatory brief cases + human-entry reproductions ---
if (require.main === module) {
  const tests = [
    [{ reading: 'かいきにっしょく。' }, 'Kaiki nisshoku.'],
    [{ reading: 'そうりだいじんが じにんしました。' }, 'Sōri daijin ga jinin shimashita.'],
    [{ reading: 'せいふは あたらしい ほうりつを つくりました。' }, 'Seifu wa atarashii hōritsu o tsukurimashita.'],
    [{ reading: 'せいふは' }, 'Seifu wa'],
    [{ reading: 'ほうりつを' }, 'Hōritsu o'],
    [{ reading: 'けんせつちゅう' }, 'Kensetsu-chū'],
    [{ reading: 'じゃんすきー' }, 'Janskī'],
    [{ reading: 'しゅっぱつ' }, 'Shuppatsu'],
    [{ reading: 'きって' }, 'Kitte'],
    [{ reading: 'ざっし' }, 'Zasshi'],
    [{ reading: 'ほんやく' }, "Hon'yaku"],
    [{ reading: 'かれは いいんかいの いいんです。' }, 'Kare wa iinkai no iin desu.'],
    [{ reading: 'でんしゃの なかで こうつうじょうきょうを かくにんしました。' }, 'Densha no naka de kōtsū jōkyō o kakunin shimashita.'],
    [{ reading: 'そふは やまの なかの むらに すんでいます。' }, 'Sofu wa yama no naka no mura ni sunde imasu.'],
    [{ reading: 'どうぶつえんで おおきな ぞうを みました。' }, 'Dōbutsuen de ōkina zō o mimashita.'],
    [{ reading: 'ちょっと もっと きっと とちゅう' }, 'Chotto motto kitto tochū'],
    [{ reading: 'がんばって ください' }, 'Ganbatte kudasai'],
    [{ reading: 'はちょう14.6mの でんぱで あった。' }, 'Hachō 14.6m no denpa de atta.'],
  ];
  let pass = 0, fail = 0;
  for (const [entry, want] of tests) {
    let got = entryToRomaji(entry);
    got = finalize(entry.reading, got);
    const ok = got === want;
    if (ok) pass++; else fail++;
    console.log((ok ? 'PASS' : 'FAIL'), JSON.stringify(entry.reading), '->', JSON.stringify(got), ok ? '' : '(want ' + JSON.stringify(want) + ')');
  }
  console.log('pass:', pass, 'fail:', fail);
}

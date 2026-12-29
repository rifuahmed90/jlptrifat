const fs = require('fs');
const data = JSON.parse(fs.readFileSync('data/kanji_n2.json', 'utf8'));

// ---------- romaji converter ----------
const basic = {
  あ:'a',い:'i',う:'u',え:'e',お:'o',
  か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',
  さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',
  た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',
  な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',
  は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',
  ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',
  や:'ya',ゆ:'yu',よ:'yo',
  ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',
  わ:'wa',ゐ:'i',ゑ:'e',を:'o',ん:'n',
  が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',
  ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',
  だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',
  ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',
  ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',
  ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o',
  ゃ:'ya',ゅ:'yu',ょ:'yo',ゎ:'wa',
};
const combo = {
  きゃ:'kya',きゅ:'kyu',きょ:'kyo',しゃ:'sha',しゅ:'shu',しょ:'sho',
  ちゃ:'cha',ちゅ:'chu',ちょ:'cho',にゃ:'nya',にゅ:'nyu',にょ:'nyo',
  ひゃ:'hya',ひゅ:'hyu',ひょ:'hyo',みゃ:'mya',みゅ:'myu',みょ:'myo',
  りゃ:'rya',りゅ:'ryu',りょ:'ryo',ぎゃ:'gya',ぎゅ:'gyu',ぎょ:'gyo',
  じゃ:'ja',じゅ:'ju',じょ:'jo',びゃ:'bya',びゅ:'byu',びょ:'byo',
  ぴゃ:'pya',ぴゅ:'pyu',ぴょ:'pyo',
  ふぁ:'fa',ふぃ:'fi',ふぇ:'fe',ふぉ:'fo',ふゅ:'fyu',
  うぃ:'wi',うぇ:'we',ゐぇ:'ye',
  ゔぁ:'va',ゔぃ:'vi',ゔ:'vu',ゔぇ:'ve',ゔぉ:'vo',
  てぃ:'ti',でぃ:'di',とぅ:'tu',どぅ:'du',てゅ:'tyu',でゅ:'dyu',
  つぁ:'tsa',つぃ:'tsi',つぇ:'tse',つぉ:'tso',
  いぇ:'ye',きぇ:'kye',ぎぇ:'gye',しぇ:'she',じぇ:'je',ちぇ:'che',
  にぇ:'nye',ひぇ:'hye',みぇ:'mye',りぇ:'rye',ぴぇ:'pye',びぇ:'bye',
  ヴャ:'vya',ファ:'fa',
};
const gemC = 'kstpgbdzc';

function convWord(w) {
  let out = '';
  let i = 0;
  while (i < w.length) {
    const two = w.slice(i, i + 2);
    const c = w[i];
    if (c === 'っ' || c === 'ッ') {
      const nxt = w[i + 1];
      const nxt2 = w.slice(i + 1, i + 3);
      if (combo[nxt2]) { out += combo[nxt2][0]; i += 3; continue; }
      if (basic[nxt] && gemC.includes(basic[nxt][0])) { out += basic[nxt][0]; i += 1; continue; }
      i += 1; continue;
    }
    if (c === 'ー') {
      // lengthen previous vowel
      const prev = out.slice(-1);
      const len = {a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'}[prev];
      if (len) { out = out.slice(0, -1) + len; i += 1; continue; }
      i += 1; continue;
    }
    if (combo[two]) { out += combo[two]; i += 2; continue; }
    if (basic[c]) { out += basic[c]; i += 1; continue; }
    out += c; i += 1;
  }
  // macrons
  out = out.replace(/ou/g, 'ō').replace(/uu/g, 'ū').replace(/oo/g, 'ō').replace(/aa/g, 'ā');
  return out;
}

function toRomaji(reading) {
  // reading is hiragana words separated by spaces, may contain 。 、
  const particle = { 'は': 'wa', 'へ': 'e', 'を': 'o' };
  let text = reading
    .replace(/。/g, '. ')
    .replace(/、/g, ', ')
    .replace(/「/g, '"').replace(/」/g, '"')
    .replace(/「/g, '"').replace(/」/g, '"')
    .replace(/・/g, ' ');
  const words = text.split(/ +/);
  const conv = words.map(w => {
    if (particle[w]) return particle[w];
    // strip trailing punctuation for conversion, re-attach
    const m = w.match(/^([^。、]+)([。、]*)$/);
    if (!m) return w;
    let core = m[1], punct = m[2];
    if (!/[\u3040-\u30ff]/.test(core)) return core + punct; // non-kana (digits, latin) untouched
    let r = convWord(core);
    if (r.length && /[a-zāīūēō]/.test(r[0])) {
      // capitalize handled later at sentence level
    }
    return r + punct;
  }).join(' ');
  return conv
    .replace(/([.!?]) ([a-z])/g, (m, p, l) => p + ' ' + l.toUpperCase())
    .replace(/^([a-z])/, (m, l) => l.toUpperCase())
    .replace(/ \./g, '.')
    .replace(/ ,/g, ',')
    .replace(/\.$/, '.');
}

// ---------- derived reading ----------
const kataToHira = s => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
function deriveReading(ruby) {
  let out = ruby.replace(/<ruby>([\s\S]*?)<rt>([\s\S]*?)<\/rt><\/ruby>/g, (m, base, rt) => ' ' + rt);
  out = out.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return kataToHira(out);
}

// ---------- fixes ----------
let rubyFixed = [];
let rubyFail = [];

function fixRuby(ex) {
  if (ex.id === 'k_n2_0007_s1' || ex.id === 'k_n2_0009_s1' || ex.id === 'k_n2_0298_s1') {
    const before = ex.japanese_ruby;
    const after = before.replace(/<ruby>新<rt>しん<\/rt><\/ruby>しい/g, '<ruby>新しい<rt>あたらしい<\/rt><\/ruby>');
    if (after !== before) { ex.japanese_ruby = after; rubyFixed.push(ex.id + ' 新'); }
    else rubyFail.push(ex.id + ' 新: pattern not found');
  }
  if (ex.id === 'k_n2_0009_s1' || ex.id === 'k_n2_0353_s1') {
    const before = ex.japanese_ruby;
    const after = before.replace(/<ruby>作<rt>さく<\/rt><\/ruby>(り)/g, '<ruby>作<rt>つく<\/rt><\/ruby>$1');
    if (after !== before) { ex.japanese_ruby = after; rubyFixed.push(ex.id + ' 作'); }
    else rubyFail.push(ex.id + ' 作: pattern not found');
  }
  if (ex.id === 'k_n2_0140_s2') {
    const before = ex.japanese_ruby;
    const after = before.replace(/中心核/g, '<ruby>中心核<rt>ちゅうしんかく<\/rt><\/ruby>');
    if (after !== before) { ex.japanese_ruby = after; rubyFixed.push(ex.id + ' 中心核'); }
    else rubyFail.push(ex.id + ' 中心核: pattern not found');
  }
}

// ---------- fill reading/romaji ----------
let filled = [];
let uncertain = [];

// sanity: strip ruby must equal japanese
function checkStrip(ex) {
  const stripped = ex.japanese_ruby.replace(/<ruby>([\s\S]*?)<rt>[\s\S]*?<\/rt><\/ruby>/g, '$1');
  return stripped === ex.japanese;
}
function checkBareKanji(ex) {
  const noRuby = ex.japanese_ruby.replace(/<ruby>[\s\S]*?<\/ruby>/g, '');
  return /[\u4e00-\u9fff\u3005]/.test(noRuby);
}

for (const kanji of data.kanji) {
  for (const ex of kanji.examples || []) {
    fixRuby(ex);
    if (ex.reading && ex.reading.trim()) continue; // has reading, skip
    // empty reading — derive
    if (!ex.japanese_ruby) { uncertain.push(ex.id + ': no ruby'); continue; }
    if (!checkStrip(ex)) { uncertain.push(ex.id + ': strip mismatch'); continue; }
    if (checkBareKanji(ex)) { uncertain.push(ex.id + ': bare kanji in ruby'); continue; }
    const reading = deriveReading(ex.japanese_ruby);
    // any kanji (incl. full-width alphanumerics) left in reading = uncertain
    if (/[一-龯々〆ヶ]/.test(reading)) { uncertain.push(ex.id + ': kanji left after derive: ' + reading); continue; }
    const romaji = toRomaji(reading);
    ex.reading = reading;
    ex.romaji = romaji;
    filled.push(ex.id);
  }
}

console.log('rubyFixed:', rubyFixed.length, JSON.stringify(rubyFixed));
console.log('rubyFail:', rubyFail.length, JSON.stringify(rubyFail));
console.log('filled:', filled.length);
console.log('uncertain:', uncertain.length);
uncertain.slice(0, 30).forEach(u => console.log('  UNCERTAIN', u));

fs.writeFileSync('tmp-fill-result.json', JSON.stringify({ rubyFixed, rubyFail, filledCount: filled.length, filled, uncertain }, null, 2));

// write data only if no failures
if (rubyFail.length === 0 && uncertain.length === 0) {
  fs.writeFileSync('data/kanji_n2.json', JSON.stringify(data, null, 2) + '\n');
  console.log('WROTE data/kanji_n2.json');
} else {
  console.log('NOT writing data file — resolve failures first');
}

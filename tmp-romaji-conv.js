module.exports = { toRomaji: function toRomaji(reading) {
  let s = reading.replace(/。/g, '.').replace(/、/g, ', ');
  const roms = s.split(' ').map(w => {
    const m = w.match(/^(.*?)([。、,.]*)$/);
    return convWord(m[1]) + m[2];
  }).filter(x => x.trim() !== '');
  let out = roms.join(' ');
  out = out.replace(/ou/g, 'ō').replace(/uu/g, 'ū').replace(/oo/g, 'ō').replace(/aa/g, 'ā');
  out = out.replace(/(^|[.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase());
  return out;
}, convWord: function convWord(w) {
  if (w==='は') return 'wa'; if (w==='へ') return 'e'; if (w==='を') return 'o';
  let out=''; let i=0;
  while (i < w.length) {
    const two = w.substr(i,2);
    if (combo[two]) { out += combo[two]; i += 2; continue; }
    const ch = w[i];
    if (ch === 'ー') { const m = out.match(/([aiueo])$/); if (m) out += m[1]; i++; continue; }
    if (ch === 'っ' || ch === 'ッ') {
      let c = null;
      if (combo[w.substr(i+1,2)]) c = combo[w.substr(i+1,2)][0];
      else if (basic[w[i+1]]) c = basic[w[i+1]][0];
      if (c && c !== '!' && 'kstpgbdzc'.includes(c)) { out += c; i++; continue; }
      i++; continue;
    }
    if (ch === '!') { i++; continue; }
    if (basic[ch]) { out += basic[ch]; i++; continue; }
    out += ch; i++;
  }
  return out;
} };

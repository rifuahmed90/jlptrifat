const fs=require('fs');
const data=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
// find entries: maybe data is {kanji:[{examples:[...]}]}? inspect structure
console.log('top keys:', Object.keys(data));
const all=[];
function walk(o){
  if(Array.isArray(o)){ o.forEach(walk); return; }
  if(o&&typeof o==='object'){
    if(Array.isArray(o.examples)){ o.examples.forEach(e=>all.push(e)); }
    Object.values(o).forEach(walk);
  }
}
walk(data);
console.log('total examples:', all.length);
const cat={};
for(const e of all){
  const hasRuby = typeof e.japanese_ruby==='string' && e.japanese_ruby.includes('<ruby>');
  const hasReading = typeof e.reading==='string' && e.reading.trim()!=='';
  const plainCopy = typeof e.japanese_ruby==='string' && e.japanese_ruby===e.japanese;
  const key = hasRuby?'withRuby':(plainCopy?'plainCopy':(typeof e.japanese_ruby==='string'?'plainTextRuby':'empty'));
  cat[key]=(cat[key]||0)+1;
  if(!hasRuby && plainCopy) cat['plainCopy_noReading']=(cat['plainCopy_noReading']||0)+1;
  if(!hasRuby && !plainCopy) cat['plainNonCopy_noReading']=(cat['plainNonCopy_noReading']||0)+1;
  if(!hasRuby && !plainCopy && !hasReading) cat['empty_noReading']=(cat['empty_noReading']||0)+1;
}
console.log(cat);

const fs=require('fs');
const data=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
const out=[];
for(const k of data.kanji){
  for(const e of k.examples||[]){
    const hasRuby = typeof e.japanese_ruby==='string' && e.japanese_ruby.includes('<ruby>');
    const hasReading = typeof e.reading==='string' && e.reading.trim()!=='';
    const plainCopy = typeof e.japanese_ruby==='string' && e.japanese_ruby===e.japanese;
    if(!hasRuby && !plainCopy && hasReading){
      out.push({id:e.id,kanji:k.kanji,japanese:e.japanese,reading:e.reading,jruby:e.japanese_ruby});
    }
  }
}
console.log('count:',out.length);
for(const o of out) console.log(JSON.stringify(o,null,2));

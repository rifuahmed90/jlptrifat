const fs=require('fs');
const json=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
const list=[];
for(const k of json.kanji){
  for(const e of k.examples||[]){
    const hasRubyTag = typeof e.japanese_ruby==='string' && e.japanese_ruby.includes('<ruby>');
    const hasReading = typeof e.reading==='string' && e.reading.trim().length>0;
    if(!hasRubyTag && hasReading){
       list.push({id:e.id, japanese:e.japanese, reading:e.reading});
    }
  }
}
fs.writeFileSync('tmp-list99.json', JSON.stringify(list,null,2));
console.log('Total entries to fix:', list.length);

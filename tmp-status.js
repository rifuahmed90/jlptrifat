const fs=require('fs');
const json=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
let taggedRuby=0, plainWithReading=0, plainNoReading=0, emptyRuby=0;
for(const k of json.kanji){
  for(const e of k.examples||[]){
    const hasRubyTag = typeof e.japanese_ruby==='string' && e.japanese_ruby.includes('<ruby>');
    const hasReading = typeof e.reading==='string' && e.reading.trim().length>0;
    if(hasRubyTag) taggedRuby++;
    else if(hasReading) plainWithReading++;
    else if(typeof e.japanese_ruby==='string' && e.japanese_ruby.length>0) plainNoReading++;
    else emptyRuby++;
  }
}
console.log(JSON.stringify({taggedRuby, plainWithReading, plainNoReading, emptyRuby, sum: taggedRuby+plainWithReading+plainNoReading+emptyRuby}));

const fs=require('fs');
const data=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
const out=[];
for(const k of data.kanji){
  for(const e of k.examples||[]){
    if(e.japanese_ruby===e.japanese && !(e.reading&&e.reading.trim())){
      out.push({id:e.id||e.example_id||'?',kanji:k.kanji,japanese:e.japanese});
    }
  }
}
console.log('count:',out.length);
for(const o of out.slice(0,100)) console.log(o.id,'|',o.kanji,'|',o.japanese);

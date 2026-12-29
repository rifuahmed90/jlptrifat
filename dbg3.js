const fs=require('fs');
const json=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
let count=0;
json.kanji.forEach(item=>(item.examples||[]).forEach(ex=>{ 
  const v=ex.japanese_ruby;
  if(v && String(v).trim()!=='' && !String(v).includes('<ruby>') && count<20) { 
    console.log(JSON.stringify({id:ex.id, S:ex.japanese, R:ex.reading, ruby:v}, null, 1));
    count++;
  }
}));

const fs=require('fs');
const json=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
const found=[];
json.kanji.forEach(item=>(item.examples||[]).forEach(ex=>{ if(ex.id==='k_n1_0353_s1') found.push({S:ex.japanese,R:ex.reading,v:ex.japanese_ruby}); }));
console.log(JSON.stringify(found,null,1));

const fs=require('fs');
const json=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
let empty=0, plain=0, withRuby=0;
json.kanji.forEach(item=>(item.examples||[]).forEach(ex=>{ 
  const v=ex.japanese_ruby;
  if(!v||String(v).trim()==='') empty++; 
  else if(!String(v).includes('<ruby>')) plain++; 
  else withRuby++;
}));
console.log({empty,plain,withRuby,total:empty+plain+withRuby});

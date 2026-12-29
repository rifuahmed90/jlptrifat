const fs=require('fs');
const json=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
function isK(ch){const c=ch.codePointAt(0);return (c>=0x4E00&&c<=0x9FFF)||(c>=0x3400&&c<=0x4DBF);}
['k_n1_1135_s1','k_n1_1122_s1','k_n1_1129_s1'].forEach(id=>{
  json.kanji.forEach(item=>(item.examples||[]).forEach(ex=>{
    if(ex.id===id){
      const S=ex.japanese, R=ex.reading;
      console.log('---',id);
      console.log('S chars:', JSON.stringify(Array.from(S).map(c=>c+'(U+'+c.codePointAt(0).toString(16)+')')));
      console.log('R:', JSON.stringify(R));
      console.log('R raw codes:', JSON.stringify(Array.from(R).map(c=>c.codePointAt(0).toString(16))));
    }
  }));
});

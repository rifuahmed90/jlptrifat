// clean scanner: reports kanji that are OUTSIDE the base part of a <ruby> tag
const fs=require('fs');
const j=require('./data/kanji_n1.json');
const list=Array.isArray(j)?j:(j.kanji||j.entries||Object.values(j));
function untagged(ruby){
  const res=[]; let i=0,n=ruby.length,inBase=false,inRT=false;
  while(i<n){
    if(ruby.startsWith('<ruby>',i)){inBase=true;i+=6;continue;}
    if(ruby.startsWith('<rt>',i)){inRT=true;i+=4;continue;}
    if(ruby.startsWith('</rt>',i)){inRT=false;i+=5;continue;}
    if(ruby.startsWith('</ruby>',i)){inBase=false;i+=7;continue;}
    const c=ruby.codePointAt(i);
    if(!inRT && !inBase && c>=0x4e00 && c<=0x9fff){ res.push(String.fromCodePoint(c)); }
    i++;
  }
  return res;
}
let ids;
if(process.argv[2]==='all'){ ids=null; }
else {
  const idsSet=new Set();
  if(process.argv[2]){
    const lines=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').filter(l=>l.startsWith('{'));
    lines.forEach(l=>idsSet.add(JSON.parse(l).id));
  }
  ids=idsSet;
}
let total=0;
list.forEach(item=>{
  (item.examples||[]).forEach(ex=>{
    if(ids && !ids.has(ex.id))return;
    const ruby=ex.japanese_ruby||'';
    const u=untagged(ruby);
    if(u.length){ total+=u.length; console.log(ex.id,'|',u.join(''),'|',ruby); }
  });
});
console.log('=== UNTAGGED_KANJI_TOTAL='+total);

// tmp-audit-ruby.js — reconstruct reading from ruby markup, compare to reading field.
// Catches aligner garbage (wrong rt slices) that verify-ruby.js cannot see.
const fs=require('fs');
const file='data/kanji_n1.json';
const json=JSON.parse(fs.readFileSync(file,'utf8'));

const toHira=cp=>{const c=cp.codePointAt(0);if(c>=0x30A1&&c<=0x30F6)return String.fromCodePoint(c-0x60);return cp;};
const norm=s=>Array.from(s||'').map(toHira).join('').replace(/\s+/g,'');
const isPunc=ch=>{const c=ch.codePointAt(0);return (c>=0x3000&&c<=0x303F)||(c>=0x20&&c<=0x2F)||(c>=0x3A&&c<=0x40)||(c>=0x5B&&c<=0x60)||(c>=0x7B&&c<=0x7E);};

// reconstruct: ruby<rt>X</rt> -> X ; other chars -> themselves
function reconstruct(ruby){
  let out='';
  let i=0;
  while(i<ruby.length){
    const open=ruby.indexOf('<ruby>',i);
    if(open===-1){out+=ruby.slice(i);break;}
    out+=ruby.slice(i,open);
    const rtOpen=ruby.indexOf('<rt>',open);
    const rtClose=ruby.indexOf('</rt>',rtOpen);
    const close=ruby.indexOf('</ruby>',rtClose);
    if(rtOpen===-1||rtClose===-1||close===-1)return null;
    out+=ruby.slice(rtOpen+4,rtClose);
    i=close+7;
  }
  return out;
}

const flagged=[];
let checked=0;
for(const k of json.kanji){
  for(const e of k.examples||[]){
    if(typeof e.japanese_ruby!=='string'||!e.japanese_ruby.includes('<ruby>'))continue;
    if(!e.reading||!String(e.reading).trim())continue; // no reading to compare
    checked++;
    const rec=reconstruct(e.japanese_ruby);
    if(rec===null){flagged.push({id:e.id,why:'reconstruct-failed'});continue;}
    if(norm(rec)!==norm(e.reading)){
      flagged.push({id:e.id,why:'reading-mismatch',rec:rec.slice(0,80),reading:e.reading.slice(0,80)});
    }
  }
}
console.log('audited (ruby + has reading):',checked);
console.log('flagged:',flagged.length);
flagged.forEach(f=>console.log(JSON.stringify(f)));

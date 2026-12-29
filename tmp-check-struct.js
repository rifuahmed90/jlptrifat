const fs=require('fs');
const data=JSON.parse(fs.readFileSync('data/kanji_n1.json','utf8'));
// Check first kanji's examples structure
const k=data.kanji[0];
console.log('kanji keys:',Object.keys(k));
console.log('examples[0] keys:',Object.keys(k.examples[0]));
console.log('examples[0]:',JSON.stringify(k.examples[0],null,2));

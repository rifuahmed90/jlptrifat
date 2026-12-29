const fs=require('fs');
const file='data/kanji_n1.json';
const json=JSON.parse(fs.readFileSync(file,'utf8'));

const badIds=new Set([
"k_n1_0046_s1","k_n1_0241_s1","k_n1_0261_s1","k_n1_0324_s1","k_n1_0404_s1",
"k_n1_0414_s1","k_n1_0427_s1","k_n1_0460_s1","k_n1_0479_s1","k_n1_0481_s1",
"k_n1_0525_s1","k_n1_0530_s1","k_n1_0539_s1","k_n1_0543_s1","k_n1_0545_s1",
"k_n1_0551_s1","k_n1_0556_s1","k_n1_0561_s1","k_n1_0568_s1","k_n1_0573_s1",
"k_n1_0606_s1","k_n1_0618_s1","k_n1_0620_s1","k_n1_0639_s1","k_n1_0654_s1",
"k_n1_0660_s1","k_n1_0675_s1","k_n1_0683_s1","k_n1_0689_s1","k_n1_0694_s1",
"k_n1_0695_s1","k_n1_0704_s1","k_n1_0707_s1","k_n1_0710_s1","k_n1_0711_s1",
"k_n1_0723_s1","k_n1_0726_s1","k_n1_0732_s1","k_n1_0733_s1","k_n1_0777_s1",
"k_n1_0778_s1","k_n1_0826_s1","k_n1_0844_s1","k_n1_0845_s1","k_n1_0884_s1",
"k_n1_0888_s1","k_n1_0903_s1","k_n1_0916_s1","k_n1_0920_s1","k_n1_0948_s1",
"k_n1_0967_s1","k_n1_0978_s1","k_n1_0982_s1","k_n1_0990_s1","k_n1_0995_s1",
"k_n1_0996_s1","k_n1_0999_s1","k_n1_1000_s1","k_n1_1006_s1","k_n1_1028_s1",
"k_n1_1036_s1","k_n1_1037_s1","k_n1_1047_s1","k_n1_1057_s1","k_n1_1076_s1",
"k_n1_1078_s1","k_n1_1112_s1","k_n1_1122_s1","k_n1_1124_s1","k_n1_1125_s1",
"k_n1_1131_s1","k_n1_1135_s1","k_n1_1137_s1","k_n1_1142_s1","k_n1_1151_s1",
"k_n1_1157_s1","k_n1_1162_s1","k_n1_1163_s1","k_n1_1167_s1","k_n1_1191_s1",
"k_n1_1197_s1","k_n1_1206_s1","k_n1_1263_s1","k_n1_1264_s1","k_n1_1270_s1",
"k_n1_1311_s1","k_n1_1315_s1","k_n1_1338_s1"
]);

let fixed=0;
for(const k of json.kanji){
  for(const e of k.examples||[]){
    if(badIds.has(e.id)){
      if(e.japanese_ruby && e.japanese_ruby!==e.japanese){
        e.japanese_ruby = e.japanese;
        fixed++;
      }
    }
  }
}
console.log('Reverted entries:',fixed);
fs.writeFileSync(file,JSON.stringify(json,null,2));
console.log('Done');

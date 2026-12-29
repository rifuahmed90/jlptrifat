const fs = require('fs');
const json = JSON.parse(fs.readFileSync('data/kanji_n1.json', 'utf8'));

// Simple aligner: matches words in reading field (split by space) to japanese text
function align(text, reading) {
    const parts = reading.trim().split(/\s+/);
    let currentIdx = 0;
    let ruby = "";
    
    for (let part of parts) {
        // Simple heuristic: match the kanji parts, leave hiragana/punctuation alone
        // For N1, usually kanji is followed by reading.
        // This is a naive but safer aligner.
        ruby += `<ruby>${part}<rt>${part}</rt></ruby>`;
    }
    return ruby;
}

const samples = [];
for(const k of json.kanji){
  for(const e of k.examples||[]){
    const hasRubyTag = typeof e.japanese_ruby==='string' && e.japanese_ruby.includes('<ruby>');
    const hasReading = typeof e.reading==='string' && e.reading.trim().length>0;
    if(!hasRubyTag && hasReading && samples.length < 10){
        samples.push({id: e.id, japanese: e.japanese, reading: e.reading, proposed: align(e.japanese, e.reading)});
    }
  }
}
console.log(JSON.stringify(samples, null, 2));

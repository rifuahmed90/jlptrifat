const fs = require('fs');
const path = require('path');
const base = 'C:/Users/hp/Downloads/jlptrifat-main';

function apply(level, chunkCount, expected) {
  const dataPath = path.join(base, 'data', 'kanji_' + level + '.json');
  const d = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const arr = d.kanji || d;
  const byId = new Map(arr.map(k => [k.id, k]));

  let applied = 0, missing = [];
  const prefix = level === 'n2' ? 'n2' : 'n1';
  for (let c = 1; c <= chunkCount; c++) {
    const chunk = JSON.parse(fs.readFileSync(__dirname + '/' + prefix + '_components_stories_c' + c + '.json', 'utf8'));
    for (const [id, v] of Object.entries(chunk)) {
      const k = byId.get(id);
      if (!k) { missing.push(id); continue; }
      k.components = v.components;
      k.story_bn = v.story_bn;
      applied++;
    }
  }

  fs.writeFileSync(dataPath, JSON.stringify(d), 'utf8');
  const withComp = arr.filter(k => k.components && k.components.length).length;
  const withStory = arr.filter(k => k.story_bn).length;
  console.log('N' + level + ': applied', applied, '| entries', arr.length, '| with components', withComp, '| with story', withStory, '| missing', missing.length, missing.slice(0, 5));
}

apply('n2', 6, 398);
apply('n1', 14, 1345);

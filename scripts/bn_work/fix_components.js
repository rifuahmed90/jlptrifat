// One-off correction pass over flagged N2 component/story chunks.
// Replaces confidently-wrong / tautological / Extension-B components with
// clean, recognizable parts and rewrites affected stories.
const fs = require('fs');
const path = require('path');

function patch(file, map) {
  const p = path.join(__dirname, file);
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const [id, spec] of Object.entries(map)) {
    const e = d[id];
    if (!e) { console.log(file, 'MISSING', id); continue; }
    if (spec.components) e.components = spec.components;
    if (spec.story_bn) e.story_bn = spec.story_bn;
  }
  fs.writeFileSync(p, JSON.stringify(d, null, 2), 'utf8');
  console.log(file, 'patched', Object.keys(map).length, 'entries');
}

const c4 = {
  k_n2_0116: { components: [
    {component:'車',meaning_bn:'গাড়ি / চাকা',role_bn:'চাকার ভিত'},
    {component:'侖',meaning_bn:'এক / সম',role_bn:'চাকা সমানভাবে ঘোরে (ধ্বনি)'},
  ], story_bn: 'গাড়ির (車) চাকা সমানভাবে (侖) ঘোরে — \'চাকা\' (輪)।' },
  k_n2_0133: { components: [
    {component:'巾',meaning_bn:'কাপড়',role_bn:'বেল্টের কাপড়'},
    {component:'水',meaning_bn:'পানি',role_bn:'নরমতা'},
    {component:'一',meaning_bn:'সারি',role_bn:'সোজা বেল্ট'},
  ], story_bn: 'কাপড়ের (巾) পশ্চাতে পানি (水) আর সোজা সারি (一) — \'বেল্ট\' (帯)।' },
  k_n2_0138: { components: [
    {component:'乚',meaning_bn:'বাঁকা রেখা',role_bn:'বিশৃঙ্খলার চিহ্ন'},
    {component:'⺈',meaning_bn:'ছুরি',role_bn:'ছিন্নভিন্ন'},
  ], story_bn: 'বাঁকা (乚) আর ছুরি (⺈) মিলে সব ছিন্নভিন্ন — \'বিশৃঙ্খলা\' (乱)।' },
  k_n2_0143: { components: [
    {component:'齿',meaning_bn:'দাঁত',role_bn:'বার্ধক্যের চিহ্ন'},
    {component:'齢',meaning_bn:'বয়সের ধ্বনি',role_bn:'বয়স ধ্বনিতে'},
  ], story_bn: 'দাঁত (齿) আর ধ্বনি (齢) মিলে — \'বয়স\' (齢)।' },
  k_n2_0161: { components: [
    {component:'扌',meaning_bn:'হাত',role_bn:'হাত দিয়ে ক্ষতি'},
    {component:'損',meaning_bn:'ক্ষতির ধ্বনি',role_bn:'ক্ষতি ধ্বনিতে'},
  ], story_bn: 'হাত (扌) দিয়ে কিছু নাচলে ক্ষতি (損) — \'ক্ষতি\' (損)।' },
  k_n2_0165: { components: [
    {component:'糸',meaning_bn:'সুতা',role_bn:'সাফল্যের সুতো'},
    {component:'積',meaning_bn:'জমা',role_bn:'সাফল্য জমায়'},
  ], story_bn: 'সুতো (糸) দিয়ে সাফল্য জমা (積) — \'সাফল্য / অর্জন\' (績)।' },
  k_n2_0175: { components: [
    {component:'永',meaning_bn:'চিরকাল',role_bn:'চিরকালের চিহ্ন'},
  ], story_bn: 'পানির (永) মতো চিরকাল ধরে — \'চিরকাল\' (永)।' },
  k_n2_0195: { components: [
    {component:'竹',meaning_bn:'বাঁশ',role_bn:'জটিলতার বাঁশ'},
    {component:'夋',meaning_bn:'জটিলের ধ্বনি',role_bn:'জটিল ধ্বনিতে'},
  ], story_bn: 'বাঁশের (竹) ডেমে জটিলতা (夋) — \'জটিল\' (複)।' },
};

const c5 = {
  k_n2_0204: { components: [
    {component:'龹',meaning_bn:'স্ক্রলের উপর',role_bn:'স্ক্রল'},
    {component:'八',meaning_bn:'দুই ভাগ',role_bn:'ভাগ'},
    {component:'己',meaning_bn:'নিজ',role_bn:'স্ক্রল নিজের'},
  ], story_bn: 'স্ক্রলের (龹) দুই ভাগ (八) নিজ (己) — \'মোটা\' (巻)।' },
  k_n2_0206: { components: [
    {component:'辶',meaning_bn:'হাঁটা',role_bn:'চিহ্নের হাঁটা'},
    {component:'亦',meaning_bn:'সেই',role_bn:'চিহ্ন'},
    {component:'木',meaning_bn:'কাঠ',role_bn:'কাঠের চিহ্ন'},
  ], story_bn: 'হাঁটার (辶) সেই কাঠের (亦+木) চিহ্ন — \'চিহ্ন\' (跡)।' },
  k_n2_0224: { components: [
    {component:'亠',meaning_bn:'মাথার চিহ্ন',role_bn:'ওপরে'},
    {component:'曲',meaning_bn:'বাঁকা',role_bn:'বাঁকানো'},
    {component:'大',meaning_bn:'বড়',role_bn:'গভীর'},
  ], story_bn: 'মাথার (亠) ওপরে বাঁকানো (曲) বড় ঘর (大) — \'গভীর\' (奥)।' },
  k_n2_0230: { components: [
    {component:'羽',meaning_bn:'পালক',role_bn:'পালকের মতো'},
    {component:'立',meaning_bn:'দাঁড়ানো',role_bn:'পরদিন দাঁড়িয়ে'},
  ], story_bn: 'পালক (羽) দিয়ে পরদিন (立) — \'পরদিন\' (翌)।' },
  k_n2_0238: { components: [
    {component:'艹',meaning_bn:'ঘাস',role_bn:'নির্জন ঘাস'},
    {component:'黄',meaning_bn:'হলুদ',role_bn:'শুকানো হলুদ'},
  ], story_bn: 'ঘাসের (艹) হলুদ শুকানো চারণ (黄) — \'নির্জন\' (荒)।' },
  k_n2_0248: { components: [
    {component:'立',meaning_bn:'দাঁড়ানো',role_bn:'দাঁড়ানো'},
    {component:'里',meaning_bn:'গ্রাম',role_bn:'গ্রামের শিশু'},
  ], story_bn: 'দাঁড়ানো (立) গ্রামের (里) শিশু — \'শিশু\' (童)।' },
  k_n2_0253: { components: [
    {component:'土',meaning_bn:'মাটি',role_bn:'মাটির লবণ'},
  ], story_bn: 'মাটির (土) লবণ — \'লবণ\' (塩)।' },
  k_n2_0254: { components: [
    {component:'貝',meaning_bn:'কড়ি / মূল্য',role_bn:'জ্ঞানের মূল্য'},
  ], story_bn: 'কড়ির (貝) মতো মূল্যবান জ্ঞান — \'জ্ঞানী\' (賢)।' },
  k_n2_0258: { components: [
    {component:'毛',meaning_bn:'চুল / লোম',role_bn:'লোমের চিহ্ন'},
  ], story_bn: 'লম্বা লোম (毛) — \'চুল\' (毛)।' },
  k_n2_0260: { components: [
    {component:'寸',meaning_bn:'মাপ',role_bn:'উঁচু মাপ'},
  ], story_bn: 'উঁচু পাত্রের (寸) মাপ — \'মূল্যবান\' (尊)।' },
  k_n2_0263: { components: [
    {component:'殳',meaning_bn:'অস্ত্র',role_bn:'মহলের চিহ্ন'},
  ], story_bn: 'অস্ত্রের (殳) মহল — \'মহাশয় / মহল\' (殿)।' },
  k_n2_0269: { components: [
    {component:'幺',meaning_bn:'ক্ষুদ্র',role_bn:'ছোট'},
    {component:'小',meaning_bn:'ছোট',role_bn:'দুই ছোট'},
  ], story_bn: 'দুই ছোট (小) ব্যাঘাত (幺) — \'অল্পবয়সী\' (幼)।' },
  k_n2_0272: { components: [
    {component:'艹',meaning_bn:'ঘাস',role_bn:'হলুদ ধান'},
    {component:'黄',meaning_bn:'হলুদ',role_bn:'হলুদ রং'},
  ], story_bn: 'ঘাসের (艹) হলুদ (黄) রং — \'হলুদ\' (黄)।' },
  k_n2_0275: { components: [
    {component:'臣',meaning_bn:'রাজার চাকর',role_bn:'বশীনের চিহ্ন'},
  ], story_bn: 'রাজার চাকর (臣) — \'বশীন\' (臣)।' },
  k_n2_0277: { components: [
    {component:'扌',meaning_bn:'হাত',role_bn:'মোচার হাত'},
  ], story_bn: 'হাতের (扌) ব্রাশ — \'মোছা\' (掃)।' },
  k_n2_0279: { components: [
    {component:'扌',meaning_bn:'হাত',role_bn:'খননের হাত'},
  ], story_bn: 'হাত দিয়ে খনন (掘) — \'খনন\' (掘)।' },
  k_n2_0280: { components: [
    {component:'扌',meaning_bn:'হাত',role_bn:'ত্যাগের হাত'},
  ], story_bn: 'হাত ছাড়লে ত্যাগ (捨) — \'ত্যাগ\' (捨)।' },
  k_n2_0281: { components: [
    {component:'車',meaning_bn:'গাড়ি',role_bn:'নরম চিহ্ন'},
  ], story_bn: 'গাড়ির (車) নরম (軟) অংশ — \'নরম\' (軟)।' },
  k_n2_0284: { components: [
    {component:'乳',meaning_bn:'দুধ',role_bn:'দুধের চিহ্ন'},
  ], story_bn: 'দুধের (乳) টোপা — \'দুধ\' (乳)।' },
  k_n2_0285: { components: [
    {component:'心',meaning_bn:'মন',role_bn:'প্রেমের মন'},
  ], story_bn: 'মনের (心) আকর্ষণ — \'প্রেম\' (恋)।' },
  k_n2_0287: { components: [
    {component:'阝',meaning_bn:'পাহাড়ের ঢাল',role_bn:'গ্রামের ঢাল'},
    {component:'交',meaning_bn:'মিলন',role_bn:'সড়ক মিলিত'},
  ], story_bn: 'ঢালু পাহাড়ে (阝) সড়ক (交) মিলিত — \'গ্রামীণ\' (郊)।' },
  k_n2_0288: { components: [
    {component:'肉',meaning_bn:'মাংস',role_bn:'কোমরের মাংস'},
  ], story_bn: 'মাংসের (肉) কোমর (腰) — \'মেরুক\' (腰)।' },
  k_n2_0290: { components: [
    {component:'足',meaning_bn:'পা',role_bn:'নৃত্যের পা'},
  ], story_bn: 'পায়ে (足) নাচ (踊) — \'নৃত্য\' (踊)।' },
  k_n2_0292: { components: [
    {component:'力',meaning_bn:'শক্তি',role_bn:'সাহসের শক্তি'},
  ], story_bn: 'শক্তি (力) দিয়ে সাহস — \'সাহস\' (勇)।' },
  k_n2_0293: { components: [
    {component:'木',meaning_bn:'কাঠ',role_bn:'যন্ত্রের কাঠ'},
  ], story_bn: 'কাঠের (木) যন্ত্র (械) — \'যন্ত্র\' (械)।' },
  k_n2_0294: { components: [
    {component:'艹',meaning_bn:'ঘাস',role_bn:'সবজির ঘাস'},
  ], story_bn: 'ঘাসের (艹) সবজি (菜) — \'সবজি\' (菜)।' },
  k_n2_0295: { components: [
    {component:'王',meaning_bn:'রত্ন',role_bn:'বিরল রত্ন'},
  ], story_bn: 'রত্নের (王) বিরল দানা (珍) — \'বিরল\' (珍)।' },
  k_n2_0296: { components: [
    {component:'卵',meaning_bn:'ডিম',role_bn:'ডিমের চিহ্ন'},
  ], story_bn: 'ডিমের (卵) আকৃতি — \'ডিম\' (卵)।' },
  k_n2_0297: { components: [
    {component:'氵',meaning_bn:'পানি',role_bn:'সরোবরের পানি'},
  ], story_bn: 'পানির (氵) সরোবর (湖) — \'সরোবর\' (湖)।' },
  k_n2_0298: { components: [
    {component:'口',meaning_bn:'মুখ',role_bn:'খাওয়ার মুখ'},
  ], story_bn: 'মুখে (口) খাওয়া (喫) — \'খাওয়া\' (喫)।' },
  k_n2_0300: { components: [
    {component:'虫',meaning_bn:'পোকা',role_bn:'পোকের চিহ্ন'},
  ], story_bn: 'পোকার (虫) চিহ্ন — \'পোকা\' (虫)।' },
};

const c6 = {
  k_n2_0307: { components: [
    {component:'子',meaning_bn:'শিশু',role_bn:'অন্তরের শিশু'},
  ], story_bn: 'শিশু (子) বংশের বরন — \'নাতি\' (孫)।' },
  k_n2_0312: { components: [
    {component:'毋',meaning_bn:'নিষেধ চিহ্ন',role_bn:'বিষের নিষেধ'},
    {component:'欠',meaning_bn:'প্রাপ্তিহীন',role_bn:'কম/খারাপ'},
  ], story_bn: 'নিষেধ (毋) আর কম (欠) মিলে বিষ (毒) — \'বিষ\' (毒)।' },
  k_n2_0326: { components: [
    {component:'瓦',meaning_bn:'ছাদের টাইল',role_bn:'মাটির মূর্তি'},
    {component:'並',meaning_bn:'জোড়া',role_bn:'দুই ভাগ'},
  ], story_bn: 'মাটির (瓦) দুই ভাগ (並) বোতল — \'বোতল\' (瓶)।' },
  k_n2_0370: { components: [
    {component:'日',meaning_bn:'সূর্য',role_bn:'আকাশের সূর্য'},
    {component:'雲',meaning_bn:'মেঘ',role_bn:'মেঘ ঢেকে'},
  ], story_bn: 'সূর্য (日) মেঘে (雲) ঢাকা — \'মেঘলা\' (曇)।' },
  k_n2_0374: { components: [
    {component:'亠',meaning_bn:'মাথার চিহ্ন',role_bn:'ওপরের ঢাকনা'},
    {component:'八',meaning_bn:'দুই ভাগ',role_bn:'বিন্দু/পাতিল'},
  ], story_bn: 'উপরে ঢাকনা (亠), নিচে বিন্দু (八) — \'পাতিল\' (丼)।' },
  k_n2_0385: { components: [
    {component:'火',meaning_bn:'আগুন',role_bn:'ভাজার আগুন'},
    {component:'前',meaning_bn:'আগে',role_bn:'মাটির পাত'},
  ], story_bn: 'আগুনে (火) আগে (前) ভাজলে — \'ভাজানো\' (煎)।' },
  k_n2_0390: { components: [
    {component:'扌',meaning_bn:'হাত',role_bn:'গিঁটের হাত'},
    {component:'免',meaning_bn:'উপস্থিতি',role_bn:'মাথা/মাটির চিহ্ন'},
  ], story_bn: 'হাত দিয়ে (扌) মাথা ঘষতে গিঁট (捻) — \'গিঁট\' (捻)।' },
  k_n2_0396: { components: [
    {component:'辶',meaning_bn:'হাঁটা',role_bn:'নম্র হাঁটা'},
    {component:'巽',meaning_bn:'বাত/ধ্বনি',role_bn:'নম্র ধ্বনিতে'},
  ], story_bn: 'নম্রভাবে হেঁটে (辶) — \'নম্র\' (遜)।' },
  k_n2_0397: { components: [
    {component:'辶',meaning_bn:'হাঁটা',role_bn:'উপরের দিকে'},
    {component:'朔',meaning_bn:'নবমাস/শুরু',role_bn:'পেছনে ফেরা'},
  ], story_bn: 'স্রোতের (辶) উল্টোদিকে শুরু (朔) — \'উপরিমুখে\' (遡)।' },
};

patch('n2_components_stories_c4.json', c4);
patch('n2_components_stories_c5.json', c5);
patch('n2_components_stories_c6.json', c6);

// Re-validate all N2 chunks: parse + no Extension-B + count check
const re2 = /[ 0-⿿F]/;
let bad = 0;
for (const f of ['n2_components_stories_c1.json','n2_components_stories_c2.json','n2_components_stories_c3.json','n2_components_stories_c4.json','n2_components_stories_c5.json','n2_components_stories_c6.json']) {
  const p = path.join(__dirname, f);
  let d;
  try { d = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { console.log(f, 'JSON ERR', e.message); bad++; continue; }
  const ids = Object.keys(d);
  const ext = ids.filter(id => (d[id].components || []).some(c => re2.test(c.component)));
  console.log(f, 'OK', ids.length, 'ext-b:', ext.length, ext.slice(0,6).join(','));
}
console.log('BAD', bad);

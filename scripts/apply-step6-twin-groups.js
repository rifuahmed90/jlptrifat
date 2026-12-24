/* ধাপ-৬: CONFUSABLE_GROUPS (twin groups)-এর level ডেটা ঠিক করা ও অচল 戊戌戎 দল বাদ
   এক কমান্ডে apply: node scripts/apply-step6-twin-groups.js
   - level = দলের সবচেয়ে সহজ কাঞ্জির jlpt_level (N5 সবচেয়ে সহজ)
   - levels[] = সব unique level (সহজ → কঠিন ক্রমে)
   - 戊戌戎 দল বাদ (戊/戌/戎 kanji ডেটায় নেই)
   - js/views.js-এর শুধু CONFUSABLE_GROUPS ব্লক বদলায় */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const viewsPath = path.join(ROOT, "js", "views.js");
const views = fs.readFileSync(viewsPath, "utf8");

const blockRe = /const CONFUSABLE_GROUPS = \[[\s\S]*?\n\];/;
const m = views.match(blockRe);
if (!m) throw new Error("CONFUSABLE_GROUPS ব্লক পাওয়া যায়নি");
const groups = eval(m[0].replace("const CONFUSABLE_GROUPS =", "").replace(/;$/, ""));
if (!Array.isArray(groups) || groups.length < 135) throw new Error(`দল সংখ্যা কম: ${groups.length}`);

const levelByChar = new Map();
for (const lvl of ["n5", "n4", "n3", "n2", "n1"]) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, "data", `kanji_${lvl}.json`), "utf8"));
  for (const k of d.kanji || []) levelByChar.set(k.character, k.jlpt_level || lvl.toUpperCase());
}
const RANK = { N5: 1, N4: 2, N3: 3, N2: 4, N1: 5 };

const DROP_IDS = new Set(["bo_nu_ju_n1", "chigau_machigau_n3"]);
const out = [];
let removed = 0;
const removedIds = [];
let levelChanged = 0;
let multiLevel = 0;

for (const g of groups) {
  if (DROP_IDS.has(g.id)) { removed++; removedIds.push(g.id); continue; }
  const lvls = [...new Set(g.chars.map((c) => levelByChar.get(c)).filter(Boolean))]
    .sort((a, b) => RANK[a] - RANK[b]);
  if (!lvls.length) throw new Error(`কোনো সদস্যের level নেই: ${g.id}`);
  const newLevel = lvls[0];
  if (newLevel !== g.level) levelChanged++;
  if (lvls.length > 1) multiLevel++;
  out.push({ id: g.id, level: newLevel, levels: lvls, titleBn: g.titleBn, chars: g.chars, tipBn: g.tipBn });
}
if (out.length !== groups.length - removed) throw new Error(`বাদ/সংখ্যা অপ্রত্যাশিত: removed=${removed}, out=${out.length}`);

const lines = out.map((g) => {
  return [
    "  {",
    `    id: ${JSON.stringify(g.id)},`,
    `    level: ${JSON.stringify(g.level)},`,
    `    levels: [${g.levels.map((l) => JSON.stringify(l)).join(", ")}],`,
    `    titleBn: ${JSON.stringify(g.titleBn)},`,
    `    chars: [${g.chars.map((c) => JSON.stringify(c)).join(", ")}],`,
    `    tipBn: ${JSON.stringify(g.tipBn)}`,
    "  },",
  ].join("\n");
});
const newBlock = `const CONFUSABLE_GROUPS = [\n${lines.join("\n")}\n];`;
fs.writeFileSync(viewsPath, views.replace(blockRe, newBlock), "utf8");

console.log(JSON.stringify({
  beforeGroups: groups.length,
  afterGroups: out.length,
  removedIds,
  levelChanged, multiLevel,
}, null, 2));

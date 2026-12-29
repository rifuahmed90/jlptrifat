const fs = require("fs");
const p = "js/app.js";
let src = fs.readFileSync(p, "utf8");
const lines = src.split("\n").map((l) => l.replace(/\r$/, ""));
function findLine(pred, from = 0) {
  for (let i = from; i < lines.length; i++) if (pred(lines[i])) return i;
  return -1;
}
function repRange(start, end, newText) {
  lines.splice(start, end - start + 1, ...newText.split("\n"));
}

// ---------- optimizeFsrsFromHistory: tune FSRS_W instead of grade_weights.s_mul ----------
const oa = findLine((l) => l.startsWith("function optimizeFsrsFromHistory"));
let ob = -1;
for (let i = oa + 1; i < lines.length; i++) {
  if (lines[i] === "}") { ob = i; break; }
}
if (ob === -1) { console.error("optimize close not found"); process.exit(1); }
const obody = lines.slice(oa, ob + 1).join("\n");
console.log("--- OLD optimize ---");
console.log(obody);
console.log("--- END ---");

const NEW_OPT = `function optimizeFsrsFromHistory() {
  const log = Array.isArray(state.reviewLog) ? state.reviewLog : [];
  const recent = log.slice(-200);
  if (recent.length < 40) return false;
  const recalls = recent.filter((e) => Number(e.g) >= 2).length;
  const observed = recalls / recent.length;
  const factor = observed / FSRS_REQUEST_RETENTION;
  const step = Math.min(0.1, Math.max(-0.1, (factor - 1) / 2));
  // success-path growth weight w8 scales the stability increment; +-10% per run,
  // bounded to keep tuning safe (FSRS-6 w8 default 1.8722).
  FSRS_W[8] = Math.min(Math.log(6), Math.max(Math.log(0.5), FSRS_W[8] * (1 + step)));
  state.fsrsTuned = {
    at: Date.now(),
    reviews: log.length,
    observed: Math.round(observed * 100) / 100,
    step: Math.round(step * 1000) / 1000,
  };
  return true;
}`;
repRange(oa, ob, NEW_OPT);
console.log("optimize replaced: was lines", oa + 1, "-", ob + 1);

fs.writeFileSync(p, lines.join("\n"));
try { new Function(lines.join("\n")); console.log("SYNTAX OK"); } catch (e) { console.error("SYNTAX FAIL:", e.message); process.exit(1); }

const fs = require("fs");
const p = "js/app.js";
let src = fs.readFileSync(p, "utf8");
const lines = src.split("\n").map((l) => l.replace(/\r$/, ""));
let n = 0;
function findLine(pred, from = 0) {
  for (let i = from; i < lines.length; i++) if (pred(lines[i])) return i;
  return -1;
}
function repRange(start, end, newText) {
  lines.splice(start, end - start + 1, ...newText.split("\n"));
  n++;
}
function findBlock(openPred, closePred) {
  const a = findLine(openPred);
  if (a === -1) { console.error("open not found"); process.exit(1); }
  for (let i = a + 1; i < lines.length; i++) {
    if (closePred(lines[i], i - a)) return [a, i];
  }
  console.error("close not found after line", a + 1);
  process.exit(1);
}

// ---------- 2. recordSrsAnswer: use real FSRS (elapsed days + retrievability) ----------
// Find the old recordSrsAnswer body (from "function recordSrsAnswer" to the line "}" that closes it)
const ra = findLine((l) => l.startsWith("function recordSrsAnswer"));
let rb = -1;
for (let i = ra + 1; i < lines.length; i++) {
  if (lines[i] === "}") { rb = i; break; }
}
if (rb === -1) { console.error("recordSrsAnswer close not found"); process.exit(1); }
// sanity: expect the known lateness comment inside
const body = lines.slice(ra, rb + 1).join("\n");
if (!body.includes("Lateness boost") || !body.includes("reviewLog")) { console.error("unexpected recordSrsAnswer body"); process.exit(1); }

const NEW_RECORD = `function recordSrsAnswer(char, isCorrect, grade) {
  if (!state.srs) state.srs = {};
  const now = Date.now();
  const current = state.srs[char] || { d: 0, s: 0, nextReview: 0, lastReview: 0, streak: 0 };
  const g = (typeof grade === "number" && grade >= 1 && grade <= 4) ? grade : (isCorrect ? 3 : 1);

  // Real FSRS: elapsed time since last review feeds the forgetting curve;
  // retrievability R at review time decides how much stability grows or shrinks.
  const lastReview = Number(current.lastReview) || 0;
  const elapsedDays = lastReview ? Math.max(0, (now - lastReview) / (24 * 3600 * 1000)) : 0;
  const next = calculateNextState(current.d, current.s, g, elapsedDays, current.s);

  const nextReview = (g === 1)
    ? startOfTomorrowLocal(now)
    : now + (next.interval * 24 * 3600 * 1000);

  state.srs[char] = {
    d: next.d,
    s: next.s,
    nextReview,
    lastReview: now,
    streak: isCorrect ? (current.streak || 0) + 1 : 0,
  };

  // রিভিউ লগ — অ্যাডাপটিভ FSRS প্যারামিটার টিউনিংয়ের জন্য (সর্বশেষ ৪০০টি)
  if (!Array.isArray(state.reviewLog)) state.reviewLog = [];
  state.reviewLog.push({ t: now, g, d: Math.round(next.d * 100) / 100, s: Math.round(next.s * 100) / 100 });
  if (state.reviewLog.length > 400) state.reviewLog = state.reviewLog.slice(-400);
}`;
repRange(ra, rb, NEW_RECORD);
console.log("recordSrsAnswer replaced, was lines", ra + 1, "-", rb + 1);

// ---------- 3. optimizeFsrsFromHistory: re-tune FSRS_W instead of grade_weights.s_mul ----------
const oa = findLine((l) => l.startsWith("function optimizeFsrsFromHistory"));
let ob = -1;
for (let i = oa + 1; i < lines.length; i++) {
  if (lines[i] === "}") { ob = i; break; }
}
if (ob === -1) { console.error("optimize close not found"); process.exit(1); }
const obody = lines.slice(oa, ob + 1).join("\n");
if (!obody.includes("s_mul")) { console.error("unexpected optimize body"); process.exit(1); }

const NEW_OPT = `function optimizeFsrsFromHistory() {
  const log = Array.isArray(state.reviewLog) ? state.reviewLog : [];
  const recent = log.slice(-200);
  if (recent.length < 40) return false;
  const recalls = recent.filter((e) => Number(e.g) >= 2).length;
  const observed = recalls / recent.length;
  const factor = observed / FSRS_REQUEST_RETENTION;
  const step = Math.min(0.1, Math.max(-0.1, (factor - 1) / 2));
  // success-path growth weight w8 (and w10 slightly) scale the stability increment;
  // +-10% per run keeps tuning safe and rate-limited.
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
console.log("optimizeFsrsFromHistory replaced, was lines", oa + 1, "-", ob + 1);

fs.writeFileSync(p, lines.join("\n"));
try { new Function(lines.join("\n")); console.log("SYNTAX OK"); } catch (e) { console.error("SYNTAX FAIL:", e.message); process.exit(1); }

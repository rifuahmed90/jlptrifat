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

// ---------- Replace FSRS-4.5 engine (lines ~16-82) with real FSRS-6 ----------
const start = findLine((l) => l.includes("Spaced Repetition (SRS) - real FSRS"));
let end = -1;
for (let i = start; i < lines.length; i++) {
  if (lines[i] === "}" && lines[i - 1].includes("return { d: newD, s: newS, interval, r };")) { end = i; break; }
}
if (end === -1) { console.error("engine close not found"); process.exit(1); }
// sanity check the block we're replacing
const block = lines.slice(start, end + 1).join("\n");
if (!block.includes("FSRS_W") || !block.includes("calculateNextState") || !block.includes("FSRS_MAX_INTERVAL")) {
  console.error("unexpected engine block"); process.exit(1);
}

const ENGINE = `/* Spaced Repetition (SRS) - real FSRS-6 algorithm.
   D = difficulty (1-10), S = stability (days), R = retrievability (current recall
   probability from elapsed time & stability). Interval = days until R drops to
   the desired retention (0.9). Same-day reviews use short-term stability (w17-w19). */

// FSRS-6 default 21 weights (open-spaced-repetition/fsrs4anki v6.1.1)
const FSRS_W = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001,
  1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014,
  1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
];
const FSRS_REQUEST_RETENTION = 0.9;  // desired recall probability at review time
const FSRS_DECAY = -FSRS_W[20];      // forgetting curve exponent (w20)
const FSRS_FACTOR = Math.pow(FSRS_REQUEST_RETENTION, 1 / FSRS_DECAY) - 1;
const FSRS_MAX_INTERVAL = 365 * 2;   // cap intervals at 2 years (days)

function fsrsRetrievability(elapsedDays, stability) {
  if (!stability || stability <= 0) return 0;
  const t = Math.max(0, elapsedDays);
  return Math.min(1, Math.pow(1 + (FSRS_FACTOR * t) / stability, FSRS_DECAY));
}

// Interval (days) that brings recall to the desired retention for this stability
function fsrsIntervalFor(stability) {
  if (!stability || stability <= 0) return 1;
  const interval = (stability / FSRS_FACTOR) * (Math.pow(FSRS_REQUEST_RETENTION, 1 / FSRS_DECAY) - 1);
  return Math.min(FSRS_MAX_INTERVAL, Math.max(1, Math.round(interval)));
}

// FSRS-6 difficulty: D' = D - w6*(g-3), linear damping, mean reversion toward D_init(good)
function fsrsNextDifficulty(d, grade) {
  const g = Math.min(4, Math.max(1, grade));
  const base = Math.min(10, Math.max(1, Number(d) || fsrsInitDifficulty(3)));
  const deltaD = -FSRS_W[6] * (g - 3);
  const damped = deltaD * (10 - base) / 9;
  let nextD = base + damped;
  // mean reversion toward initial difficulty of a "good" rating
  nextD = FSRS_W[7] * fsrsInitDifficulty(3) + (1 - FSRS_W[7]) * nextD;
  return Math.min(10, Math.max(1, +nextD.toFixed(2)));
}

function fsrsInitDifficulty(grade) {
  const g = Math.min(4, Math.max(1, grade));
  return Math.min(10, Math.max(1, +(FSRS_W[4] - Math.exp(FSRS_W[5] * (g - 1)) + 1).toFixed(2)));
}

function fsrsInitStability(grade) {
  const g = Math.min(4, Math.max(1, grade));
  return Math.max(0.1, +FSRS_W[g - 1].toFixed(2));
}

// Success-path stability growth (grades 2-4), with hard penalty w15 / easy bonus w16
function fsrsRecallStability(d, s, r, grade) {
  const g = Math.min(4, Math.max(1, grade));
  const hardPenalty = g === 2 ? FSRS_W[15] : 1;
  const easyBonus = g === 4 ? FSRS_W[16] : 1;
  const inc = s * (1 + Math.exp(FSRS_W[8]) * (11 - d) * Math.pow(s, -FSRS_W[9]) *
    (Math.exp((1 - r) * FSRS_W[10]) - 1) * hardPenalty * easyBonus);
  return +inc.toFixed(2);
}

// Post-lapse stability (grade 1), capped below old stability via w17*w18
function fsrsForgetStability(d, s, r) {
  const sMin = s / Math.exp(FSRS_W[17] * FSRS_W[18]);
  const sFail = FSRS_W[11] * Math.pow(d, -FSRS_W[12]) *
    (Math.pow(s + 1, FSRS_W[13]) - 1) * Math.exp((1 - r) * FSRS_W[14]);
  return +Math.min(sFail, sMin).toFixed(2);
}

// Same-day (short-term) stability, FSRS-6 w17-w19
function fsrsShortTermStability(s, grade) {
  const g = Math.min(4, Math.max(1, grade));
  let sinc = Math.exp(FSRS_W[17] * (g - 3 + FSRS_W[18])) * Math.pow(s, -FSRS_W[19]);
  if (g >= 3) sinc = Math.max(sinc, 1);
  return +Math.max(0.1, (s * sinc)).toFixed(2);
}

function calculateNextState(currentD, currentS, grade, elapsedDays, lastStability) {
  const d = Math.min(10, Math.max(1, Number(currentD) || fsrsInitDifficulty(3)));
  const s = Math.max(0, Number(currentS) || 0);
  const g = Math.min(4, Math.max(1, grade));
  // First-ever rating on a fresh (no stability) card: initial D/S from w0-w5
  if (!s || s <= 0) {
    const initD = fsrsInitDifficulty(g);
    const initS = fsrsInitStability(g);
    return { d: initD, s: initS, interval: fsrsIntervalFor(initS), r: 1 };
  }
  // Same-day review (elapsed < 1 day): short-term stability update, no long-term interval jump
  const sameDay = elapsedDays !== undefined && elapsedDays < 1 && g !== 1;
  if (elapsedDays !== undefined && elapsedDays < 1) {
    const shortS = fsrsShortTermStability(s, g);
    const shortD = fsrsNextDifficulty(d, g);
    return { d: shortD, s: shortS, interval: fsrsIntervalFor(shortS), r: 1 };
  }
  const lastS = Math.max(0.1, Number(lastStability) || s);
  const r = fsrsRetrievability(elapsedDays, lastS);
  const newD = fsrsNextDifficulty(d, g);
  const newS = (g === 1) ? fsrsForgetStability(d, lastS, r) : fsrsRecallStability(d, lastS, r, g);
  const interval = fsrsIntervalFor(newS);
  return { d: newD, s: newS, interval, r };
}`;
repRange(start, end, ENGINE);
console.log("engine replaced: was lines", start + 1, "-", end + 1);

fs.writeFileSync(p, lines.join("\n"));
try { new Function(lines.join("\n")); console.log("SYNTAX OK"); } catch (e) { console.error("SYNTAX FAIL:", e.message); process.exit(1); }

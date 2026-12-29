const fs = require("fs");
const p = "js/app.js";
let src = fs.readFileSync(p, "utf8");
const lines = src.split("\n").map((l) => l.replace(/\r$/, ""));

// Replace lines 16-33 (1-based): "/* Spaced Repetition (SRS) - FSRS Lite */" .. closing "}" of calculateNextState
// Verify boundaries first.
const idxComment = lines.findIndex((l) => l === "/* Spaced Repetition (SRS) - FSRS Lite */");
const idxCalcOpen = lines.findIndex((l) => l.startsWith("function calculateNextState"));
const idxCalcClose = lines.indexOf("}", idxCalcOpen);
if (idxComment === -1 || idxCalcOpen === -1 || idxCalcClose === -1) { console.error("boundary fail", idxComment, idxCalcOpen, idxCalcClose); process.exit(1); }
if (idxCalcClose !== idxCalcOpen + 6) { console.error("unexpected calc body length", idxCalcOpen, idxCalcClose); process.exit(1); }

const ENGINE = `/* Spaced Repetition (SRS) - real FSRS-4.5 algorithm.
   D = difficulty (1-10), S = stability (days), R = retrievability (current recall
   probability from elapsed time & stability). Interval = days until R drops to
   the desired retention (0.9). */

// FSRS-4.5 default 17 weights (open-spaced-repetition/srs-benchmark tuning)
const FSRS_W = [
  0.4872, 1.4003, 3.7145, 16.7971, 7.1949, 0.9339, 2.6965, 0.172,
  1.6812, 3.9891, 0.0191, 2.7595, 0.1789, 0.7639, 1.1987, 0.0, 0.2341,
];
const FSRS_REQUEST_RETENTION = 0.9;  // desired recall probability at review time
const FSRS_DECAY = -0.5;             // forgetting curve exponent (FSRS-4.5)
const FSRS_FACTOR = 19 / 81;         // forgetting curve scale constant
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

// FSRS-4.5 difficulty: D' = D - w6*(g-3), then linear-damped mean reversion toward w4
function fsrsNextDifficulty(d, grade) {
  const g = Math.min(4, Math.max(1, grade));
  const base = Math.min(10, Math.max(1, Number(d) || FSRS_W[4]));
  const nextD = base - FSRS_W[6] * (g - 3);
  const damp = (10 - nextD) / 9;
  const reverted = FSRS_W[4] + (nextD - FSRS_W[4]) * damp;
  return Math.min(10, Math.max(1, reverted));
}

function fsrsNextStability(d, s, r, grade) {
  const g = Math.min(4, Math.max(1, grade));
  const hardPenalty = g === 2 ? FSRS_W[15] : 1;
  const easyBonus = g === 4 ? FSRS_W[16] : 1;
  if (!s || s <= 0) {
    // first rating on a fresh card: initial stability w[g-1]
    return Math.max(0.1, FSRS_W[g - 1]);
  }
  if (g === 1) {
    // forget: S' = w11 * D^-w12 * ((S+1)^w13 - 1) * exp(w14 * (1-R)); never increases
    const sFail = FSRS_W[11] * Math.pow(d, -FSRS_W[12]) * (Math.pow(s + 1, FSRS_W[13]) - 1) * Math.exp(FSRS_W[14] * (1 - r));
    return Math.max(0.1, Math.min(sFail, s));
  }
  // success: S' = S * (1 + e^w8 * (11-D) * S^-w9 * (e^((1-R)*w10) - 1) * hard * easy)
  const sInc = s * (1 + Math.exp(FSRS_W[8]) * (11 - d) * Math.pow(s, -FSRS_W[9]) * (Math.exp((1 - r) * FSRS_W[10]) - 1) * hardPenalty * easyBonus);
  return Math.max(s * 0.01, sInc);
}

function calculateNextState(currentD, currentS, grade, elapsedDays, lastStability) {
  const d = Math.min(10, Math.max(1, Number(currentD) || FSRS_W[4]));
  const s = Math.max(0, Number(currentS) || 0);
  const r = (lastStability && elapsedDays !== undefined)
    ? fsrsRetrievability(elapsedDays, lastStability)
    : FSRS_REQUEST_RETENTION;
  const newD = fsrsNextDifficulty(d, grade);
  const newS = fsrsNextStability(d, s, r, grade);
  const interval = fsrsIntervalFor(newS);
  return { d: newD, s: newS, interval, r };
}`;

lines.splice(idxComment, idxCalcClose - idxComment + 1, ...ENGINE.split("\n"));
src = lines.join("\n");
fs.writeFileSync(p, src);
console.log("part1 applied: replaced lines", idxComment + 1, "to", idxCalcClose + 1);
try { new Function(src); console.log("SYNTAX OK"); } catch (e) { console.error("SYNTAX FAIL:", e.message); process.exit(1); }

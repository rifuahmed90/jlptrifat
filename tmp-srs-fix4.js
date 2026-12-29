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

// ---------- recordSrsAnswer: real FSRS (elapsed days feed the forgetting curve) ----------
const ra = findLine((l) => l.startsWith("function recordSrsAnswer"));
let rb = -1;
for (let i = ra + 1; i < lines.length; i++) {
  if (lines[i] === "}") { rb = i; break; }
}
if (rb === -1) { console.error("recordSrsAnswer close not found"); process.exit(1); }
const body = lines.slice(ra, rb + 1).join("\n");
if (!body.includes("Lateness boost") || !body.includes("FSRS_PARAMS")) {
  console.error("unexpected recordSrsAnswer body"); process.exit(1);
}

const NEW_RECORD = `function recordSrsAnswer(char, isCorrect, grade) {
  if (!state.srs) state.srs = {};
  const now = Date.now();
  const current = state.srs[char] || { d: 0, s: 0, nextReview: 0, lastReview: 0, streak: 0 };
  const g = (typeof grade === "number" && grade >= 1 && grade <= 4) ? grade : (isCorrect ? 3 : 1);

  // রিয়েল FSRS: শেষ রিভিউ থেকে কতদিন পেরিয়েছে সেটাই forgetting curve-এ যায় —
  // রিভিউয়ের সময় R (retrievability) কত ছিল তা S বাড়ানো/কমানো নির্ধারণ করে।
  const lastReview = Number(current.lastReview) || 0;
  const elapsedDays = lastReview ? Math.max(0, (now - lastReview) / (24 * 3600 * 1000)) : undefined;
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

  // রিভিউ লগ — ভবিষ্যতে FSRS ওয়েট অপটিমাইজেশনের জন্য (সর্বশেষ ৪০০টি)
  if (!Array.isArray(state.reviewLog)) state.reviewLog = [];
  state.reviewLog.push({ t: now, g, d: Math.round(next.d * 100) / 100, s: Math.round(next.s * 100) / 100 });
  if (state.reviewLog.length > 400) state.reviewLog = state.reviewLog.slice(-400);
}`;
repRange(ra, rb, NEW_RECORD);
console.log("recordSrsAnswer replaced: was lines", ra + 1, "-", rb + 1);

fs.writeFileSync(p, lines.join("\n"));
try { new Function(lines.join("\n")); console.log("SYNTAX OK"); } catch (e) { console.error("SYNTAX FAIL:", e.message); process.exit(1); }

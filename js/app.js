/* =========================================================
   KanjiTomo — app state, quiz engine and interactions
   ========================================================= */

/* Single palette tokens for Canvas/SVG (mirrors css/styles.css :root, step 40) */
const UI_PALETTE = Object.freeze({
  bg: "#0E1116", surface: "#1B2436", surface2: "#24304A",
  text: "#F2EFE9", muted: "rgba(242, 239, 233, 0.62)",
  primary: "#6E8BFF", primaryStrong: "#6E8BFF",
  accent: "#E4572E", success: "#6E8BFF", danger: "#E4572E",
  levelN5: "#9AB0FF", levelN4: "#849DFF", levelN3: "#6E8BFF", levelN2: "#5C76EB", levelN1: "#4A62D2",
  navy: "#0E1116",
  successGlow: "rgba(110, 139, 255, 0.1)",  // reduced alpha
  paperInk: "#111111", paperMid: "#222222", paperLine: "#333333", paperSub: "#444444",
  paperLight: "#555555", paperFaint: "#666666", paperGray: "#c4c8ce", paperBorder: "#e0e4e8",
  white: "#ffffff", black: "#000000",
});

const STORAGE_KEY = "kanji-dark-v1";
const QUIZ_PERSIST_KEY = "kanji-dark-v1-active-quiz";
const LEVEL_NAMES = {
  N5: "Beginner",
  N4: "Elementary",
  N3: "Intermediate",
  N2: "Pre-Advanced",
  N1: "Advanced",
};
const byChar = Object.fromEntries(KANJI.map((k) => [k.char, k]));

/* Spaced Repetition (SRS) - real FSRS-6 algorithm.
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
  nextD = FSRS_W[7] * fsrsInitDifficulty(4) + (1 - FSRS_W[7]) * nextD;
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
}

/* FSRS থেকে UI-র জন্য স্টেজ ডেরাইভ (Stability অনুযায়ী) */
const SRS_STAGES = [
  { stage: 0, id: "new", name: "New", nameBn: "নতুন", intervalText: "শুরু করুন", color: "muted" },
  { stage: 1, id: "apprentice1", name: "Apprentice I", nameBn: "শিক্ষানবিস ১", intervalText: "১ দিন", color: "teal" },
  { stage: 2, id: "apprentice2", name: "Apprentice II", nameBn: "শিক্ষানবিস ২", intervalText: "২ দিন", color: "teal" },
  { stage: 3, id: "guru", name: "Guru", nameBn: "গুরু", intervalText: "৫ দিন", color: "lav" },
  { stage: 4, id: "master", name: "Master", nameBn: "ওস্তাদ", intervalText: "১২ দিন", color: "amber" },
  { stage: 5, id: "enlightened", name: "Enlightened", nameBn: "সিদ্ধহস্ত", intervalText: "৩০ দিন", color: "coral" },
  { stage: 6, id: "burned", name: "Burned", nameBn: "স্থায়ী স্মৃতি", intervalText: "Mastered", color: "gold" },
];

function stageFromStability(s) {
  if (!s || s < 1) return 1;
  if (s < 2) return 2;
  if (s < 5) return 3;
  if (s < 12) return 4;
  if (s < 30) return 5;
  return 6;
}

function startOfTomorrowLocal(nowMs = Date.now()) {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return d.getTime();
}

/* রিভিউ বোতামের জন্য read-only interval preview (state বদলায় না) */
function srsPreviewForChar(char) {
  const current = (state.srs && state.srs[char]) || { d: 0, s: 0, nextReview: 0, lastReview: 0, streak: 0 };
  const now = Date.now();
  const lastReview = Number(current.lastReview) || 0;
  const elapsedDays = lastReview ? Math.max(0, (now - lastReview) / (24 * 3600 * 1000)) : undefined;
  const out = {};
  for (const [key, g] of [["again", 1], ["hard", 2], ["good", 3], ["easy", 4]]) {
    const next = calculateNextState(current.d, current.s, g, elapsedDays, current.s);
    out[key] = `${next.interval} দিন`;
  }
  return out;
}

function srsInfoForChar(char) {
  if (!state.learned.includes(char) || !state.srs || !state.srs[char]) {
    return { ...SRS_STAGES[0], isLearned: false, stage: 0, nextReview: 0, streak: 0, isDue: false, dueText: "পড়া শুরু হয়নি" };
  }
  const entry = state.srs[char];
  const stageNum = stageFromStability(entry.s);
  const stage = SRS_STAGES[stageNum];
  const now = Date.now();
  const diff = (entry.nextReview || 0) - now;
  const isDue = diff <= 0;

  let dueText = "";
  if (isDue) {
    dueText = "এখনই রিভিশনের সময়!";
  } else {
    const tomorrowStart = startOfTomorrowLocal(now);
    const dayAfterStart = startOfTomorrowLocal(tomorrowStart);
    if (entry.nextReview >= tomorrowStart && entry.nextReview < dayAfterStart) {
      dueText = "আগামীকাল";
    } else {
      const hours = Math.floor(diff / (3600 * 1000));
      const days = Math.floor(hours / 24);
      if (days >= 1) {
        dueText = `${days} দিন পর`;
      } else if (hours >= 1) {
        dueText = `${hours} ঘণ্টা পর`;
      } else {
        const mins = Math.max(1, Math.floor(diff / (60 * 1000)));
        dueText = `${mins} মিনিট পর`;
      }
    }
  }

  return {
    ...stage,
    isLearned: true,
    stage: stageNum,
    nextReview: entry.nextReview || 0,
    streak: entry.streak || 0,
    difficulty: entry.d,
    stability: entry.s,
    isDue,
    dueText,
  };
}

function srsStageCounts() {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  if (!state.srs) return counts;
  for (const c of (state.learned || [])) {
    const s = stageFromStability(state.srs[c]?.s);
    if (counts[s] !== undefined) counts[s]++;
  }
  return counts;
}

/* ---------- Icons (inline, Material-style strokes) ---------- */

const ICONS = {
  home: '<path d="M3.5 10.7 12 3.5l8.5 7.2"/><path d="M5.5 9.6V20h13V9.6"/><path d="M9.8 20v-5.4h4.4V20"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  quiz: '<circle cx="12" cy="12" r="8.7"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.3 1-1.3 1.9"/><path d="M12 17h.01"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.7 20a7.4 7.4 0 0 1 14.6 0"/>',
  search: '<circle cx="11" cy="11" r="6.4"/><path d="m16 16 4.3 4.3"/>',
  star: '<path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
  starFilled: '<path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
  flame: '<path d="M12 3.2c.9 3.1-2.3 4.6-2.3 7.1a2.3 2.3 0 0 0 4.6 0c0-.7-.2-1.3-.5-1.9 2.2 1.5 3.7 3.6 3.7 6a5.5 5.5 0 0 1-11 0c0-4 2.8-6.3 5.5-11.2z"/>',
  check: '<path d="M5 12.5 9.5 17 19 7"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  refresh: '<path d="M20 11.5A8 8 0 1 0 17.7 18"/><path d="M20 4.5v7h-7"/>',
  book: '<path d="M4 5.6A2.6 2.6 0 0 1 6.6 3H20v18H6.6A2.6 2.6 0 0 1 4 18.4z"/><path d="M4 17.9a2.6 2.6 0 0 1 2.6-2.5H20"/>',
  trophy: '<path d="M8 4h8v4.4a4 4 0 0 1-8 0z"/><path d="M8 5.6H5.2V7a3 3 0 0 0 3 3"/><path d="M16 5.6h2.8V7a3 3 0 0 1-3 3"/><path d="M12 12.4V16"/><path d="M10 16h4"/><path d="M9 20h6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  sparkles: '<path d="m12 3 1.7 4.6L18.5 9.3l-4.8 1.7L12 15.6l-1.7-4.6L5.5 9.3l4.8-1.7z"/><path d="m18.4 15.3.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z"/>',
  trash: '<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="m6.5 7 .9 13h9.2l.9-13"/><path d="M10 11v5"/><path d="M14 11v5"/>',
  info: '<circle cx="12" cy="12" r="8.7"/><path d="M12 11v5"/><path d="M12 7.6h.01"/>',
  alert: '<path d="m10.3 3.9-8.5 14.7A2 2 0 0 0 3.5 21.6h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  chevron: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
  play: '<path d="M8 5.5 18.5 12 8 18.5z"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  volume: '<path d="M4.5 9.5h3l4.2-3.4v11.8l-4.2-3.4h-3z"/><path d="M15.4 9.1a4 4 0 0 1 0 5.8"/><path d="M17.9 6.6a7.5 7.5 0 0 1 0 10.8"/>',
  settings: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2.1"/><circle cx="9" cy="16" r="2.1"/>',
  eye: '<path d="M2.8 12S6.5 5.9 12 5.9 21.2 12 21.2 12 17.5 18.1 12 18.1 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="3.1"/>',
  lang: '<path d="M4 6h8.5M8.3 6v1.5c0 3.3-2 5.7-4.3 7M6 10.4c1 2 2.7 3.6 4.7 4.4"/><path d="M13.2 20 16.7 11.6 20.2 20"/><path d="M14.4 17.2h4.6"/>',
  pin: '<path d="M12 21s6-5.4 6-10.2A6 6 0 0 0 6 10.8C6 15.6 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.2"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  cloudCheck: '<path d="m8.5 13.5 2.5 2.5 4.5-5"/><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  clock: '<circle cx="12" cy="12" r="8.7"/><path d="M12 7.5V12l3.2 2"/>',
  google: '<path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>',
};

function icon(name, size = 22) {
  if (name === "google") {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${ICONS.google}</svg>`;
  }
  const body = ICONS[name] || ICONS.info;
  const filled = name === "starFilled";
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${filled ? 1.2 : 1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/* ---------- State ---------- */

const ALL_JLPT_LEVELS = ["N5", "N4", "N3", "N2", "N1"];

function normalizeStudyLevels(arr) {
  if (!Array.isArray(arr)) return ["N4"];
  const valid = ALL_JLPT_LEVELS.filter((lvl) => arr.includes(lvl));
  return valid.length ? valid : ["N4"];
}

function freshState() {
  return {
    learned: [],
    favorites: [],
    quiz: { correct: 0, total: 0 },
    best: 0,
    days: [],
    srs: {},
    prefs: {
      ruby: true,
      reading: true,
      pitchAccent: true,
      translation: true,
      bangla: true,
      english: true,
      romaji: false,
      emojiVisuals: true,
      kanjiSize: "large",
      audioSlow: false,
      advancedKanji: true,
      studyLevels: ["N5"],
    },
    notes: {},
    practicedCounts: {},
    reviewLog: [],
    userName: "",
  };
}

function loadState() {
  const base = freshState();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!raw || typeof raw !== "object") return base;
    const unique = (arr) => [...new Set(Array.isArray(arr) ? arr : [])].filter((c) => byChar[c]);
    const pref = (value, fallback) => (typeof value === "boolean" ? value : fallback);
    const learned = unique(raw.learned);
    const srs = (raw.srs && typeof raw.srs === "object") ? raw.srs : {};
    for (const c of learned) {
      if (!srs[c]) {
        srs[c] = { d: fsrsInitDifficulty(3), s: fsrsInitStability(3), nextReview: Date.now() + 24 * 3600 * 1000, lastReview: Date.now(), streak: 1 };
      }
    }
    // পুরনো stage-ভিত্তিক ডাটা FSRS ফরম্যাটে মাইগ্রেট
    for (const entry of Object.values(srs)) {
      if (entry && entry.s === undefined) {
        const legacyStage = Math.max(1, Math.min(6, entry.stage || 1));
        entry.s = [0.5, 1, 3, 7, 14, 30][legacyStage - 1] || 1;
        entry.d = Math.min(10, 1 + (6 - legacyStage) * 0.2);
      }
    }
    const notes = {};
    if (raw.notes && typeof raw.notes === "object") {
      for (const [ch, txt] of Object.entries(raw.notes)) {
        if (byChar[ch] && typeof txt === "string" && txt.trim()) {
          notes[ch] = txt.trim().slice(0, 500);
        }
      }
    }
    const practicedCounts = {};
    if (raw.practicedCounts && typeof raw.practicedCounts === "object") {
      for (const [ch, cnt] of Object.entries(raw.practicedCounts)) {
        if (byChar[ch] && Number(cnt) > 0) {
          practicedCounts[ch] = Math.floor(Number(cnt));
        }
      }
    }
    const reviewLog = Array.isArray(raw.reviewLog) ? raw.reviewLog.slice(-400) : [];
    /* পুরনো saved state-এ fsrsTuned থাকলে নিরাপদভাবে উপেক্ষা করা হয়; FSRS_W অপরিবর্তিত */
    return {
      learned,
      favorites: unique(raw.favorites),
      quiz: {
        correct: Math.max(0, Number(raw.quiz && raw.quiz.correct) || 0),
        total: Math.max(0, Number(raw.quiz && raw.quiz.total) || 0),
      },
      best: Math.max(0, Math.min(10, Number(raw.best) || 0)),
      days: [...new Set(Array.isArray(raw.days) ? raw.days : [])].slice(-180),
      prefs: {
        ruby: pref(raw.prefs && raw.prefs.ruby, true),
        reading: pref(raw.prefs && raw.prefs.reading, true),
        pitchAccent: pref(raw.prefs && raw.prefs.pitchAccent, true),
        translation: pref(raw.prefs && raw.prefs.translation, true),
        bangla: pref(raw.prefs && raw.prefs.bangla, true),
        english: pref(raw.prefs && raw.prefs.english, true),
        romaji: pref(raw.prefs && raw.prefs.romaji, false),
        emojiVisuals: pref(raw.prefs && raw.prefs.emojiVisuals, true),
        kanjiSize: ["normal", "large", "xl"].includes(raw.prefs && raw.prefs.kanjiSize) ? raw.prefs.kanjiSize : "large",
        audioSlow: pref(raw.prefs && raw.prefs.audioSlow, false),
        advancedKanji: pref(raw.prefs && raw.prefs.advancedKanji, true),
        studyLevels: normalizeStudyLevels(raw.prefs && raw.prefs.studyLevels),
      },
      srs,
      notes,
      practicedCounts,
      reviewLog,
      userName: typeof raw.userName === "string" ? raw.userName.trim().slice(0, 60) : "",
    };
  } catch {
    return base;
  }
}

let state = loadState();
let currentView = "home";
let heroOffset = 0;
let heroAutoRotate = false;
let heroAutoTimer = null;
let sheetTab = "main";
let browseFilter = "goal";
let browseCategory = "all";
let searchQuery = "";
let kanjiLimit = 72;
let kanjiObserver = null;
let radicalQuery = "";
let radicalPositionFilter = "all";
let radicalStrokeFilter = "all";
let wordsQuery = "";
let wordsTopic = "all";
let wordsPos = "all";
let wordsLevel = "all";
let wordsLimit = 60;
let lifeDomain = "shop";
let lifeWordsLimit = 60;
let lifeExamplesLimit = 20;
let quizLevel = "N5";
let quizMode = "meaning";
let quizCategory = "all";
let quizDeckSize = 10;
let flashcardFrontMode = "kanji"; // "kanji" | "meaning"
let listeningSubMode = "meaning"; // "meaning" | "kanji"
let readingSubMode = "all"; // "all" | "on" | "kun"
let reverseSubMode = "auto"; // "auto" | "hiragana" | "katakana" | "meaning"
globalThis.readingSubMode = readingSubMode;
globalThis.reverseSubMode = reverseSubMode;
let quiz = null;
let quizTimer = null;
let mockInterval = null;
let quizSnapshot = null;
let sheetChar = null;
let sheetReturnFocus = null;
let sheetHistory = [];
globalThis.sheetHistory = sheetHistory;
let viewHistory = [];
globalThis.viewHistory = viewHistory;
let sheetOriginView = "home";
let sheetOriginScroll = 0;
let sheetOriginLimit = 72;
globalThis.sheetOriginView = sheetOriginView;

function viewDisplayName(v) {
  const map = {
    home: "হোম",
    browse: "কাঞ্জি ব্রাউজ",
    radicals: "র‍্যাডিক্যাল",
    words: "শব্দকোষ",
    grammar: "ব্যাকরণ",
    reader: "রিডার",
    printable: "প্রিন্ট গ্রিড",
    confusable: "কনফিউজিং কাঞ্জি",
    kana: "কানা",
    quiz: "কুইজ",
    profile: "প্রোফাইল",
    settings: "সেটিংস",
  };
  return map[v] || "তালিকায়";
}
globalThis.viewDisplayName = viewDisplayName;
let snackbarTimer = null;
let deferredInstallPrompt = null;

/* Stroke viewer interactive state */
let strokeShowNumbers = false;
let strokeCurrentStep = 0;
let strokePlaying = false;
let strokeTimer = null;
let strokeTotal = 0;

function srsDueKanji() {
  const now = Date.now();
  return (state.learned || [])
    .map((c) => byChar[c])
    .filter((k) => k && (!state.srs || !state.srs[k.char] || (state.srs[k.char].nextReview <= now)));
}

function recordSrsAnswer(char, isCorrect, grade) {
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
  state.reviewLog.push({ t: now, c: char, g, d: Math.round(next.d * 100) / 100, s: Math.round(next.s * 100) / 100 });
  if (state.reviewLog.length > 400) state.reviewLog = state.reviewLog.slice(-400);
}

function mergeStates(local, remote) {
  if (!remote) return local;
  if (!local) return remote;

  const unique = (arr) => [...new Set(Array.isArray(arr) ? arr : [])].filter((c) => byChar[c]);
  const learned = unique([...(local.learned || []), ...(remote.learned || [])]);
  const favorites = unique([...(local.favorites || []), ...(remote.favorites || [])]);
  const quiz = {
    correct: (Number(local.quiz?.correct) || 0) + (Number(remote.quiz?.correct) || 0),
    total: (Number(local.quiz?.total) || 0) + (Number(remote.quiz?.total) || 0),
  };
  const best = Math.max(Number(local.best) || 0, Number(remote.best) || 0);
  const days = [...new Set([...(local.days || []), ...(remote.days || [])])].sort();
  const prefs = { ...(local.prefs || {}), ...(remote.prefs || {}) };

  const srs = { ...(local.srs || {}) };
  if (remote.srs && typeof remote.srs === "object") {
    for (const [char, rItem] of Object.entries(remote.srs)) {
      if (!byChar[char]) continue;
      const lItem = srs[char];
      if (!lItem) {
        srs[char] = rItem;
      } else {
        // FSRS: বেশি stability জেতে; সমান হলে সাম্প্রতিক রিভিউ জেতে
        const rStab = Number(rItem.s) || 0;
        const lStab = Number(lItem.s) || 0;
        if (rStab > lStab) {
          srs[char] = rItem;
        } else if (rStab === lStab) {
          const rTime = Number(rItem.lastReview) || 0;
          const lTime = Number(lItem.lastReview) || 0;
          srs[char] = rTime >= lTime ? rItem : lItem;
        }
      }
    }
  }

  for (const c of learned) {
    if (!srs[c]) {
      srs[c] = { d: fsrsInitDifficulty(3), s: fsrsInitStability(3), nextReview: Date.now() + 24 * 3600 * 1000, lastReview: Date.now(), streak: 1 };
    }
  }

  const notes = { ...(remote.notes || {}), ...(local.notes || {}) };
  const practicedCounts = { ...(local.practicedCounts || {}) };
  if (remote.practicedCounts && typeof remote.practicedCounts === "object") {
    for (const [ch, cnt] of Object.entries(remote.practicedCounts)) {
      practicedCounts[ch] = Math.max(Number(practicedCounts[ch]) || 0, Number(cnt) || 0);
    }
  }

  // রিভিউ লগ ইউনিয়ন (সময় অনুযায়ী সর্ট করে শেষ ৪০০টি)
  const reviewLog = [...(local.reviewLog || []), ...(remote.reviewLog || [])]
    .filter((entry) => entry && Number(entry.t))
    .sort((a, b) => (Number(a.t) || 0) - (Number(b.t) || 0))
    .slice(-400);

  return {
    ...local,
    learned,
    favorites,
    quiz,
    best,
    days,
    prefs,
    srs,
    notes,
    practicedCounts,
    reviewLog,
    userName: (remote && typeof remote.userName === "string" && remote.userName.trim())
      ? remote.userName.trim()
      : (local.userName || ""),
    updatedAt: Math.max(Number(local.updatedAt) || 0, Number(remote.updatedAt) || 0, Date.now()),
  };
}

/* ---------- Progress JSON Backup (Export / Import) ---------- */

let pendingImportState = null;

function exportProgressJson() {
  const payload = {
    format: "KanjiTomo Progress Backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    learned: Array.isArray(state.learned) ? state.learned : [],
    favorites: Array.isArray(state.favorites) ? state.favorites : [],
    srs: state.srs || {},
    notes: state.notes || {},
    practicedCounts: state.practicedCounts || {},
    reviewLog: Array.isArray(state.reviewLog) ? state.reviewLog : [],
    prefs: state.prefs || {},
    quiz: state.quiz || { correct: 0, total: 0 },
    best: Number(state.best) || 0,
    days: Array.isArray(state.days) ? state.days : [],
    userName: state.userName || "",
  };
  const json = JSON.stringify(payload, null, 2);
  try {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `kanjitomo-progress-${date}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (_) {
    /* non-browser context: JSON string is still returned for verification */
  }
  return json;
}

function parseProgressBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("JSON ফাইলটি পড়া যায়নি"); }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("ব্যাকআপ ফরম্যাট সঠিক নয়");
  if (data.format && data.format !== "KanjiTomo Progress Backup") throw new Error("এটি KanjiTomo ব্যাকআপ ফাইল নয়");
  const hasAny = ["srs", "learned", "favorites", "notes", "reviewLog", "prefs"]
    .some((k) => data[k] && typeof data[k] === "object");
  if (!hasAny) throw new Error("ফাইলে কোনো অগ্রগতি ডেটা পাওয়া যায়নি");
  const base = freshState();
  return {
    ...base,
    learned: Array.isArray(data.learned) ? data.learned : [],
    favorites: Array.isArray(data.favorites) ? data.favorites : [],
    srs: (data.srs && typeof data.srs === "object" && !Array.isArray(data.srs)) ? data.srs : {},
    notes: (data.notes && typeof data.notes === "object" && !Array.isArray(data.notes)) ? data.notes : {},
    practicedCounts: (data.practicedCounts && typeof data.practicedCounts === "object") ? data.practicedCounts : {},
    reviewLog: Array.isArray(data.reviewLog) ? data.reviewLog.slice(-400) : [],
    prefs: (data.prefs && typeof data.prefs === "object") ? data.prefs : base.prefs,
    quiz: data.quiz && typeof data.quiz === "object" ? data.quiz : base.quiz,
    best: Number(data.best) || 0,
    days: Array.isArray(data.days) ? data.days : [],
    userName: typeof data.userName === "string" ? data.userName.slice(0, 60) : "",
  };
}

function confirmProgressImport() {
  if (!pendingImportState) return;
  const beforeLearned = (state.learned || []).length;
  state = mergeStates(state, pendingImportState);
  pendingImportState = null;
  saveState();
  const dialog = document.getElementById("progress-import-dialog");
  if (dialog && dialog.open) dialog.close();
  render(false);
  snackbar(`✓ ইমপোর্ট সম্পন্ন: ${beforeLearned} → ${(state.learned || []).length}টি কাঞ্জি শেখা`, "check");
}

function updateTopAvatar() {
  const avatarEl = document.querySelector(".topbar .avatar");
  if (!avatarEl) return;
  const user = window.firebaseSync?.currentUser;
  const fallbackInitial = (user && user.displayName && user.displayName.trim())
    ? user.displayName.trim()[0].toUpperCase()
    : (state && state.userName && state.userName.trim())
      ? state.userName.trim()[0].toUpperCase()
      : "学";
  avatarEl.title = user
    ? `${user.displayName || "Profile"}${user.email ? ` (${user.email})` : ""}`
    : "View profile";
  if (user && user.photoURL) {
    avatarEl.innerHTML = "";
    const img = document.createElement("img");
    const url = String(user.photoURL);
    try {
      const parsedUrl = new URL(url, window.location.origin);
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        img.src = url;
        img.alt = user.displayName || "User";
        img.className = "avatar-img";
        img.referrerPolicy = "no-referrer";
        img.onerror = () => {
          avatarEl.textContent = fallbackInitial;
          avatarEl.classList.remove("has-photo");
        };
        avatarEl.appendChild(img);
        avatarEl.classList.add("has-photo");
      } else {
        avatarEl.textContent = fallbackInitial;
        avatarEl.classList.remove("has-photo");
      }
    } catch {
      avatarEl.textContent = fallbackInitial;
      avatarEl.classList.remove("has-photo");
    }
  } else {
    avatarEl.textContent = fallbackInitial;
    avatarEl.classList.remove("has-photo");
  }
}

function saveState() {
  window.state = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable — the app still works in memory */
  }
  if (window.firebaseSync && window.firebaseSync.currentUser) {
    window.firebaseSync.saveToCloud(state);
  }
}

// Setup Firebase sync hooks
if (window.firebaseSync) {
  window.firebaseSync.onAuthStateChanged = (user) => {
    if (user && user.displayName && !state.userName) {
      state.userName = user.displayName;
    }
    updateTopAvatar();
    if (currentView === "profile" || currentView === "home") {
      render(false);
    }
  };

  window.firebaseSync.onCloudStateMerged = (remoteData) => {
    state = mergeStates(state, remoteData);
    window.state = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    updateTopAvatar();
    refreshSheet();
    render(false);
    snackbar("অন্য ডিভাইস থেকে ক্লাউড ডাটা সিঙ্ক হয়েছে!", "cloudCheck");
  };

  window.firebaseSync.onSyncStatusChanged = () => {
    if (currentView === "profile" || currentView === "home") {
      render(false);
    }
  };
}

/* ---------- Display preferences (global reading settings) ---------- */

const PREF_KEYS = [
  "ruby",
  "reading",
  "pitchAccent",
  "bangla",
  "english",
  "romaji",
  "emojiVisuals",
  "translation",
  "audioSlow",
  "advancedKanji",
];
const PREF_LABELS = {
  ruby: "Furigana (ফুরিগানা)",
  reading: "Kana reading line",
  pitchAccent: "পিচ অ্যাকসেন্ট (UniDic)",
  bangla: "বাংলা অর্থ ও অনুবাদ",
  english: "English Meaning",
  romaji: "রোমাজি উচ্চারণ (Romaji)",
  emojiVisuals: "ইমোজি ও ভিজ্যুয়াল মেমোরি ফর্মুলা",
  translation: "সব অনুবাদ (Bengali & English)",
  audioSlow: "Slow Audio (0.65x)",
  advancedKanji: "অ্যাডভান্সড কাঞ্জি সহায়িকা",
};

function displayPrefs() {
  return state.prefs || freshState().prefs;
}

function activeStudyLevels() {
  return normalizeStudyLevels(state && state.prefs && state.prefs.studyLevels);
}

function toggleStudyLevel(level) {
  if (!ALL_JLPT_LEVELS.includes(level)) return;
  const current = activeStudyLevels();
  let next;
  if (current.includes(level)) {
    if (current.length <= 1) {
      snackbar("অন্তত ১টি JLPT লেভেল সিলেক্ট রাখা প্রয়োজন", "info");
      return;
    }
    next = current.filter((l) => l !== level);
  } else {
    next = ALL_JLPT_LEVELS.filter((l) => current.includes(l) || l === level);
  }
  state.prefs = { ...displayPrefs(), studyLevels: next };
  heroOffset = 0;
  saveState();
  render(false);
  snackbar(`🎯 আপনার স্টাডি লেভেল: ${next.join(" + ")}`, "target");
}

function applyDisplayPrefs() {
  const prefs = displayPrefs();
  document.body.classList.toggle("pref-no-ruby", !prefs.ruby);
  document.body.classList.toggle("pref-no-reading", !prefs.reading);
  document.body.classList.toggle("pref-no-translation", !prefs.translation);
  document.body.classList.toggle("pref-no-bangla", prefs.bangla === false);
  document.body.classList.toggle("pref-no-english", prefs.english === false);
  document.body.classList.toggle("pref-show-romaji", prefs.romaji === true);
  document.body.classList.toggle("pref-no-emojivisuals", prefs.emojiVisuals === false);

  const kSize = prefs.kanjiSize || "large";
  document.body.classList.remove("kanji-size-normal", "kanji-size-large", "kanji-size-xl");
  document.body.classList.add(`kanji-size-${kSize}`);
}

function cycleKanjiSize() {
  const current = (state.prefs && state.prefs.kanjiSize) || "large";
  const order = ["large", "xl", "normal"];
  const next = order[(order.indexOf(current) + 1) % order.length];
  setKanjiSize(next);
}

function setKanjiSize(size) {
  if (!["normal", "large", "xl"].includes(size)) return;
  const prefs = displayPrefs();
  state.prefs = { ...prefs, kanjiSize: size };
  saveState();
  applyDisplayPrefs();
  refreshSheet();
  render(false);
  const labels = {
    large: "বড় (Large) - মোবাইল ফ্রেন্ডলি",
    xl: "খুব বড় (Extra Large / XL)",
    normal: "স্বাভাবিক (Normal)",
  };
  snackbar(`🔍 কাঞ্জি ও ফন্ট সাইজ: ${labels[size]}`, "eye");
}

function togglePref(key) {
  if (!PREF_KEYS.includes(key)) return;
  const prefs = displayPrefs();
  state.prefs = { ...prefs, [key]: !prefs[key] };
  saveState();
  applyDisplayPrefs();
  refreshSheet();
  render(false);
  snackbar(`${PREF_LABELS[key]} ${state.prefs[key] ? "চালু হয়েছে" : "লুকানো হয়েছে"}`, state.prefs[key] ? "eye" : "eye");
}

function resetPrefs() {
  state.prefs = freshState().prefs;
  saveState();
  applyDisplayPrefs();
  render(false);
  snackbar("Reading display reset", "refresh");
}

/* ---------- Helpers ---------- */

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function learnedList() {
  return KANJI.filter((k) => state.learned.includes(k.char));
}

function levelStats(level) {
  const all = KANJI.filter((k) => k.level === level);
  const learned = all.filter((k) => state.learned.includes(k.char)).length;
  return { total: all.length, learned, pct: all.length ? Math.round((learned / all.length) * 100) : 0 };
}

function accuracy() {
  return state.quiz.total ? Math.round((state.quiz.correct / state.quiz.total) * 100) : 0;
}

function currentRank(count) {
  const total = KANJI.length;
  if (count >= total) return "🌸 গ্র্যান্ড মাস্টার · Grand Master";
  const pct = total ? count / total : 0;
  if (pct >= 0.6) return "🌲 মাস্টার · Master";
  if (pct >= 0.3) return "🌳 স্কলার · Scholar";
  if (pct >= 0.1) return "🌿 অঙ্কুর · Apprentice";
  return "🌱 চারা · Seedling";
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function isoDate(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function recordStudy() {
  const today = isoDate();
  if (!state.days.includes(today)) {
    state.days.push(today);
    if (state.days.length > 180) state.days = state.days.slice(-180);
  }
}

function streak() {
  if (!state.days.length) return 0;
  const set = new Set(state.days);
  const cursor = new Date();
  if (!set.has(isoDate(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (set.has(isoDate(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function todayKanji() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now - start) / 86400000);
  const learnedSet = new Set((state && state.learned) || []);
  const targetSet = new Set(activeStudyLevels());
  const targetPool = KANJI.filter((k) => targetSet.has(k.level));
  const unlearnedTargetPool = targetPool.filter((k) => !learnedSet.has(k.char));
  const pool = unlearnedTargetPool.length
    ? unlearnedTargetPool
    : (targetPool.length ? targetPool : KANJI);
  const idx = Math.abs(day * 7 + now.getFullYear() + heroOffset) % pool.length;
  return pool[idx] || KANJI[0];
}

function refreshHeroCardInPlace() {
  const existing = document.getElementById("home-hero-card");
  if (!existing || typeof heroCardMarkup !== "function") {
    render(false);
    return;
  }
  const wrapper = document.createElement("div");
  wrapper.innerHTML = heroCardMarkup().trim();
  const nextCard = wrapper.firstElementChild;
  if (nextCard) {
    nextCard.classList.add("hero-swap-anim");
    existing.replaceWith(nextCard);
  }
}

function setupHeroAutoRotate() {
  if (heroAutoTimer) {
    clearInterval(heroAutoTimer);
    heroAutoTimer = null;
  }
  if (currentView !== "home" || !heroAutoRotate) return;
  heroAutoTimer = setInterval(() => {
    if (currentView !== "home" || !heroAutoRotate || sheetChar) return;
    heroOffset += 1;
    refreshHeroCardInPlace();
  }, 20000);
}

function greetingText() {
  const hour = new Date().getHours();
  if (hour < 11) return "おはよう · Good morning";
  if (hour < 18) return "こんにちは · Good afternoon";
  return "こんばんは · Good evening";
}

/* ---------- Rendering shell ---------- */

const viewEl = document.getElementById("view");

/* Step 53: position the floating pill of every iOS segmented control */
function syncSegmentedThumbs() {
  if (typeof document === "undefined" || !document.querySelectorAll) return;
  document.querySelectorAll(".seg-track").forEach((track) => {
    let thumb = track.querySelector(":scope > .seg-thumb");
    if (!thumb) {
      thumb = document.createElement("span");
      thumb.className = "seg-thumb";
      thumb.setAttribute("aria-hidden", "true");
      track.insertBefore(thumb, track.firstChild);
    }
    const active = track.querySelector(":scope > .chip.active, :scope > .sheet-tab-btn.active, :scope > .stage-tab-btn.active");
    if (!active) { thumb.style.opacity = "0"; return; }
    const tRect = track.getBoundingClientRect();
    const aRect = active.getBoundingClientRect();
    if (!aRect.width || !tRect.width) { thumb.style.opacity = "0"; return; }
    thumb.style.opacity = "1";
    thumb.style.width = aRect.width + "px";
    thumb.style.height = aRect.height + "px";
    thumb.style.transform = "translate(" + (aRect.left - tRect.left - track.clientLeft) + "px, " + (aRect.top - tRect.top - track.clientTop) + "px)";
  });
}

function render(animate = false) {
  const isQuizActive = !!(quiz && quiz.active);
  document.body.classList.toggle("quiz-focus", isQuizActive);

  document.querySelectorAll(".nav-item").forEach((btn) => {
    const navView = (currentView === "settings" || currentView === "profile")
      ? "more"
      : currentView === "life"
        ? "home"
        : ["words", "radicals", "grammar", "printable", "confusable", "kana"].includes(currentView)
          ? "browse"
          : currentView;
    const active = btn.dataset.nav === navView;
    btn.classList.toggle("active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });

  let html;
  if (isQuizActive) html = renderQuiz();
  else if (currentView === "browse") html = renderBrowse();
  else if (currentView === "radicals") html = renderRadicals();
  else if (currentView === "words") html = renderWords();
  else if (currentView === "life") html = renderLife();
  else if (currentView === "grammar") html = renderGrammar();
  else if (currentView === "reader") html = renderReader();
  else if (currentView === "printable") html = renderPrintable();
  else if (currentView === "confusable") html = renderConfusable();
  else if (currentView === "kana") html = renderKana();
  else if (currentView === "quiz") html = renderQuiz();
  else if (currentView === "profile") html = renderProfile();
  else if (currentView === "more") html = renderProfile();
  else if (currentView === "settings") html = renderSettings();
  else html = renderHome();

  let viewName = currentView;
  if (isQuizActive) viewName = "quiz-active";
  else if (currentView === "quiz" && quiz && quiz.done) viewName = "quiz-results";
  else if (currentView === "quiz") viewName = "quiz-setup";
  viewEl.dataset.view = viewName;
  if (document.body && document.body.dataset) document.body.dataset.view = viewName;

  viewEl.innerHTML = html;
  updateChrome();
  syncSegmentedThumbs();

  if (currentView === "radicals") filterRadicals();
  if (currentView === "browse") setupKanjiInfiniteScroll();
  if (currentView === "kana") {
    setupKanaCanvas();
    setTimeout(() => setupKanaCanvas(true), 60);
  }
  setupHeroAutoRotate();

  viewEl.classList.remove("animate");
  if (animate) {
    void viewEl.offsetWidth;
    viewEl.classList.add("animate");
  }
}

let kanjiBatchTimer = null;

function loadMoreKanji() {
  const list = filteredKanji();
  if (kanjiLimit >= list.length || kanjiBatchTimer) return;
  const grid = document.getElementById("kanji-grid");
  const prevLimit = kanjiLimit;
  const nextBatchSize = Math.min(72, list.length - prevLimit);
  if (!grid || nextBatchSize <= 0) return;

  if (typeof kanjiSkeletonMarkup === "function" && typeof window !== "undefined") {
    const skCount = Math.min(12, nextBatchSize);
    grid.insertAdjacentHTML("beforeend", kanjiSkeletonMarkup(skCount, "kanji-skeleton-batch"));
    const moreBtn = document.getElementById("kanji-more");
    if (moreBtn) {
      moreBtn.disabled = true;
      moreBtn.innerHTML = `<span>লোড হচ্ছে…</span>`;
    }
    kanjiBatchTimer = setTimeout(() => {
      kanjiBatchTimer = null;
      grid.querySelectorAll(".kanji-skeleton-batch").forEach((el) => el.remove());
      kanjiLimit = prevLimit + 72;
      const nextSlice = list.slice(prevLimit, kanjiLimit);
      if (nextSlice.length && typeof kanjiCardMarkup === "function") {
        grid.insertAdjacentHTML("beforeend", nextSlice.map((k, idx) => kanjiCardMarkup(k, idx)).join(""));
      }
      if (typeof syncKanjiPaginationUI === "function") {
        syncKanjiPaginationUI(list);
      }
    }, 130);
    return;
  }

  kanjiLimit += 72;
  const nextSlice = list.slice(prevLimit, kanjiLimit);
  if (nextSlice.length && typeof kanjiCardMarkup === "function") {
    grid.insertAdjacentHTML("beforeend", nextSlice.map((k, idx) => kanjiCardMarkup(k, idx)).join(""));
  } else {
    renderKanjiGrid({ showSkeleton: false });
    return;
  }
  if (typeof syncKanjiPaginationUI === "function") {
    syncKanjiPaginationUI(list);
  }
}

function setupKanjiInfiniteScroll() {
  if (kanjiObserver) {
    kanjiObserver.disconnect();
    kanjiObserver = null;
  }
  if (typeof IntersectionObserver === "undefined") return;
  const sentinel = document.getElementById("kanji-more-wrap");
  if (!sentinel || sentinel.classList.contains("hidden")) return;
  kanjiObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && currentView === "browse") {
          loadMoreKanji();
        }
      }
    },
    { rootMargin: "320px 0px" }
  );
  kanjiObserver.observe(sentinel);
}

function updateChrome() {
  const streakEl = document.getElementById("streak-count");
  if (streakEl) streakEl.textContent = streak();
  syncInstallButtonVisibility();
}

function snackbar(message, iconName = "check") {
  const el = document.getElementById("snackbar");
  if (!el) return;
  el.innerHTML = `${icon(iconName, 18)}<span>${message}</span>`;
  el.classList.add("show");
  clearTimeout(snackbarTimer);
  snackbarTimer = setTimeout(() => el.classList.remove("show"), 2500);
}

function hideSnackbar() {
  clearTimeout(snackbarTimer);
  const el = document.getElementById("snackbar");
  if (el && el.classList) el.classList.remove("show");
}

function setView(name, fromHistory = false) {
  hideSnackbar();
  const leavingQuiz = currentView === "quiz" && name !== "quiz";
  if (leavingQuiz && quiz) {
    snapshotQuiz();
  }
  if (leavingQuiz && quiz && quiz.active) {
    clearTimeout(quizTimer);
    quiz = null;
  }
  if (name === "quiz" && !fromHistory && quiz && !quiz.active) quiz = null;
  if (name === "browse" && !fromHistory) kanjiLimit = 72;
  closeSheet();
  if (name !== "reader") readerWordPopup = null;

  if (!fromHistory && currentView && currentView !== name) {
    viewHistory.push(currentView);
    if (viewHistory.length > 25) viewHistory.shift();
    globalThis.viewHistory = viewHistory;
    try {
      if (typeof window !== "undefined" && window.history && typeof window.history.pushState === "function") {
        window.history.pushState({ type: "app-view", view: name }, "");
      }
    } catch {}
  }

  currentView = name;
  render(true);
  // প্রথম ব্যবহারে প্রয়োজনীয় chunk on-demand লোড করি (step 9b)
  const neededChunks = name === "words" ? ["vocab"]
    : name === "life" ? ["vocab", "kanji"]
    : name === "grammar" ? ["grammar"]
    : name === "reader" ? ["vocab"]
    : name === "printable" ? ["kanji", "vocab"]
    : null;
  if (neededChunks && typeof ensureDataChunks === "function") ensureDataChunks(...neededChunks);
  if (!fromHistory && typeof window !== "undefined" && typeof window.scrollTo === "function") {
    window.scrollTo(0, 0);
  }
}

function jumpToBrowseKanji(char) {
  if (!char || typeof filteredKanji !== "function") return;
  const list = filteredKanji();
  const idx = list.findIndex((x) => x.char === char);
  if (idx >= 0 && idx >= kanjiLimit) {
    kanjiLimit = Math.max(72, Math.ceil((idx + 24) / 72) * 72);
  }
  if (currentView === "browse" && typeof renderKanjiGrid === "function") {
    renderKanjiGrid({ showSkeleton: false });
  }
  if (typeof document !== "undefined") {
    setTimeout(() => {
      const card = document.querySelector(`#kanji-grid [data-char="${char}"]`);
      if (card) {
        if (typeof card.scrollIntoView === "function") {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        card.classList.add("resume-card-highlight");
        setTimeout(() => card.classList.remove("resume-card-highlight"), 2200);
      }
    }, 60);
  }
}
globalThis.jumpToBrowseKanji = jumpToBrowseKanji;

/* ---------- Sheet ---------- */

function openKanji(char, fromHistory = false) {
  // Handle multi-char words from Reader (e.g., "行った", "素晴らしい")
  // Try to find vocab entry first, then fall back to first kanji
  let targetChar = char;
  if (char.length > 1) {
    const vocabMeaningMap = getVocabMeaningMap();
    if (vocabMeaningMap.has(char)) {
      // Found vocab entry, use its first kanji
      targetChar = char[0];
    } else {
      // No vocab entry, just use first kanji
      targetChar = char[0];
    }
  }
  const k = byChar[targetChar];
  if (!k) return;
  const wasOpen = !!sheetChar;
  if (!wasOpen) {
    sheetReturnFocus = document.activeElement;
    sheetOriginView = currentView;
    sheetOriginScroll = (typeof window !== "undefined" && typeof window.scrollY === "number") ? window.scrollY : 0;
    sheetOriginLimit = (typeof kanjiLimit === "number" && kanjiLimit > 0) ? kanjiLimit : 72;
    globalThis.sheetOriginView = sheetOriginView;
    sheetHistory = [];
  } else if (!fromHistory && sheetChar && sheetChar !== char) {
    const existingIndex = sheetHistory.indexOf(char);
    if (existingIndex >= 0) {
      // User tapped an earlier kanji in breadcrumb — truncate up to that point
      sheetHistory = sheetHistory.slice(0, existingIndex);
    } else {
      sheetHistory.push(sheetChar);
    }
  }
  sheetChar = char;
  sheetTab = "main";
  globalThis.sheetHistory = sheetHistory;

  try {
    if (!fromHistory && typeof window !== "undefined" && window.history && typeof window.history.pushState === "function") {
      window.history.pushState({ type: "kanji-sheet", char, originView: sheetOriginView }, "");
    }
  } catch {}

  const sheet = document.getElementById("sheet");
  const desktopMode = isDesktopSheetMode();
  sheet.innerHTML = sheetMarkup(k, desktopMode);
  if (sheetTab === "learn" || desktopMode) initStrokeViewer(k);
  applyDesktopSheetLayout(sheet, desktopMode);
  resetSheetScroll(sheet);
  sheet.classList.add("open");
  syncSegmentedThumbs();
  document.getElementById("scrim").classList.add("open");
  document.body.classList.add("sheet-open");

  const focusTarget = sheet.querySelector('[data-action="sheet-back"]') || sheet.querySelector('[data-action="close-sheet"]');
  if (focusTarget && !wasOpen) {
    focusTarget.focus({ preventScroll: true });
  }
  // শিটে কাঞ্জির বিস্তারিত ও শব্দ দেখাতে প্রয়োজনীয় chunk এসে গেলে রিফ্রেশ হবে
  if (typeof ensureDataChunks === "function") ensureDataChunks("kanji", "vocab");
}

function sheetBack() {
  if (sheetHistory && sheetHistory.length > 0) {
    const prevChar = sheetHistory.pop();
    globalThis.sheetHistory = sheetHistory;
    openKanji(prevChar, true);
    snackbar(`↩️ পূর্ববর্তী কাঞ্জিতে ফিরেছেন: ${prevChar}`, "eye");
  } else {
    const returnView = sheetOriginView || currentView || "home";
    const returnScroll = sheetOriginScroll || 0;
    const returnChar = sheetChar;
    if (returnView === "browse" && sheetOriginLimit > kanjiLimit) {
      kanjiLimit = sheetOriginLimit;
    }
    closeSheet();
    if (currentView !== returnView) {
      setView(returnView, true);
    }
    if (returnView === "browse" && returnChar) {
      jumpToBrowseKanji(returnChar);
    } else if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo(0, returnScroll);
    }
    snackbar(`↩️ ${viewDisplayName(returnView)}-এ ফিরেছেন`, "eye");
  }
}

function resetSheetScroll(sheet) {
  if (!sheet) return;
  sheet.scrollTop = 0;
  sheet.querySelectorAll(".sheet-aside, .sheet-panels, .sheet-tab-panel").forEach((el) => {
    el.scrollTop = 0;
  });
}

/* Step 57: desktop (≥1200px, fine pointer) one-page kanji sheet.
   Groups hero band; all other cards (incl. note/usage/FSRS) flow in balanced CSS multicol masonry.
   Mobile (<1200px) DOM is restored exactly, no data/FSRS/progress changes. */
let desktopSheetLayoutState = null;

/* Step 59 Option A: deterministic shortest-column packing.
   Blocks are placed in DOM order into the currently shortest of 3 columns. */
const MASONRY_LIST_SELECTOR = ".vocab-list, .sentence-list, .okuri-word-list, .sound-family-grid, .sound-family-exceptions, .radical-family, .derived-family-grid, .sheet-lookalike-grid, .component-chips";
const MASONRY_ATOMIC_SELECTOR = ".okuri-col, .kvf-equation-box, .reading-grid, .advanced-readings";
const MASONRY_TILE_PER_ROW = {
  "radical-family": 4,
  "sound-family-grid": 3,
  "sound-family-exceptions": 3,
  "derived-family-grid": 3,
  "sheet-lookalike-grid": 3,
  "component-chips": 3,
};

function expandPackableUnits(el, out, remember, wrappers) {
  if (!el.querySelector || !el.querySelector(MASONRY_LIST_SELECTOR)) {
    remember(el);
    out.push(el);
    return;
  }
  const head = el.querySelector(":scope > .panel-head, :scope > summary, :scope > .eyebrow");
  if (head) { remember(head); out.push(head); }
  const walk = (node) => {
    for (const child of Array.from(node.children)) {
      if (child === head) continue;
      if (child.matches(MASONRY_ATOMIC_SELECTOR)) { remember(child); out.push(child); continue; }
      if (child.matches(MASONRY_LIST_SELECTOR)) {
        const listName = child.className.split(/\s+/)[0];
        const perRow = MASONRY_TILE_PER_ROW[listName] || 0;
        const items = Array.from(child.children);
        if (perRow) {
          for (let i = 0; i < items.length; i += perRow) {
            const row = document.createElement("div");
            row.className = "masonry-tile-row masonry-tile-" + listName;
            items.slice(i, i + perRow).forEach((it) => { remember(it); row.append(it); });
            wrappers.push(row);
            out.push(row);
          }
        } else {
          items.forEach((it) => { remember(it); out.push(it); });
        }
      } else if (child.querySelector(MASONRY_LIST_SELECTOR)) {
        walk(child);
      } else {
        remember(child);
        out.push(child);
      }
    }
  };
  walk(el);
}

function packDesktopMasonry(cols, blocks, panels) {
  if (!cols || cols.length < 3) return;
  /* Measure while attached, then assign largest-first to the shortest column
     (deterministic LPT) and restore DOM order within each column. */
  const measured = blocks.map((el, idx) => ({ el, idx, h: el.getBoundingClientRect().height }));
  if (panels) {
    /* Keep original .sheet-tab-panel chunks attached (empty, display:contents)
       so mobile restore can put every card back into its original container. */
    cols.forEach((c) => { if (c.parentNode !== panels) panels.append(c); });
  }
  cols.forEach((c) => { c.replaceChildren(); });
  measured.sort((a, b) => b.h - a.h || a.idx - b.idx);
  for (const item of measured) {
    item.el.__masonryIdx = item.idx;
    let shortest = cols[0];
    for (const c of cols) if (c.offsetHeight < shortest.offsetHeight) shortest = c;
    shortest.append(item.el);
  }
  cols.forEach((c) => {
    const ordered = Array.from(c.children).sort((a, b) => (a.__masonryIdx ?? 0) - (b.__masonryIdx ?? 0));
    c.replaceChildren(...ordered);
  });
}

function isDesktopSheetMode() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    && window.matchMedia("(min-width: 1200px) and (hover: hover) and (pointer: fine)").matches;
}

function applyDesktopSheetLayout(sheet, desktopMode) {
  if (!sheet) return;
  if (!desktopMode) {
    const st = desktopSheetLayoutState;
    if (st && st.sheet === sheet) {
      sheet.querySelectorAll(".desktop-masonry-shell").forEach((el) => el.classList.remove("desktop-masonry-shell"));
      st.moves.forEach((entry, el) => {
        if (el.parentNode !== entry.parent) {
          const ref = entry.parent.children[entry.index] || null;
          entry.parent.insertBefore(el, ref);
        }
      });
      st.details.forEach((open, el) => { el.open = open; });
      st.hero.remove();
      if (st.bottom) st.bottom.remove();
      if (st.cols) st.cols.forEach((c) => c.remove());
      if (st.wrappers) st.wrappers.forEach((w) => w.remove());
      desktopSheetLayoutState = null;
    }
    sheet.querySelectorAll("[data-sheet-panel]").forEach((el) => {
      el.hidden = el.dataset.sheetPanel !== sheetTab;
    });
    return;
  }
  if (desktopSheetLayoutState && desktopSheetLayoutState.sheet === sheet && desktopSheetLayoutState.hero.isConnected) return;

  const heroHeader = sheet.querySelector(".sheet-hero-header");
  const mainWord = sheet.querySelector(".main-word-panel");
  const mainSentence = sheet.querySelector(".main-sentence-panel");
  const board = sheet.querySelector(".kanji-stage-container");
  const watchControls = sheet.querySelector("#watch-controls");
  const drawControls = sheet.querySelector("#draw-controls");
  const stageStatus = sheet.querySelector(".stage-status-line");
  const quickLang = sheet.querySelector(".quick-lang-pill-bar");
  const radicalFamily = sheet.querySelector(".aside-radical-family");
  const srs = sheet.querySelector(".aside-srs");
  const note = sheet.querySelector(".personal-note-panel");
  const usageNote = sheet.querySelector(".usage-note");
  const usage = usageNote ? (usageNote.closest("section.detail-panel") || usageNote.parentElement) : null;
  const radicalNote = sheet.querySelector(".radical-note");

  const moves = new Map();
  const remember = (el) => {
    if (el && el.parentNode) moves.set(el, { parent: el.parentNode, index: Array.prototype.indexOf.call(el.parentNode.children, el) });
  };
  [heroHeader, mainWord, mainSentence, board, watchControls, drawControls, stageStatus, quickLang, radicalFamily, srs, note, usage, radicalNote].forEach(remember);

  const details = new Map();
  sheet.querySelectorAll("details").forEach((d) => { details.set(d, d.open); d.open = true; });

  const hero = document.createElement("div");
  hero.className = "sheet-hero-band";
  const colA = document.createElement("div"); colA.className = "sheet-hero-col hero-col-a";
  const colB = document.createElement("div"); colB.className = "sheet-hero-col hero-col-b";
  const colC = document.createElement("div"); colC.className = "sheet-hero-col hero-col-c";
  hero.append(colA, colB, colC);
  if (heroHeader) colA.append(heroHeader);
  if (mainWord) colB.append(mainWord);
  if (mainSentence) colB.append(mainSentence);
  if (board) colC.append(board);

  const panels = sheet.querySelector(".sheet-panels");
  const hierarchy = sheet.querySelector(".kanji-hierarchy-bar");
  const anchor = hierarchy || sheet.querySelector(".sheet-top");
  if (anchor && anchor.nextSibling) anchor.parentNode.insertBefore(hero, anchor.nextSibling);
  else sheet.append(hero);
  const masonryLead = [watchControls, drawControls, stageStatus, quickLang, radicalFamily].filter(Boolean);
  if (panels && masonryLead.length) {
    const frag = document.createDocumentFragment();
    masonryLead.forEach((el) => frag.append(el));
    panels.prepend(frag);
  }
  /* Step 59 (Option A): bottom-band cards flow with the masonry; prev/next stays full width. */
  const masonryTail = [usage, radicalNote, srs, note].filter(Boolean);
  if (panels && masonryTail.length) {
    const frag = document.createDocumentFragment();
    masonryTail.forEach((el) => frag.append(el));
    panels.append(frag);
  }

  const blocks = [];
  const wrappers = [];
  if (panels) {
    const collect = (parent) => {
      for (const child of Array.from(parent.children)) {
        if (child.classList.contains("sheet-tab-panel")) collect(child);
        else if (!child.classList.contains("sheet-masonry-col")) expandPackableUnits(child, blocks, remember, wrappers);
      }
    };
    collect(panels);
  }
  const cols = [0, 1, 2].map(() => {
    const d = document.createElement("div");
    d.className = "sheet-masonry-col";
    return d;
  });
  /* Pass 1 attaches tile-row wrappers; pass 2 measures their real heights. */
  packDesktopMasonry(cols, blocks, panels);
  packDesktopMasonry(cols, blocks, panels);
  /* Step 60: emptied original shells must not occupy .sheet-panels grid cells,
     otherwise the 3 columns wrap into different rows (人: 2433px tail void).
     Keep them in the DOM (hidden on desktop only) for exact mobile restore. */
  if (panels) {
    panels.querySelectorAll(":scope > :not(.sheet-masonry-col), :scope > .sheet-tab-panel > *")
      .forEach((el) => el.classList.add("desktop-masonry-shell"));
  }

  desktopSheetLayoutState = { sheet, hero, moves, details, cols, blocks, wrappers };
}

if (typeof window !== "undefined") {
  const repackIfOpen = () => {
    const sheet = document.getElementById("sheet");
    const st = desktopSheetLayoutState;
    if (sheet && sheet.classList.contains("open") && st && st.sheet === sheet && st.cols && isDesktopSheetMode()) {
      packDesktopMasonry(st.cols, st.blocks, sheet.querySelector(".sheet-panels"));
    }
  };
  window.addEventListener("resize", () => {
    const sheet = document.getElementById("sheet");
    if (!sheet || !sheet.classList.contains("open")) return;
    const st = desktopSheetLayoutState;
    if (isDesktopSheetMode() && st && st.sheet === sheet && st.cols) repackIfOpen();
    else applyDesktopSheetLayout(sheet, isDesktopSheetMode());
  });
  window.addEventListener("load", repackIfOpen);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(repackIfOpen);
}

function refreshSheet() {
  if (!sheetChar) return;
  const sheet = document.getElementById("sheet");
  const activeBefore = sheet.querySelector('[data-sheet-panel="' + sheetTab + '"]');
  const panelScroll = activeBefore ? activeBefore.scrollTop : 0;
  const panelsBefore = sheet.querySelector(".sheet-panels");
  const panelsScroll = panelsBefore ? panelsBefore.scrollTop : 0;
  const k = byChar[sheetChar];
  const desktopMode = isDesktopSheetMode();
  sheet.innerHTML = sheetMarkup(k, desktopMode);
  if (sheetTab === "learn" || desktopMode) initStrokeViewer(k);
  applyDesktopSheetLayout(sheet, desktopMode);
  resetSheetScroll(sheet);
  syncSegmentedThumbs();
  const activeAfter = sheet.querySelector('[data-sheet-panel="' + sheetTab + '"]');
  if (activeAfter) activeAfter.scrollTop = panelScroll;
  const panelsAfter = sheet.querySelector(".sheet-panels");
  if (panelsAfter) panelsAfter.scrollTop = panelsScroll;
}

function switchSheetTab(tab) {
  if (!["main", "learn", "info"].includes(tab)) return;
  sheetTab = tab;
  const sheet = document.getElementById("sheet");
  if (!sheet) return;
  sheet.querySelectorAll("[data-sheet-panel]").forEach((el) => {
    el.hidden = el.dataset.sheetPanel !== tab;
  });
  sheet.querySelectorAll('[data-action="sheet-tab"]').forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });
  if (tab === "learn" && sheetChar && byChar[sheetChar]) initStrokeViewer(byChar[sheetChar]);
  resetSheetScroll(sheet);
  syncSegmentedThumbs();
}

function closeSheet(fromPopState = false) {
  if (!sheetChar) return;
  clearTimeout(strokeTimer);
  strokePlaying = false;
  sheetChar = null;
  sheetHistory = [];
  globalThis.sheetHistory = sheetHistory;
  document.getElementById("sheet").classList.remove("open");
  document.getElementById("scrim").classList.remove("open");
  document.body.classList.remove("sheet-open");
  if (sheetReturnFocus && typeof sheetReturnFocus.focus === "function") {
    sheetReturnFocus.focus({ preventScroll: true });
  }
  sheetReturnFocus = null;
}

function navigateSheetKanji(direction) {
  if (!sheetChar) return;
  let pool = KANJI;
  if (currentView === "browse" && typeof filteredKanji === "function") {
    const list = filteredKanji();
    if (list && list.length > 0) pool = list;
  }
  const idx = pool.findIndex((x) => x.char === sheetChar);
  if (idx < 0) {
    if (pool.length > 0) openKanji(pool[0].char);
    return;
  }
  const nextIdx = (idx + direction + pool.length) % pool.length;
  openKanji(pool[nextIdx].char);
}

function toggleFavorite(char) {
  const k = byChar[char];
  if (!k) return;
  const has = state.favorites.includes(char);
  state.favorites = has
    ? state.favorites.filter((c) => c !== char)
    : [...state.favorites, char];
  saveState();
  refreshSheet();
  render(false);
  snackbar(has ? `「${char}」removed from saved` : `「${char}」saved for review`, has ? "star" : "starFilled");
}

function toggleLearned(char) {
  const k = byChar[char];
  if (!k) return;
  const has = state.learned.includes(char);
  if (has) {
    state.learned = state.learned.filter((c) => c !== char);
    if (state.srs) {
      // Completely remove SRS data for this kanji
      delete state.srs[char];
    }
  } else {
    state.learned = [...state.learned, char];
    recordStudy();
    // Initialize SRS fresh at stage 1 (Apprentice I)
    if (!state.srs) state.srs = {};
    state.srs[char] = {
      d: fsrsInitDifficulty(3),
      s: fsrsInitStability(3),
      nextReview: Date.now() + 24 * 3600 * 1000,
      lastReview: Date.now(),
      streak: 1,
    };
  }
  saveState();
  refreshSheet();
  render(false);

  if (!has && state.learned.length === KANJI.length) {
    snackbar(`All ${KANJI.length} kanji learned — incredible!`, "trophy");
  } else {
    snackbar(has ? `「${char}」removed from learned` : `「${char}」marked as learned`, has ? "refresh" : "check");
  }
}

/* ---------- Kanji Stage (Stroke Order & Large Handwriting Practice Studio) ---------- */

let stageMode = "draw"; // "watch" | "draw" — Draw is the default for active recall
let canvasGuide = true;
let canvasXL = false;
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let drawnStrokes = []; // Array of strokes; each stroke is array of normalized { nx, ny }
let currentStrokePoints = [];
let practiceReps = []; // Up to 3 dataURLs of completed practice reps
const PEN_SIZES = [
  { id: "thin", label: "✒️ চিকন", width: 5.5 },
  { id: "medium", label: "✒️ মাঝারি", width: 8.5 },
  { id: "bold", label: "✒️ মোটা", width: 12 },
];
let penSizeIdx = 1;

function initStrokeViewer(k) {
  clearTimeout(strokeTimer);
  strokePlaying = false;
  canvasGuide = true;
  drawnStrokes = [];
  currentStrokePoints = [];
  practiceReps = [];

  const hasPaths = !!(k && k.strokeOrder && Array.isArray(k.strokeOrder.paths) && k.strokeOrder.paths.length);
  strokeTotal = hasPaths ? k.strokeOrder.paths.length : (k?.strokes || 1);
  strokeCurrentStep = 0;

  if (!hasPaths) {
    stageMode = "draw";
    setStageMode("draw");
    return;
  }

  stageMode = "draw";
  updateStrokeDisplay();
  setupPracticeCanvas();

  setStageMode("draw");
}

function strokeAutoStart() {
  if (stageMode !== "watch") return;
  clearTimeout(strokeTimer);
  strokePlaying = true;
  strokeCurrentStep = 0;
  updateStrokeDisplay();

  function next() {
    if (!strokePlaying || stageMode !== "watch") return;
    if (strokeCurrentStep < strokeTotal) {
      strokeCurrentStep += 1;
      updateStrokeDisplay();
      strokeTimer = setTimeout(next, 650);
    } else {
      strokePlaying = false;
      updateStrokeDisplay();
    }
  }
  strokeTimer = setTimeout(next, 300);
}

function updateStrokeDisplay() {
  const paths = document.querySelectorAll(".stage-stroke-path");
  paths.forEach((p, idx) => {
    const strokeNum = idx + 1;
    p.classList.remove("is-completed", "is-active", "is-hidden", "is-coach-next", "is-coach-done");
    if (strokeNum < strokeCurrentStep) {
      p.classList.add("is-completed");
    } else if (strokeNum === strokeCurrentStep) {
      p.classList.add("is-active");
    } else {
      p.classList.add("is-hidden");
    }
  });

  const stepCount = document.getElementById("stroke-step-count");
  if (stepCount) stepCount.textContent = strokeCurrentStep;

  const playBtnText = document.getElementById("stage-play-text");
  if (playBtnText) playBtnText.textContent = strokePlaying ? "Pause" : "Play";
}

function strokeStep(delta) {
  clearTimeout(strokeTimer);
  strokePlaying = false;
  strokeCurrentStep = Math.max(0, Math.min(strokeTotal, strokeCurrentStep + delta));
  updateStrokeDisplay();
}

function strokePlay() {
  if (strokePlaying) {
    clearTimeout(strokeTimer);
    strokePlaying = false;
    updateStrokeDisplay();
    return;
  }
  if (strokeCurrentStep >= strokeTotal) {
    strokeCurrentStep = 0;
  }
  strokePlaying = true;
  updateStrokeDisplay();

  function next() {
    if (!strokePlaying) return;
    if (strokeCurrentStep < strokeTotal) {
      strokeCurrentStep += 1;
      updateStrokeDisplay();
      strokeTimer = setTimeout(next, 650);
    } else {
      strokePlaying = false;
      updateStrokeDisplay();
    }
  }
  strokeTimer = setTimeout(next, 250);
}

function strokeReplay() {
  clearTimeout(strokeTimer);
  strokePlaying = true;
  strokeCurrentStep = 0;
  updateStrokeDisplay();
  strokeAutoStart();
}

function strokeToggleNumbers() {
  strokeShowNumbers = !strokeShowNumbers;
  const numGroup = document.getElementById("stage-num-group");
  if (numGroup) numGroup.style.display = strokeShowNumbers ? "" : "none";
  document.querySelectorAll('[data-action="stroke-toggle-numbers"]').forEach((btn) => {
    btn.classList.toggle("active", strokeShowNumbers);
  });
}

/* ---------- Large Handwriting Practice Studio ---------- */

function syncPracticeStrokeCoach() {
  const doneCount = drawnStrokes.length;
  const total = strokeTotal || 1;
  const nextStrokeNum = doneCount + 1;

  const stepCount = document.getElementById("stroke-step-count");
  if (stepCount) stepCount.textContent = Math.min(doneCount, total);

  const coachBar = document.getElementById("practice-coach-bar");
  const coachText = document.getElementById("practice-coach-text");
  if (coachText) {
    if (doneCount === 0) {
      coachText.innerHTML = `বড় বোর্ডে আঙুল বা মাউস টেনে লিখুন — <strong>১নং দাগ</strong> দিয়ে শুরু করুন (০/${total})`;
      if (coachBar) coachBar.classList.remove("is-complete");
    } else if (doneCount < total) {
      coachText.innerHTML = `দারুণ! এখন <strong>${nextStrokeNum}নং দাগটি</strong> টানুন (${doneCount}/${total} দাগ সম্পন্ন)`;
      if (coachBar) coachBar.classList.remove("is-complete");
    } else {
      coachText.innerHTML = `✨ সব দাগ সম্পন্ন (${doneCount}/${total})! নিচে <strong>"খাতায় তুলুন"</strong> চাপুন বা আবার লিখুন`;
      if (coachBar) coachBar.classList.add("is-complete");
    }
  }

  // Highlight next target stroke on the guide SVG
  const paths = document.querySelectorAll(".stage-stroke-path");
  paths.forEach((p, idx) => {
    const sNum = idx + 1;
    p.classList.remove("is-hidden", "is-active", "is-completed", "is-coach-next", "is-coach-done");
    if (sNum <= doneCount) {
      p.classList.add("is-coach-done");
    } else if (sNum === nextStrokeNum) {
      p.classList.add("is-coach-next");
    } else {
      p.classList.add("is-completed");
    }
  });

  // Highlight current stroke number badge
  document.querySelectorAll(".stage-num-badge").forEach((badge) => {
    const bNum = parseInt(badge.getAttribute("data-num-stroke"), 10);
    badge.classList.toggle("is-next-num", bNum === nextStrokeNum);
  });
}

function setStageMode(mode) {
  stageMode = mode;
  const container = document.getElementById("kanji-stage-container");
  const svg = document.getElementById("stage-stroke-svg");
  const staticChar = document.getElementById("stage-static-char");
  const canvas = document.getElementById("practice-canvas");
  const watchBar = document.getElementById("watch-controls");
  const drawBar = document.getElementById("draw-controls");
  const tabWatch = document.getElementById("tab-watch-btn");
  const tabDraw = document.getElementById("tab-draw-btn");

  if (mode === "draw") {
    clearTimeout(strokeTimer);
    strokePlaying = false;
    if (container) {
      container.classList.add("is-practice-mode");
      container.classList.toggle("is-xl-board", canvasXL);
    }
    if (tabWatch) tabWatch.classList.remove("active");
    if (tabDraw) tabDraw.classList.add("active");
    if (watchBar) watchBar.style.display = "none";
    if (drawBar) drawBar.style.display = "flex";
    if (canvas) canvas.style.display = "block";
    if (svg) {
      svg.classList.add("guide-mode");
      svg.style.display = canvasGuide ? "block" : "none";
      // Automatically show stroke numbers in practice mode so users know where to start
      const numGroup = document.getElementById("stage-num-group");
      if (numGroup && strokeShowNumbers) numGroup.style.display = "";
    }
    if (staticChar) {
      staticChar.classList.add("guide-watermark");
      staticChar.style.opacity = canvasGuide ? "0.18" : "0";
    }
    syncPracticeStrokeCoach();
    setupPracticeCanvas(true);
    setTimeout(() => setupPracticeCanvas(true), 60);
  } else {
    // mode === "watch"
    if (container) {
      container.classList.remove("is-practice-mode", "is-xl-board");
    }
    if (tabWatch) tabWatch.classList.add("active");
    if (tabDraw) tabDraw.classList.remove("active");
    if (watchBar) watchBar.style.display = "flex";
    if (drawBar) drawBar.style.display = "none";
    if (canvas) canvas.style.display = "none";
    if (svg) {
      svg.classList.remove("guide-mode");
      svg.style.display = "block";
    }
    if (staticChar) {
      staticChar.classList.remove("guide-watermark");
      staticChar.style.opacity = "1";
    }
    strokeCurrentStep = strokeTotal;
    updateStrokeDisplay();
  }
}

function redrawPracticeCanvas() {
  const canvas = document.getElementById("practice-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.width / dpr;
  const h = canvas.height / dpr;

  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = PEN_SIZES[penSizeIdx].width;
  ctx.strokeStyle = UI_PALETTE.success;
  ctx.shadowColor = UI_PALETTE.successGlow;
  ctx.shadowBlur = 4;

  drawnStrokes.forEach((stroke) => {
    if (!stroke.length) return;
    ctx.beginPath();
    const p0 = stroke[0];
    ctx.moveTo(p0.nx * w, p0.ny * h);
    if (stroke.length === 1) {
      ctx.lineTo(p0.nx * w, p0.ny * h);
    } else {
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].nx * w, stroke[i].ny * h);
      }
    }
    ctx.stroke();
  });
}

function setupPracticeCanvas(preserveStrokes = false) {
  const canvas = document.getElementById("practice-canvas");
  if (!canvas) return;
  const stage = document.getElementById("kanji-stage");
  const rect = (stage || canvas).getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(rect.width || 300, 200);
  const h = Math.max(rect.height || 300, 200);

  canvas.width = w * dpr;
  canvas.height = h * dpr;

  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = PEN_SIZES[penSizeIdx].width;
  ctx.strokeStyle = UI_PALETTE.success;
  ctx.shadowColor = UI_PALETTE.successGlow;
  ctx.shadowBlur = 4;

  if (preserveStrokes && drawnStrokes.length > 0) {
    redrawPracticeCanvas();
  }

  canvas.onpointerdown = (e) => {
    isDrawing = true;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    const r = canvas.getBoundingClientRect();
    const cw = r.width || w;
    const ch = r.height || h;
    lastX = e.clientX - r.left;
    lastY = e.clientY - r.top;
    currentStrokePoints = [{ nx: lastX / cw, ny: lastY / ch }];

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = PEN_SIZES[penSizeIdx].width;
    ctx.strokeStyle = UI_PALETTE.success;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(lastX, lastY);
    ctx.stroke();
  };

  canvas.onpointermove = (e) => {
    if (!isDrawing) return;
    const r = canvas.getBoundingClientRect();
    const cw = r.width || w;
    const ch = r.height || h;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    currentStrokePoints.push({ nx: x / cw, ny: y / ch });

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastX = x;
    lastY = y;
  };

  const finishStroke = (e) => {
    if (!isDrawing) return;
    isDrawing = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch {}
    if (currentStrokePoints.length > 0) {
      drawnStrokes.push(currentStrokePoints);
      currentStrokePoints = [];
      syncPracticeStrokeCoach();
    }
  };

  canvas.onpointerup = finishStroke;
  canvas.onpointercancel = finishStroke;
}

function undoPracticeStroke() {
  if (!drawnStrokes.length) {
    snackbar("মোছার মতো কোনো দাগ নেই", "info");
    return;
  }
  drawnStrokes.pop();
  redrawPracticeCanvas();
  clearStrokeCheckOverlay();
  syncPracticeStrokeCoach();
}

function clearPracticeCanvas() {
  drawnStrokes = [];
  currentStrokePoints = [];
  redrawPracticeCanvas();
  clearStrokeCheckOverlay();
  syncPracticeStrokeCoach();
}

function togglePracticeGuide() {
  canvasGuide = !canvasGuide;
  const svg = document.getElementById("stage-stroke-svg");
  if (svg) svg.style.display = canvasGuide ? "block" : "none";
  const staticChar = document.getElementById("stage-static-char");
  if (staticChar) staticChar.style.opacity = canvasGuide ? "0.18" : "0";
  const btn = document.getElementById("canvas-guide-btn");
  if (btn) btn.classList.toggle("active", canvasGuide);
  const memBtn = document.getElementById("canvas-memory-btn");
  if (memBtn) {
    memBtn.classList.toggle("active", !canvasGuide);
    memBtn.textContent = canvasGuide ? "🧠 না দেখে লিখুন" : "👁️ মিলিয়ে দেখুন";
  }
}

/* ---------- Heuristic stroke validation (Change 4) ---------- */

const STROKE_VIEWBOX = 109; // SVG viewBox hardcoded in stage markup ("0 0 109 109")
const STROKE_POS_TOLERANCE = STROKE_VIEWBOX * 0.15; // 15% of viewBox ≈ 16 units
const STROKE_DIR_TOLERANCE_DEG = 45;

function pathStartPoint(d) {
  const m = d.match(/M\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/i);
  return m ? { x: parseFloat(m[1]), y: parseFloat(m[2]) } : null;
}

function pathEndPoint(d) {
  const nums = d.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return null;
  return { x: parseFloat(nums[nums.length - 2]), y: parseFloat(nums[nums.length - 1]) };
}

function angleBetweenDeg(x1, y1, x2, y2) {
  return Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
}

function angleDiffDeg(a, b) {
  let diff = Math.abs(a - b) % 360;
  if (diff > 180) diff = 360 - diff;
  return diff;
}

function validateStrokes(drawnStrokes, expectedPaths) {
  const expected = expectedPaths.length;
  const drawn = drawnStrokes.length;

  // 1. Stroke count score
  const strokeCountScore = Math.max(0, 1 - Math.abs(drawn - expected) / expected);

  // 2 & 3. Start/end position + direction per stroke (pair drawn stroke i with expected path i)
  const compareN = Math.min(drawn, expected);
  let matchingPositions = 0;
  let correctDirections = 0;
  const perStroke = []; // { pos: bool, dir: bool } for visual highlighting

  for (let i = 0; i < compareN; i++) {
    const dStroke = drawnStrokes[i];
    const expStart = pathStartPoint(expectedPaths[i]);
    const expEnd = pathEndPoint(expectedPaths[i]);
    if (!dStroke.length || !expStart || !expEnd) {
      perStroke.push({ pos: false, dir: false });
      continue;
    }
    const drStart = { x: dStroke[0].nx * STROKE_VIEWBOX, y: dStroke[0].ny * STROKE_VIEWBOX };
    const drEndPt = dStroke[dStroke.length - 1];
    const drEnd = { x: drEndPt.nx * STROKE_VIEWBOX, y: drEndPt.ny * STROKE_VIEWBOX };

    const distStart = Math.hypot(drStart.x - expStart.x, drStart.y - expStart.y);
    const distEnd = Math.hypot(drEnd.x - expEnd.x, drEnd.y - expEnd.y);
    const posOk = distStart < STROKE_POS_TOLERANCE && distEnd < STROKE_POS_TOLERANCE;
    if (posOk) matchingPositions++;

    const drawnAngle = angleBetweenDeg(drStart.x, drStart.y, drEnd.x, drEnd.y);
    const expectedAngle = angleBetweenDeg(expStart.x, expStart.y, expEnd.x, expEnd.y);
    const dirOk = angleDiffDeg(drawnAngle, expectedAngle) < STROKE_DIR_TOLERANCE_DEG;
    if (dirOk) correctDirections++;

    perStroke.push({ pos: posOk, dir: dirOk });
  }

  const positionScore = expected > 0 ? matchingPositions / expected : 0;
  const directionScore = expected > 0 ? correctDirections / expected : 0;
  const finalScore = strokeCountScore * 0.3 + positionScore * 0.5 + directionScore * 0.2;

  let feedback;
  if (finalScore > 0.7) feedback = "চমৎকার! (Excellent!)";
  else if (finalScore > 0.5) feedback = "ভালো! কিছু স্ট্রোক উন্নত করো (Good! Improve some strokes)";
  else feedback = "আবার চেষ্টা করো (Try again)";

  return { strokeCountScore, positionScore, directionScore, finalScore, feedback, perStroke };
}

function checkPracticeStrokes() {
  const kanji = sheetChar && byChar[sheetChar];
  const paths = kanji && kanji.strokeOrder && kanji.strokeOrder.paths;
  if (!paths || !paths.length) {
    snackbar("এই কাঞ্জির স্ট্রোক ডেটা নেই, যাচাই করা যাবে না", "info");
    return;
  }
  if (!drawnStrokes.length) {
    snackbar("আগে ক্যানভাসে কাঞ্জিটি লিখুন, তারপর মিলিয়ে দেখুন", "info");
    return;
  }

  const result = validateStrokes(drawnStrokes, paths);
  const pct = Math.round(result.finalScore * 100);

  const coachText = document.getElementById("practice-coach-text");
  if (coachText) {
    const emoji = result.finalScore > 0.7 ? "🎉" : result.finalScore > 0.5 ? "👍" : "💪";
    coachText.innerHTML = `${emoji} <strong>${result.feedback}</strong> — স্কোর: <strong>${pct}%</strong> <span style="opacity:.75">(দাগ ${drawnStrokes.length}/${paths.length} • অবস্থান ${Math.round(result.positionScore * 100)}% • দিক ${Math.round(result.directionScore * 100)}%)</span>`;
  }
  snackbar(`${result.feedback} (${pct}%)`, result.finalScore > 0.7 ? "sparkles" : result.finalScore > 0.5 ? "info" : "error");

  // Visual feedback: show expected paths as semi-transparent overlay, highlight deviating strokes
  if (result.finalScore <= 0.7) showStrokeCheckOverlay(result);
}

let strokeCheckOverlayActive = false;

function showStrokeCheckOverlay(result) {
  const svg = document.getElementById("stage-stroke-svg");
  if (!svg) return;
  canvasGuide = true;
  svg.style.display = "block";
  const staticChar = document.getElementById("stage-static-char");
  if (staticChar) staticChar.style.opacity = "0.18";
  const guideBtn = document.getElementById("canvas-guide-btn");
  if (guideBtn) guideBtn.classList.add("active");

  // Dim expected paths to a semi-transparent overlay
  svg.querySelectorAll(".stage-stroke-path").forEach((p) => {
    p.style.opacity = "0.3";
    p.style.stroke = UI_PALETTE.primary;
  });
  // Highlight strokes that deviated most (position mismatch) in red
  svg.querySelectorAll(".stage-stroke-path").forEach((p, i) => {
    const info = result.perStroke[i];
    if (info && !info.pos) {
      p.style.opacity = "0.85";
      p.style.stroke = UI_PALETTE.danger;
    }
  });
  strokeCheckOverlayActive = true;
}

function clearStrokeCheckOverlay() {
  if (!strokeCheckOverlayActive) return;
  strokeCheckOverlayActive = false;
  const svg = document.getElementById("stage-stroke-svg");
  if (svg) {
    svg.querySelectorAll(".stage-stroke-path").forEach((p) => {
      p.style.opacity = "";
      p.style.stroke = "";
    });
  }
}

function togglePracticeMemoryTest() {
  if (canvasGuide) {
    // Enter blind memory test mode: hide guide & clear canvas so user draws from memory
    clearPracticeCanvas();
    canvasGuide = false;
    const svg = document.getElementById("stage-stroke-svg");
    if (svg) svg.style.display = "none";
    const staticChar = document.getElementById("stage-static-char");
    if (staticChar) staticChar.style.opacity = "0";
    const guideBtn = document.getElementById("canvas-guide-btn");
    if (guideBtn) guideBtn.classList.remove("active");
    const memBtn = document.getElementById("canvas-memory-btn");
    if (memBtn) {
      memBtn.classList.add("active");
      memBtn.textContent = "👁️ মিলিয়ে দেখুন";
    }
    const coachText = document.getElementById("practice-coach-text");
    if (coachText) {
      coachText.innerHTML = `🧠 <strong>স্মৃতি পরীক্ষা মোড:</strong> গাইড ছাড়া না দেখে কাঞ্জিটি লিখুন, এরপর <strong>"👁️ মিলিয়ে দেখুন"</strong> চাপুন!`;
    }
    snackbar("🧠 না দেখে লেখার পরীক্ষা শুরু! লেখার পর 'মিলিয়ে দেখুন' চাপুন।", "sparkles");
  } else {
    // Reveal guide overlay under the user's drawing to compare accuracy!
    canvasGuide = true;
    const svg = document.getElementById("stage-stroke-svg");
    if (svg) svg.style.display = "block";
    const staticChar = document.getElementById("stage-static-char");
    if (staticChar) staticChar.style.opacity = "0.28";
    const guideBtn = document.getElementById("canvas-guide-btn");
    if (guideBtn) guideBtn.classList.add("active");
    const memBtn = document.getElementById("canvas-memory-btn");
    if (memBtn) {
      memBtn.classList.remove("active");
      memBtn.textContent = "🧠 না দেখে লিখুন";
    }
    const coachText = document.getElementById("practice-coach-text");
    if (coachText) {
      coachText.innerHTML = `👁️ আসল কাঞ্জির সাথে আপনার হাতের লেখা মিলিয়ে দেখুন! খুশি হলে <strong>"খাতায় তুলুন"</strong> চাপুন।`;
    }
    snackbar("👁️ আসল কাঞ্জি গাইড দেখানো হয়েছে — আপনার লেখার সাথে মিলিয়ে নিন!", "check");
  }
}

function cyclePracticePenSize() {
  penSizeIdx = (penSizeIdx + 1) % PEN_SIZES.length;
  const btn = document.getElementById("canvas-pen-btn");
  if (btn) btn.textContent = PEN_SIZES[penSizeIdx].label;
  redrawPracticeCanvas();
}

function togglePracticeXL() {
  canvasXL = !canvasXL;
  const container = document.getElementById("kanji-stage-container");
  if (container) container.classList.toggle("is-xl-board", canvasXL);
  const btn = document.getElementById("canvas-xl-btn");
  if (btn) {
    btn.classList.toggle("active", canvasXL);
    btn.textContent = canvasXL ? "⛶ স্বাভাবিক আকার" : "⛶ আরও বড়";
  }
  setTimeout(() => setupPracticeCanvas(true), 60);
}

function savePracticeRep() {
  const canvas = document.getElementById("practice-canvas");
  if (!canvas || drawnStrokes.length === 0) {
    snackbar("আগে বোর্ডে কাঞ্জিটি লিখুন, তারপর 'খাতায় তুলুন' চাপুন!", "info");
    return;
  }
  const dataUrl = canvas.toDataURL("image/png");
  if (practiceReps.length >= 3) {
    practiceReps = [];
    for (let i = 0; i < 3; i++) {
      const img = document.getElementById(`pn-img-${i}`);
      const slot = document.getElementById(`pn-slot-${i}`);
      if (img) {
        img.src = "";
        img.classList.add("hidden");
      }
      if (slot) slot.classList.remove("filled");
    }
  }

  const slotIdx = practiceReps.length;
  practiceReps.push(dataUrl);

  if (sheetChar) {
    if (!state.practicedCounts) state.practicedCounts = {};
    state.practicedCounts[sheetChar] = (Number(state.practicedCounts[sheetChar]) || 0) + 1;
    saveState();
  }

  const imgEl = document.getElementById(`pn-img-${slotIdx}`);
  const slotEl = document.getElementById(`pn-slot-${slotIdx}`);
  if (imgEl) {
    imgEl.src = dataUrl;
    imgEl.classList.remove("hidden");
  }
  if (slotEl) {
    slotEl.classList.add("filled");
  }

  const repCountEl = document.getElementById("pn-rep-count");
  const bnDigits = ["০", "১", "২", "৩"];
  if (repCountEl) {
    repCountEl.textContent = `${bnDigits[practiceReps.length]} / ৩ বার সম্পন্ন`;
  }

  clearPracticeCanvas();

  if (practiceReps.length === 3) {
    snackbar("🎉 অসাধারণ! আপনি ৩ বার কাঞ্জিটি লিখে অনুশীলন সম্পন্ন করেছেন!", "trophy");
  } else {
    snackbar(`✓ ${bnDigits[practiceReps.length]}ম বার খাতায় জমা হয়েছে! এবার পরের বার লিখুন।`, "check");
  }
}

/* ---------- Hiragana & Katakana Studio Drawing Board ---------- */

let kanaDrawnStrokes = [];
let kanaCurrentPoints = [];
let kanaIsDrawing = false;
let kanaLastX = 0;
let kanaLastY = 0;
let kanaCanvasGuide = true;

function redrawKanaCanvas() {
  const canvas = document.getElementById("kana-practice-canvas");
  if (!canvas || typeof canvas.getContext !== "function") return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  const w = canvas.width / dpr;
  const h = canvas.height / dpr;

  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 8;
  ctx.strokeStyle = UI_PALETTE.success;
  ctx.shadowColor = UI_PALETTE.successGlow;
  ctx.shadowBlur = 4;

  kanaDrawnStrokes.forEach((stroke) => {
    if (!stroke.length) return;
    ctx.beginPath();
    const p0 = stroke[0];
    ctx.moveTo(p0.nx * w, p0.ny * h);
    if (stroke.length === 1) {
      ctx.lineTo(p0.nx * w, p0.ny * h);
    } else {
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].nx * w, stroke[i].ny * h);
      }
    }
    ctx.stroke();
  });
}

function setupKanaCanvas(preserveStrokes = false) {
  const canvas = document.getElementById("kana-practice-canvas");
  if (!canvas || typeof canvas.getContext !== "function") return;
  const stage = document.getElementById("kana-draw-stage");
  const rect = (stage && typeof stage.getBoundingClientRect === "function")
    ? stage.getBoundingClientRect()
    : { width: 220, height: 220 };
  const dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  const w = Math.max(rect.width || 220, 180);
  const h = Math.max(rect.height || 220, 180);

  if (!preserveStrokes) {
    kanaDrawnStrokes = [];
    kanaCurrentPoints = [];
  }

  canvas.width = w * dpr;
  canvas.height = h * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 8;
  ctx.strokeStyle = UI_PALETTE.success;
  ctx.shadowColor = UI_PALETTE.successGlow;
  ctx.shadowBlur = 4;

  if (preserveStrokes && kanaDrawnStrokes.length > 0) {
    redrawKanaCanvas();
  }

  canvas.onpointerdown = (e) => {
    kanaIsDrawing = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    const r = canvas.getBoundingClientRect();
    const cw = r.width || w;
    const ch = r.height || h;
    kanaLastX = e.clientX - r.left;
    kanaLastY = e.clientY - r.top;
    kanaCurrentPoints = [{ nx: kanaLastX / cw, ny: kanaLastY / ch }];

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;
    ctx.strokeStyle = UI_PALETTE.success;
    ctx.beginPath();
    ctx.moveTo(kanaLastX, kanaLastY);
    ctx.lineTo(kanaLastX, kanaLastY);
    ctx.stroke();
  };

  canvas.onpointermove = (e) => {
    if (!kanaIsDrawing) return;
    const r = canvas.getBoundingClientRect();
    const cw = r.width || w;
    const ch = r.height || h;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    kanaCurrentPoints.push({ nx: x / cw, ny: y / ch });

    ctx.beginPath();
    ctx.moveTo(kanaLastX, kanaLastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    kanaLastX = x;
    kanaLastY = y;
  };

  const finishStroke = (e) => {
    if (!kanaIsDrawing) return;
    kanaIsDrawing = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    if (kanaCurrentPoints.length > 0) {
      kanaDrawnStrokes.push(kanaCurrentPoints);
      kanaCurrentPoints = [];
    }
  };

  canvas.onpointerup = finishStroke;
  canvas.onpointercancel = finishStroke;
}

function undoKanaStroke() {
  if (!kanaDrawnStrokes.length) {
    snackbar("মোছার মতো কোনো দাগ নেই", "info");
    return;
  }
  kanaDrawnStrokes.pop();
  redrawKanaCanvas();
}

function clearKanaCanvas() {
  kanaDrawnStrokes = [];
  kanaCurrentPoints = [];
  redrawKanaCanvas();
}

function toggleKanaGuide() {
  kanaCanvasGuide = !kanaCanvasGuide;
  const wm = document.getElementById("kana-guide-watermark");
  if (wm && wm.style) wm.style.opacity = kanaCanvasGuide ? "0.2" : "0";
  const btn = document.getElementById("kana-guide-btn");
  if (btn && btn.classList) btn.classList.toggle("active", kanaCanvasGuide);
}

function startKanaQuiz() {
  if (typeof KANA_DATA === "undefined" || !Array.isArray(KANA_DATA)) return;
  const isKata = typeof kanaScript !== "undefined" && kanaScript === "kata";
  const grp = typeof kanaGroup !== "undefined" ? kanaGroup : "all";
  const list = grp === "all" ? KANA_DATA : KANA_DATA.filter((item) => item.group === grp);
  const pool = shuffle(list.length >= 4 ? list : KANA_DATA).slice(0, 12);

  const questions = pool.map((item) => {
    const ch = isKata ? item.kata : item.hira;
    const answer = `${item.bn} (${item.romaji})`;
    const distractorItems = shuffle(KANA_DATA.filter((x) => x.romaji !== item.romaji)).slice(0, 3);
    const distractors = distractorItems.map((x) => `${x.bn} (${x.romaji})`);
    return {
      char: ch,
      answer,
      acceptedAnswers: [answer],
      meaning: `${item.bn} (${item.romaji})`,
      meaningEn: isKata ? `Hiragana: ${item.hira}` : `Katakana: ${item.kata}`,
      promptText: ch,
      promptEn: isKata ? "কাতাকানা (Katakana)" : "হিরাগানা (Hiragana)",
      sentencePrompt: "",
      sentenceBn: "",
      mondaiType: isKata ? "カタカナ · Katakana Quiz" : "ひらがな · Hiragana Quiz",
      tts: item.hira,
      level: "N5",
      options: shuffle([answer, ...distractors]),
    };
  });

  quiz = {
    active: true,
    done: false,
    level: "N5",
    mode: "meaning",
    category: "all",
    questions,
    index: 0,
    score: 0,
    selected: null,
    answers: [],
    timeLeft: null,
  };
  currentView = "quiz";
  render(true);
  window.scrollTo(0, 0);
}

/* ---------- Weak-spot helpers ( kevala state.reviewLog thiene derived; kono state format badal na ) ---------- */
function weakSpotCounts(days = 7) {
  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const counts = new Map();
  for (const e of (Array.isArray(state.reviewLog) ? state.reviewLog : [])) {
    if (Number(e.g) !== 1 || Number(e.t) < cutoff) continue;
    const ch = e.c || "";
    if (ch && byChar[ch]) counts.set(ch, (counts.get(ch) || 0) + 1);
  }
  return counts;
}

function weeklyWeakSpotChars() {
  return [...weakSpotCounts(7).entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([ch]) => ch);
}

function startWeakSpotReview() {
  const chars = weeklyWeakSpotChars();
  let pool = chars.map((c) => byChar[c]).filter(Boolean).slice(0, 20);
  if (!pool.length) pool = srsDueKanji();
  if (!pool.length) {
    snackbar("দুর্বল বিন্দু বা রিভিশন বাকি নেই!", "check");
    return;
  }
  startQuiz("all", "flashcard", "all", pool, { gradeSrs: true, weakSpot: true });
}

function startConfusableQuiz(charsStr) {
  let poolChars = [];
  if (charsStr) {
    poolChars = charsStr.split(",").map((s) => s.trim()).filter(Boolean);
  } else if (typeof CONFUSABLE_GROUPS !== "undefined") {
    const curLvl = typeof confusableLevel !== "undefined" ? confusableLevel : "all";
    for (const g of CONFUSABLE_GROUPS) {
      const inLvl = Array.isArray(g.levels) ? g.levels.includes(curLvl) : g.level === curLvl;
      if (curLvl === "all" || inLvl) {
        poolChars.push(...g.chars);
      }
    }
  }
  /* ভুল হয়েছে এমন যমজ কাঞ্জি আগে আসবে (সাপ্তাহিক weak-spot থেকে) */
  let uniqueChars = [...new Set(poolChars)];
  if (!charsStr) {
    const weakSet = new Set(weeklyWeakSpotChars());
    uniqueChars.sort((a, b) => (weakSet.has(b) ? 1 : 0) - (weakSet.has(a) ? 1 : 0));
  }
  const pool = uniqueChars.map((c) => byChar[c]).filter(Boolean);
  if (!pool.length) {
    snackbar("কোনো যমজ কাঞ্জি পাওয়া যায়নি!", "info");
    return;
  }
  const groupsList = typeof CONFUSABLE_GROUPS !== "undefined" ? CONFUSABLE_GROUPS : [];
  const exactGroup = charsStr ? groupsList.find((g) => g.chars.filter((c) => byChar[c]).join(",") === charsStr) : null;
  const twinPartnerMap = {};
  const twinTipMap = {};
  for (const k of pool) {
    const grp = exactGroup || groupsList.find((g) => g.chars.includes(k.char));
    twinPartnerMap[k.char] = grp ? grp.chars.filter((x) => x !== k.char && byChar[x]) : [];
    twinTipMap[k.char] = grp ? grp.tipBn : "";
  }
  startQuiz("all", "reverse", "all", pool, { confusableQuiz: true, twinPartnerMap, twinTipMap });
}

/* ---------- Quiz & SRS Engine ---------- */

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startSrsReview() {
  const pool = srsDueKanji().sort((a, b) => (state.srs[a.char]?.nextReview || 0) - (state.srs[b.char]?.nextReview || 0));
  if (!pool.length) {
    snackbar("কোনো রিভিশন বাকি নেই! সব আপ-টু-ডেট।", "check");
    return;
  }
  startQuiz("all", "flashcard", "all", pool, { gradeSrs: true });
}

/* Step 14 (ক): Life track due review — filters the SAME due pool by domain kanji.
   No FSRS weights/formulas or state.srs schema changes; grading still goes
   exclusively through the existing due-review path. */
function startLifeSrsReview() {
  const pool = (typeof lifeDueKanji === "function")
    ? lifeDueKanji(typeof lifeDomain !== "undefined" ? lifeDomain : "shop")
    : [];
  if (!pool.length) {
    snackbar("এই ক্ষেত্রের কোনো রিভিশন বাকি নেই!", "check");
    return;
  }
  startQuiz("all", "flashcard", "all", pool, { gradeSrs: true });
}

function kataToHira(str) {
  if (!str) return "";
  return str.replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function hiraToKata(str) {
  if (!str) return "";
  return String(str).replace(/[\u3041-\u3096]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60));
}

function cleanReading(r) {
  if (!r) return "";
  return r.replace(/[.\-]/g, "").trim();
}

const DAKUON_MAP = {
  "か": "が", "が": "か",
  "き": "ぎ", "ぎ": "き",
  "く": "ぐ", "ぐ": "く",
  "け": "げ", "げ": "け",
  "こ": "ご", "ご": "こ",
  "さ": "ざ", "ざ": "さ",
  "し": "じ", "じ": "し",
  "す": "ず", "ず": "す",
  "せ": "ぜ", "ぜ": "せ",
  "そ": "ぞ", "ぞ": "そ",
  "た": "だ", "だ": "た",
  "ち": "ぢ", "ぢ": "ち",
  "つ": "づ", "づ": "つ",
  "て": "で", "で": "て",
  "と": "ど", "ど": "と",
  "は": "ば", "ば": "ぱ", "ぱ": "は",
  "ひ": "び", "び": "ぴ", "ぴ": "ひ",
  "ふ": "ぶ", "ぶ": "ぷ", "ぷ": "ふ",
  "へ": "べ", "べ": "ぺ", "ぺ": "へ",
  "ほ": "ぼ", "ぼ": "ぽ", "ぽ": "ほ",
};

const HIRAGANA_SIMILAR = {
  "ひ": ["ほ", "ふ", "へ"],
  "と": ["ど", "て", "つ"],
  "ね": ["れ", "わ", "ぬ"],
  "れ": ["ね", "わ", "る"],
  "わ": ["ね", "れ", "ろ"],
  "さ": ["ち", "き", "ざ"],
  "ち": ["さ", "ら", "ぢ"],
  "ろ": ["る", "ろ", "ら"],
  "る": ["ろ", "う", "え"],
  "ぬ": ["め", "ね", "あ"],
  "め": ["ぬ", "あ", "ゆ"],
  "あ": ["お", "め", "ぬ"],
  "お": ["あ", "む", "す"],
  "ま": ["ほ", "も", "は"],
  "い": ["り", "こ", "け"],
  "り": ["い", "つ", "し"],
  "す": ["む", "ず", "お"],
  "む": ["す", "お", "ろ"],
  "な": ["た", "ね", "は"],
  "た": ["な", "だ", "に"],
  "に": ["こ", "い", "た"],
  "か": ["が", "や", "力"],
  "し": ["じ", "つ", "い"],
};

const CONFUSABLE_KANJI = {
  // N5 / N4 common lookalikes
  "人": ["入", "八", "大", "今"],
  "入": ["人", "八", "内", "大"],
  "八": ["人", "入", "ハ", "六"],
  "日": ["白", "目", "田", "旧"],
  "白": ["日", "百", "自", "目"],
  "百": ["白", "日", "自", "万"],
  "目": ["日", "白", "自", "貝"],
  "月": ["日", "朋", "用", "円"],
  "木": ["本", "休", "林", "未"],
  "本": ["木", "体", "休", "大"],
  "休": ["体", "本", "保", "木"],
  "体": ["休", "本", "作", "位"],
  "大": ["太", "犬", "天", "文"],
  "太": ["大", "犬", "天", "木"],
  "犬": ["太", "大", "天", "伏"],
  "天": ["夫", "大", "太", "矢"],
  "右": ["左", "石", "若", "古"],
  "左": ["右", "在", "庄", "石"],
  "石": ["右", "左", "古", "名"],
  "名": ["石", "各", "夕", "月"],
  "夕": ["名", "多", "久", "外"],
  "多": ["夕", "名", "外", "移"],
  "外": ["多", "処", "名", "夕"],
  "上": ["下", "止", "正", "土"],
  "下": ["上", "不", "与", "卞"],
  "土": ["士", "工", "十", "生"],
  "士": ["土", "工", "十", "牛"],
  "千": ["十", "干", "于", "チ"],
  "万": ["方", "力", "切", "木"],
  "方": ["万", "力", "芳", "片"],
  "力": ["刀", "万", "方", "カ"],
  "刀": ["力", "刃", "切", "分"],
  "分": ["切", "八", "刃", "公"],
  "切": ["初", "辺", "刀", "分"],
  "牛": ["午", "半", "年", "生"],
  "午": ["牛", "半", "年", "平"],
  "半": ["羊", "平", "年", "牛"],
  "年": ["牛", "午", "半", "平"],
  "先": ["生", "失", "洗", "元"],
  "生": ["先", "牛", "性", "正"],
  "手": ["毛", "千", "年", "乎"],
  "足": ["定", "走", "是", "疋"],
  "見": ["貝", "現", "視", "規"],
  "貝": ["見", "頁", "買", "貞"],
  "聞": ["問", "間", "開", "閉"],
  "問": ["聞", "間", "開", "向"],
  "間": ["問", "聞", "開", "関"],
  "開": ["関", "閉", "問", "聞"],
  "閉": ["開", "関", "間", "問"],
  "話": ["語", "読", "認", "詩"],
  "語": ["話", "読", "誤", "論"],
  "読": ["語", "話", "続", "買"],
  "書": ["昼", "画", "事", "筆"],
  "昼": ["書", "画", "尺", "尽"],
  "画": ["昼", "書", "田", "角"],
  "時": ["持", "侍", "待", "特"],
  "待": ["持", "特", "侍", "時"],
  "持": ["待", "特", "時", "指"],
  "特": ["待", "持", "時", "物"],
  "行": ["待", "街", "術", "得"],
  "来": ["米", "未", "末", "東"],
  "東": ["来", "車", "重", "束"],
  "西": ["酉", "要", "茜", "四"],
  "南": ["男", "商", "楠", "幸"],
  "北": ["化", "比", "兆", "此"],
  "校": ["村", "枚", "枝", "検"],
  "店": ["座", "床", "広", "府"],
  "買": ["員", "頁", "貿", "貸"],
  "売": ["買", "読", "殻", "壺"],
  "飲": ["飯", "飽", "飼", "飾"],
  "飯": ["飲", "館", "飼", "飾"],
  "館": ["飯", "館", "宿", "舗"],
  "道": ["通", "追", "首", "進"],
  "通": ["道", "進", "透", "送"],
  "母": ["毎", "舟", "女", "丹"],
  "毎": ["母", "海", "毒", "敏"],
  "父": ["交", "文", "友", "支"],
  "友": ["反", "支", "抜", "灰"],
  "兄": ["祝", "況", "兒", "克"],
  "弟": ["第", "梯", "弔", "悌"],
  "姉": ["妹", "娘", "婦", "市"],
  "妹": ["姉", "娘", "味", "株"],
  "雨": ["雪", "雷", "雲", "電"],
  "雪": ["雨", "雷", "雲", "電"],
  "電": ["雷", "雪", "雲", "雨"],
  "魚": ["角", "亀", "魯", "漁"],
  "鳥": ["烏", "島", "鳴", "鶏"],
  "島": ["鳥", "烏", "嶋", "山"],
  "車": ["東", "連", "陣", "軒"],
  "長": ["張", "帳", "髪", "良"],
  "高": ["亮", "亭", "京", "豪"],
  "安": ["家", "案", "妥", "委"],
  "新": ["親", "薪", "斤", "斬"],
  "古": ["右", "吉", "舌", "台"],
  "少": ["小", "歩", "抄", "妙"],
  "小": ["少", "水", "不", "心"],
  "早": ["草", "卓", "旱", "昇"],
  "花": ["化", "草", "茶", "苛"],
  "草": ["早", "花", "苛", "菓"],
  "茶": ["草", "荼", "菓", "葉"],
  "何": ["向", "荷", "河", "伺"],
  "私": ["和", "科", "利", "秒"],
  "赤": ["青", "赫", "亦", "変"],
  "青": ["赤", "静", "晴", "精"],
  "黒": ["里", "墨", "点", "黙"],
  "金": ["銀", "鉄", "針", "全"],
  "銀": ["金", "良", "根", "眼"],
  "借": ["貸", "惜", "昔", "錯"],
  "貸": ["借", "賃", "貨", "袋"],
  "知": ["短", "和", "智", "矩"],
  "短": ["知", "矢", "矩", "矯"],
  "会": ["合", "今", "全", "命"],
  "合": ["会", "今", "台", "吉"],
  "社": ["杜", "祁", "神", "礼"],
  "神": ["社", "申", "伸", "袖"],
  "病": ["痛", "疾", "症", "療"],
  "院": ["完", "官", "宅", "客"],
  "強": ["弱", "弓", "弧", "張"],
  "弱": ["強", "羽", "習", "溺"],
  "理": ["埋", "里", "野", "重"],
  "重": ["動", "童", "車", "量"],
  "動": ["働", "重", "勲", "助"],
  "働": ["動", "体", "侍", "値"],
  "教": ["考", "散", "敬", "数"],
  "室": ["屋", "堂", "宅", "完"],
  "屋": ["室", "居", "届", "層"],
  "考": ["老", "教", "者", "孝"],
  "始": ["終", "治", "姑", "妥"],
  "終": ["始", "緒", "冬", "糸"],
  "運": ["連", "遠", "達", "進"],
  "転": ["伝", "軽", "車", "芸"],
  "起": ["超", "走", "趣", "越"],
  "寝": ["侵", "浸", "掃", "婦"],
  "歩": ["止", "少", "渉", "涉"],
  "走": ["足", "起", "越", "赴"],
  "乗": ["条", "乘", "余", "秉"],
  "降": ["隊", "階", "除", "隆"],
  "使": ["便", "任", "史", "促"],
  "作": ["昨", "詐", "休", "件"],
  "着": ["看", "差", "著", "羞"],
  "急": ["息", "悪", "忽", "恋"],
  "研": ["確", "破", "砂", "石"],
  "究": ["突", "空", "穴", "窃"],
  "答": ["合", "落", "谷", "筒"],
  "質": ["賃", "贄", "斤", "貝"],
  // N3 lookalikes
  "政": ["整", "故", "敏", "攻"],
  "治": ["始", "法", "注", "沿"],
  "経": ["軽", "径", "怪", "茎"],
  "済": ["清", "斉", "削", "渋"],
  "法": ["治", "注", "泣", "波"],
  "律": ["建", "津", "筆", "待"],
  "際": ["察", "祭", "境", "障"],
  "関": ["開", "閉", "闘", "閃"],
  "係": ["孫", "保", "信", "修"],
  "配": ["酒", "酎", "酸", "妃"],
  "増": ["僧", "贈", "憎", "層"],
  "減": ["滅", "感", "威", "戚"],
  "感": ["惑", "咸", "盛", "減"],
  "情": ["請", "清", "晴", "静"],
  "確": ["研", "礁", "磯", "穫"],
  "認": ["話", "忍", "刃", "誇"],
  "適": ["滴", "敵", "摘", "敵"],
  "過": ["遇", "鍋", "禍", "邁"],
  "約": ["的", "釣", "灼", "酌"],
  "備": ["準", "奮", "徳", "具"],
  "整": ["政", "正", "束", "頼"],
  "受": ["愛", "妥", "采", "授"],
  "払": ["拡", "広", "私", "抜"],
  "渡": ["度", "波", "済", "液"],
  "返": ["反", "友", "及", "近"],
  "変": ["恋", "亦", "蛮", "赤"],
  "信": ["言", "伸", "倍", "任"],
  "直": ["真", "具", "植", "省"],
  "面": ["首", "画", "自", "百"],
  "向": ["回", "同", "局", "周"],
  "容": ["客", "谷", "溶", "空"],
  "現": ["見", "視", "規", "理"],
  "象": ["像", "家", "豪", "免"]
};

function getConfusableKanji(targetChar, targetKanji, allKanji) {
  const distractors = new Set();
  const targetMeaning = targetKanji ? primaryMeaning(targetKanji) : "";
  const sameMeaning = (ch) => {
    if (!ch || !targetMeaning) return false;
    const k = byChar[ch];
    return k ? primaryMeaning(k) === targetMeaning : false;
  };

  // ULTRA-HARD REVERSE MODE: Make ALL 4 kanji look equally plausible

  // 1. Curated confusable list (best quality)
  if (CONFUSABLE_KANJI[targetChar]) {
    for (const c of CONFUSABLE_KANJI[targetChar]) {
      if (c !== targetChar && !distractors.has(c) && !sameMeaning(c)) {
        distractors.add(c);
        if (distractors.size >= 3) break;
      }
    }
  }

  // 2. Same radical kanji (visually similar structure)
  if (distractors.size < 3 && targetKanji) {
    const rad = targetKanji.radical || (targetKanji.radicalInfo && targetKanji.radicalInfo.character);
    if (rad) {
      const radicalKanji = allKanji.filter(other => {
        if (other.char === targetChar) return false;
        const oRad = other.radical || (other.radicalInfo && other.radicalInfo.character);
        return oRad === rad;
      }).sort((a, b) => Math.abs((a.strokes || 0) - (targetKanji.strokes || 0)) -
                       Math.abs((b.strokes || 0) - (targetKanji.strokes || 0)));

      for (const other of shuffle(radicalKanji)) {
        if (distractors.size >= 3) break;
        if (!distractors.has(other.char) && !sameMeaning(other.char)) distractors.add(other.char);
      }
    }
  }

  // 3. Same stroke count kanji (±1) - visually similar complexity
  if (distractors.size < 3 && targetKanji) {
    const strokeSimilar = allKanji.filter(other => {
      if (other.char === targetChar) return false;
      if (distractors.has(other.char)) return false;
      return Math.abs((other.strokes || 0) - (targetKanji.strokes || 0)) <= 1;
    });

    for (const other of shuffle(strokeSimilar)) {
      if (distractors.size >= 3) break;
      if (!sameMeaning(other.char)) distractors.add(other.char);
    }
  }

  // 4. Same JLPT level + similar categories (semantic confusion)
  if (distractors.size < 3 && targetKanji) {
    const sameLevelSimilar = allKanji.filter(other => {
      if (other.char === targetChar || distractors.has(other.char)) return false;
      if (other.level !== targetKanji.level) return false;
      // Check category overlap
      const cats = targetKanji.categories || [];
      const oCats = other.categories || [];
      return cats.some(c => oCats.includes(c));
    });

    for (const other of shuffle(sameLevelSimilar)) {
      if (distractors.size >= 3) break;
      if (!sameMeaning(other.char)) distractors.add(other.char);
    }
  }

  // 5. Similar phonetic reading kanji (homophones with different meaning)
  if (distractors.size < 3 && targetKanji) {
    const targetReading = (targetKanji.kun && targetKanji.kun[0]) || (targetKanji.on && targetKanji.on[0]) || '';
    const targetHira = kataToHira(cleanReading(targetReading));

    const phoneticSimilar = allKanji.filter(other => {
      if (other.char === targetChar || distractors.has(other.char)) return false;
      const oReading = (other.kun && other.kun[0]) || (other.on && other.on[0]) || '';
      const oHira = kataToHira(cleanReading(oReading));
      return oHira && targetHira && oHira === targetHira;
    });

    for (const other of shuffle(phoneticSimilar)) {
      if (distractors.size >= 3) break;
      // একই উচ্চারণের অপর কাঞ্জি বেছে নিলে পরীক্ষার্থীর কাছে দুই বিকল্পই সঠিক মনে হতে পারে
      if (primaryMeaning(other) !== targetMeaning && !sameMeaning(other.char)) distractors.add(other.char);
    }
  }

  // 6. Visually similar components (same left/right components)
  if (distractors.size < 3 && targetKanji) {
    const targetComponents = targetKanji.components || [];
    if (targetComponents.length > 0) {
      const componentSimilar = allKanji.filter(other => {
        if (other.char === targetChar || distractors.has(other.char)) return false;
        const oComps = other.components || [];
        // Share at least one component
        return targetComponents.some(comp => oComps.includes(comp));
      });

      for (const other of shuffle(componentSimilar)) {
        if (distractors.size >= 3) break;
        if (!sameMeaning(other.char)) distractors.add(other.char);
      }
    }
  }

  // 7. Fallback: random same level kanji
  if (distractors.size < 3 && targetKanji) {
    const fallbacks = allKanji.filter(other =>
      other.char !== targetChar &&
      !distractors.has(other.char) &&
      other.level === targetKanji.level
    );

    for (const other of shuffle(fallbacks)) {
      if (distractors.size >= 3) break;
      if (!sameMeaning(other.char)) distractors.add(other.char);
    }
  }

  return Array.from(distractors).slice(0, 3);
}

const RENDAKU_INITIAL_MAP = {
  "か": "が", "き": "ぎ", "く": "ぐ", "け": "げ", "こ": "ご",
  "さ": "ざ", "し": "じ", "す": "ず", "せ": "ぜ", "そ": "ぞ",
  "た": "だ", "ち": "ぢ", "つ": "づ", "て": "で", "と": "ど",
  "は": "ば", "ひ": "び", "ふ": "ぶ", "へ": "べ", "ほ": "ぼ",
};

const HANDAKU_INITIAL_MAP = {
  "は": "ぱ", "ひ": "ぴ", "ふ": "ぷ", "へ": "ぺ", "ほ": "ぽ",
};

function isPlausibleReadingVariant(s) {
  if (!s) return false;
  // Invalid kana sequences: っ cannot precede a vowel or ん, nor end a word; ー cannot end.
  if (/(^|[^っ])っ[あいうえおん]|っ$|ー$/.test(s)) return false;
  // Reading answers must be kana only — stray kanji (e.g. fallback picking a kanji char) are invalid.
  if (/[\u4e00-\u9faf]/.test(s)) return false;
  return true;
}

function getReadingVariants(base) {
  const vars = new Set([base]);
  if (!base) return [];
  if (RENDAKU_INITIAL_MAP[base[0]]) vars.add(RENDAKU_INITIAL_MAP[base[0]] + base.slice(1));
  if (HANDAKU_INITIAL_MAP[base[0]]) vars.add(HANDAKU_INITIAL_MAP[base[0]] + base.slice(1));
  if (base.length >= 2 && "ちつくき".includes(base[base.length - 1])) {
    const s = base.slice(0, -1) + "っ";
    vars.add(s);
    if (RENDAKU_INITIAL_MAP[s[0]]) vars.add(RENDAKU_INITIAL_MAP[s[0]] + s.slice(1));
    if (HANDAKU_INITIAL_MAP[s[0]]) vars.add(HANDAKU_INITIAL_MAP[s[0]] + s.slice(1));
  }
  if (base === "く") {
    vars.add("き");
    vars.add("こ");
  }
  return Array.from(vars).filter(isPlausibleReadingVariant);
}

let cachedVocabReadingMap = null;
let cachedVocabMeaningMap = null;
let cachedConjugatedReadingMap = null;
function invalidateVocabCaches() {
  cachedVocabReadingMap = null;
  cachedVocabMeaningMap = null;
  cachedConjugatedReadingMap = null;
}

/* Step 9b: load VOCAB / GRAMMAR chunks on first use, never at startup. */
const DATA_LOADERS = {
  kanji: () => (typeof KanjiDataLoader !== "undefined" ? {
    isReady: KanjiDataLoader.isReady,
    getStatus: KanjiDataLoader.getStatus,
    ensure: KanjiDataLoader.ensureExtra,
  } : null),
  vocab: () => (typeof VocabDataLoader !== "undefined" ? VocabDataLoader : null),
  grammar: () => (typeof GrammarDataLoader !== "undefined" ? GrammarDataLoader : null),
};
function ensureDataChunks(...keys) {
  const targets = keys.map((key) => DATA_LOADERS[key] && DATA_LOADERS[key]()).filter(Boolean);
  const need = targets.filter((l) => !l.isReady() && l.getStatus() !== "error");
  if (!need.length) return Promise.resolve(true);
  return Promise.all(need.map((l) => l.ensure())).then(() => need.every((l) => l.isReady()));
}
function getVocabReadingMap() {
  if (cachedVocabReadingMap) return cachedVocabReadingMap;
  cachedVocabReadingMap = new Map();
  cachedVocabMeaningMap = new Map();
  if (typeof VOCAB === "object" && VOCAB) {
    for (const v of Object.values(VOCAB)) {
      if (v && v.word && v.reading) {
        const w = v.word;
        cachedVocabReadingMap.set(w, kataToHira(v.reading.trim()));
        if (v.meaning_bn) cachedVocabMeaningMap.set(w, v.meaning_bn);
      }
    }
  }
  return cachedVocabReadingMap;
}

function getVocabMeaningMap() {
  if (!cachedVocabMeaningMap) getVocabReadingMap(); // ensure initialized
  return cachedVocabMeaningMap;
}

/* Ta/te-form reading map: derived from each vocab entry's own dictionary-form
   reading (行く→いく → 行った→いった), so no reading is invented here.
   Verb detection: explicit v* type, pos:"verb", or a する-ending word. */
const TA_GODAN_ERU = new Set(["帰る", "入る", "要る", "参る"]); // godan verbs that look ichidan by reading
const TA_ROWS = {
  く: { ta: "いた", te: "いて" }, ぐ: { ta: "いだ", te: "いで" },
  す: { ta: "した", te: "して" }, つ: { ta: "った", te: "って" },
  る: { ta: "った", te: "って" }, う: { ta: "った", te: "って" },
  む: { ta: "んだ", te: "んで" }, ぶ: { ta: "んだ", te: "んで" },
  ぬ: { ta: "んだ", te: "んで" },
};

function buildConjugatedReadingMap() {
  if (cachedConjugatedReadingMap) return cachedConjugatedReadingMap;
  cachedConjugatedReadingMap = new Map();
  if (typeof VOCAB !== "object" || !VOCAB) return cachedConjugatedReadingMap;
  // い-row/え-row kana directly before る → ichidan (たべる/みる/きめる…)
  const ichidanRu = /[いきしちにひみりぎじびぴえけせてねへめれげぜでべぺ]る$/;
  const m = cachedConjugatedReadingMap;
  let iku = null, kuru = null;
  for (const v of Object.values(VOCAB)) {
    if (!v || !v.word || !v.reading) continue;
    const word = v.word;
    const hira = kataToHira(v.reading.trim());
    if (!hira) continue;
    // 行った must mean 行く, not 行なう (both map to 行った) — remember 行く, apply after the loop
    if (word === "行く" && hira === "いく") { iku = TA_ROWS["く"]; continue; }
    if (word === "来る") { if (hira === "くる") kuru = { ta: "きた", te: "きて" }; continue; }
    const type = v.type || "";
    if (!(/^v/.test(type) || v.pos === "verb" || (/する$/.test(word) && /する$/.test(hira)))) continue;
    let cut = 1, suf = null;
    if (/する$/.test(word) && /する$/.test(hira)) {
      cut = 2; suf = { ta: "した", te: "して" };
    } else if (TA_GODAN_ERU.has(word)) {
      suf = TA_ROWS[hira.slice(-1)];
    } else if (type === "v1" || ichidanRu.test(hira)) {
      suf = { ta: "た", te: "て" };
    } else {
      suf = TA_ROWS[hira.slice(-1)];
    }
    if (!suf) continue;
    m.set(word.slice(0, -cut) + suf.ta, hira.slice(0, -cut) + suf.ta);
    m.set(word.slice(0, -cut) + suf.te, hira.slice(0, -cut) + suf.te);
  }
  if (iku) { m.set("行った", "いった"); m.set("行って", "いって"); }
  if (kuru) { m.set("来た", "きた"); m.set("来て", "きて"); }
  return cachedConjugatedReadingMap;
}

function buildKanjiReadingCandidates(k) {
  const list = [];
  for (const r of (k.on || [])) {
    const full = kataToHira(cleanReading(r));
    if (full) list.push({ answer: full, stem: full, okuri: "", type: "on" });
  }
  for (const r of (k.kun || [])) {
    const clean = r.replace(/^-|-$/g, "").trim();
    const parts = clean.split(".");
    const stem = kataToHira(parts[0] || "");
    const okuri = kataToHira(parts.slice(1).join(""));
    const full = kataToHira(cleanReading(r));
    if (full) list.push({ answer: full, stem: stem || full, okuri, type: "kun" });
  }
  return list;
}

function getAllValidReadingsForKanji(k) {
  const set = new Set();
  if (!k) return set;
  for (const c of buildKanjiReadingCandidates(k)) {
    set.add(c.answer);
    set.add(c.stem);
    for (const v of getReadingVariants(c.stem)) set.add(v);
    for (const v of getReadingVariants(c.answer)) set.add(v);
  }
  if (k.example && k.example.reading) {
    set.add(kataToHira(cleanReading(k.example.reading)));
  }
  return set;
}

function resolveQuizContextForKanji(k) {
  const candidates = buildKanjiReadingCandidates(k);
  const rawExamples = (k.examples || []).filter((e) => e && e.japanese && e.japanese.includes(k.char));
  const countOccurrences = (str, ch) => str.split(ch).length - 1;
  // Prefer sentences where the target kanji appears only once to avoid visual ambiguity
  const examples = [
    ...rawExamples.filter((e) => countOccurrences(e.japanese, k.char) === 1),
    ...rawExamples.filter((e) => countOccurrences(e.japanese, k.char) > 1),
  ];

  const makeResult = (ex, surface, readingTargetInSurface, answer, reverseInline) => {
    const underlinedSurface = surface.replace(readingTargetInSurface, `<u>${readingTargetInSurface}</u>`);
    const reverseSurface = surface.replace(k.char, `<u>${reverseInline}</u>`);
    return {
      ex,
      answer,
      sentencePromptReading: ex.japanese.replace(surface, underlinedSurface),
      sentencePromptReverse: ex.japanese.replace(surface, reverseSurface),
      sentencePromptMeaning: ex.japanese.replace(surface, surface.replace(k.char, `<u>${k.char}</u>`)),
      sentenceBn: ex.meaning_bn || ex.meaningEn || "",
      verified: true,
    };
  };

  // Pass 1 & 2: Match <ruby>SURFACE<rt>RT</rt></ruby> (Pass 1 = exact stem, Pass 2 = rendaku/sokuon variant)
  for (const allowVariants of [false, true]) {
    for (const ex of examples) {
      const re = /<ruby>([^<]*?)<rt>([^<]*?)<\/rt><\/ruby>/g;
      let m;
      while ((m = re.exec(ex.ruby || "")) !== null) {
        const surface = m[1];
        const rtHira = kataToHira(m[2].trim());
        if (!surface.includes(k.char) || !rtHira) continue;
        const afterRuby = (ex.ruby || "").slice(m.index + m[0].length);

        if (surface === k.char) {
          const matching = candidates.filter((c) =>
            allowVariants ? getReadingVariants(c.stem).includes(rtHira) : c.stem === rtHira
          );
          if (matching.length > 0) {
            const withOkuri = matching.find((c) => c.okuri && afterRuby.startsWith(c.okuri));
            const exactNoOkuri = matching.find((c) => !c.okuri && c.answer === rtHira);
            const chosen = withOkuri || exactNoOkuri || matching[0];
            if (withOkuri && ex.japanese.includes(k.char + chosen.okuri)) {
              const fullWord = k.char + chosen.okuri;
              return makeResult(ex, fullWord, fullWord, chosen.answer, rtHira);
            }
            return makeResult(ex, surface, k.char, chosen.answer, rtHira);
          }
        } else {
          const idx = surface.indexOf(k.char);
          const isPrefix = idx === 0;
          const isSuffix = idx === surface.length - 1;
          const sorted = [...candidates].sort((a, b) => {
            if (a.type !== b.type) return a.type === "on" ? -1 : 1;
            return b.stem.length - a.stem.length;
          });
          for (const c of sorted) {
            const vars = allowVariants ? getReadingVariants(c.stem) : [c.stem];
            for (const v of vars) {
              if (
                (isPrefix && rtHira.startsWith(v)) ||
                (isSuffix && rtHira.endsWith(v)) ||
                (!isPrefix && !isSuffix && rtHira.includes(v))
              ) {
                const ans = c.type === "on" ? c.answer : c.stem;
                return makeResult(ex, surface, k.char, ans, v);
              }
            }
          }
        }
      }
    }
  }

  // Pass 3: Jukujikun <ruby> match (underline whole compound surface, e.g. 田舎 -> いなか)
  for (const ex of examples) {
    const re = /<ruby>([^<]*?)<rt>([^<]*?)<\/rt><\/ruby>/g;
    let m;
    while ((m = re.exec(ex.ruby || "")) !== null) {
      const surface = m[1];
      const rtHira = kataToHira(m[2].trim());
      if (surface.includes(k.char) && rtHira) {
        return makeResult(ex, surface, surface, rtHira, rtHira);
      }
    }
  }

  // Pass 4: Sentences without <ruby> tags around k.char
  if (examples.length > 0) {
    const ex = examples[0];
    const jp = ex.japanese;
    const pos = jp.indexOf(k.char);
    const isKanjiChar = (ch) => ch && ch.charCodeAt(0) >= 0x4e00 && ch.charCodeAt(0) <= 0x9faf;
    let start = pos;
    let end = pos + 1;
    while (start > 0 && isKanjiChar(jp[start - 1])) start--;
    while (end < jp.length && isKanjiChar(jp[end])) end++;
    const run = jp.slice(start, end);

    const vocabByWord = getVocabReadingMap();
    let wordReading = vocabByWord.get(run);
    let matchedWord = run;
    if (!wordReading && k.example && k.example.word && jp.includes(k.example.word)) {
      matchedWord = k.example.word;
      wordReading = kataToHira(k.example.reading);
    }
    if (!wordReading && run.length > 2) {
      for (let i = Math.max(0, pos - start - 1); i <= pos - start && i + 2 <= run.length; i++) {
        const sub = run.slice(i, i + 2);
        if (vocabByWord.has(sub)) {
          matchedWord = sub;
          wordReading = vocabByWord.get(sub);
          break;
        }
      }
    }

    if (wordReading) {
      const idx = matchedWord.indexOf(k.char);
      const isPrefix = idx === 0;
      const isSuffix = idx === matchedWord.length - 1;
      const sorted = [...candidates].sort((a, b) => {
        if (a.type !== b.type) return a.type === "on" ? -1 : 1;
        return b.stem.length - a.stem.length;
      });
      for (const c of sorted) {
        for (const v of getReadingVariants(c.stem)) {
          if ((isPrefix && wordReading.startsWith(v)) || (isSuffix && wordReading.endsWith(v)) || wordReading.includes(v)) {
            const ans = matchedWord.length > 1 ? (c.type === "on" ? c.answer : c.stem) : c.answer;
            return makeResult(ex, matchedWord, k.char, ans, v);
          }
        }
      }
      return makeResult(ex, matchedWord, matchedWord, wordReading, wordReading);
    }

    if (run.length > 1 && k.on && k.on[0]) {
      const onAns = kataToHira(cleanReading(k.on[0]));
      return makeResult(ex, run, k.char, onAns, onAns);
    }

    const afterChar = jp.slice(pos + 1);
    const kunCandidates = candidates.filter((c) => c.type === "kun");
    const okuriMatched = kunCandidates.find((c) => c.okuri && afterChar.startsWith(c.okuri));
    const chosenKun = okuriMatched || kunCandidates[0] || candidates[0];
    if (chosenKun) {
      return makeResult(ex, k.char, k.char, chosenKun.answer, chosenKun.stem);
    }
  }

  // Pass 5: Fallback when kanji has no example sentences
  const rawFallback = (k.kun && k.kun[0]) || (k.on && k.on[0]) || (k.example && k.example.reading) || "";
  const fallbackAns = kataToHira(cleanReading(rawFallback)) || k.char;
  return {
    ex: null,
    answer: fallbackAns,
    sentencePromptReading: "",
    sentencePromptReverse: "",
    sentencePromptMeaning: "",
    sentenceBn: "",
    verified: false,
  };
}

function generateReadingDistractors(answer, kanji, pool) {
  const distractors = new Set();
  const ans = kataToHira(cleanReading(answer));
  if (!ans) return [];

  const allKanjiPool = pool || KANJI;
  // Never put another valid reading (or stem/rendaku variant) of the SAME kanji as a wrong distractor!
  const forbidden = getAllValidReadingsForKanji(kanji);
  forbidden.add(ans);
  const canUse = (cand) => Boolean(cand && !forbidden.has(cand) && !distractors.has(cand));

  // 1. Readings of visually confusable kanji (Real JLPT style: e.g. 車 vs 東/連)
  if (CONFUSABLE_KANJI[kanji.char]) {
    for (const confChar of shuffle(CONFUSABLE_KANJI[kanji.char])) {
      if (distractors.size >= 3) break;
      const confK = byChar[confChar];
      if (!confK) continue;
      const confReadings = [
        ...(confK.on || []),
        ...(confK.kun || []),
      ].map((r) => kataToHira(cleanReading(r))).filter(canUse);
      if (confReadings.length > 0) {
        distractors.add(confReadings[0]);
      }
    }
  }

  // 2. Dakuon / Handakuon swap (Tenten / Maru) - Visual phonetic confusion
  if (distractors.size < 3) {
    const chars = ans.split("");
    const dakuonOptions = [];
    for (let i = 0; i < chars.length; i++) {
      if (DAKUON_MAP[chars[i]]) {
        const copy = [...chars];
        copy[i] = DAKUON_MAP[chars[i]];
        const cand = copy.join("");
        if (isPlausibleReadingVariant(cand)) dakuonOptions.push(cand);
      }
    }
    for (const opt of shuffle(dakuonOptions)) {
      if (distractors.size >= 3) break;
      if (canUse(opt)) distractors.add(opt);
    }
  }

  // 3. Chōon (long vowel) variations - Extends/shortens
  if (distractors.size < 3) {
    const choonVariants = [];
    if (ans.includes("う") && ans.length > 2) {
      choonVariants.push(ans.replace(/う/g, ""));
    }
    if (ans.includes("い") && ans.length > 2) {
      choonVariants.push(ans.replace(/い/g, ""));
    }
    if (ans.length >= 2) {
      const lastChar = ans[ans.length - 1];
      const longVowelMap = { "あ": "ああ", "い": "いい", "う": "うう", "え": "ええ", "お": "おお" };
      if (longVowelMap[lastChar]) {
        choonVariants.push(ans.slice(0, -1) + longVowelMap[lastChar]);
      }
    }
    for (const variant of shuffle(choonVariants.filter(isPlausibleReadingVariant))) {
      if (distractors.size >= 3) break;
      if (canUse(variant)) distractors.add(variant);
    }
  }

  // 4. Sokuon (っ) variations - Makes it look like small tsu confusion
  if (distractors.size < 3) {
    const sokuonVariants = [];
    if (ans.includes("っ")) {
      sokuonVariants.push(ans.replace(/っ/g, ""));
    } else if (ans.length >= 2) {
      for (let i = 1; i < ans.length; i++) {
        const cand = ans.slice(0, i) + "っ" + ans.slice(i);
        if (isPlausibleReadingVariant(cand)) sokuonVariants.push(cand);
        if (sokuonVariants.length >= 3) break;
      }
    }
    for (const variant of shuffle(sokuonVariants.filter(isPlausibleReadingVariant))) {
      if (distractors.size >= 3) break;
      if (canUse(variant)) distractors.add(variant);
    }
  }

  // 5. Look-alike Hiragana - Visual confusion (ひ/ほ/ふ, と/ど/つ)
  if (distractors.size < 3) {
    const chars = ans.split("");
    const visualVariants = [];
    for (let i = 0; i < chars.length; i++) {
      const sim = HIRAGANA_SIMILAR[chars[i]];
      if (sim) {
        for (const replacement of sim) {
          const copy = [...chars];
          copy[i] = replacement;
          const cand = copy.join("");
          if (isPlausibleReadingVariant(cand)) visualVariants.push(cand);
          if (visualVariants.length >= 10) break;
        }
      }
      if (visualVariants.length >= 10) break;
    }
    for (const variant of shuffle(visualVariants)) {
      if (distractors.size >= 3) break;
      if (canUse(variant)) distractors.add(variant);
    }
  }

  // 6. Same kanji pool readings from other kanji at the same level
  if (distractors.size < 3) {
    const sameLevelKanji = allKanjiPool.filter((k) =>
      k.char !== kanji.char && k.level === kanji.level
    );
    const readingVariants = [];
    for (const other of shuffle(sameLevelKanji)) {
      const otherReading = kataToHira(cleanReading(
        (other.kun && other.kun[0]) || (other.on && other.on[0]) || ""
      ));
      if (!isPlausibleReadingVariant(otherReading)) continue;
      if (canUse(otherReading)) {
        readingVariants.push(otherReading);
      }
      if (readingVariants.length >= 20) break;
    }
    for (const variant of shuffle(readingVariants)) {
      if (distractors.size >= 3) break;
      if (canUse(variant)) distractors.add(variant);
    }
  }

  return Array.from(distractors).slice(0, 3);
}

function meaningSlashCount(m) {
  return (String(m || "").match(/\//g) || []).length;
}

// অর্থের গঠন: "/" ও "," দিয়ে কতগুলো অংশ আছে — distractor-এর গঠন সঠিক উত্তরের মতোই রাখতে ব্যবহৃত হয়
function meaningStructureKey(m) {
  const s = String(m || "");
  return `${(s.match(/\//g) || []).length}|${(s.match(/,/g) || []).length}`;
}

// অর্থের দৈর্ঘ্য (বাংলা হরফে) — দৈর্ঘ্য দেখে উত্তর বোঝা না যায় এজন্য কাছাকাছি দৈর্ঘ্য অগ্রাধিকার
function meaningLengthBucket(m) {
  return Math.min(8, Math.floor(String(m || "").length / 5));
}

function generateMeaningDistractors(targetKanji, pool) {
  const distractors = new Set();
  const correct = primaryMeaning(targetKanji);
  if (!correct) return [];

  const allKanjiPool = pool || KANJI;
  const targetSlash = meaningSlashCount(correct);
  // গঠন মেলানো: সঠিক উত্তরের মতোই "/" সংখ্যার distractor নিই, যাতে গঠন দেখে উত্তর বোঝা না যায়
  const structurallyOk = (m) => meaningSlashCount(m) === targetSlash;
  const targetStruct = meaningStructureKey(correct);
  const targetLen = meaningLengthBucket(correct);

  // ULTRA-HARD MEANING DISTRACTORS: Make all 4 options look equally plausible
  // সব tier একই যাচাই ব্যবহার করে: গঠন (/ ও , সংখ্যা) মেলে + অর্থ সঠিকটির কাছাকাছি দৈর্ঘ্যের
  const tryAdd = (m) => {
    if (!m || m === correct || distractors.has(m) || distractors.size >= 3) return false;
    if (!structurallyOk(m) || meaningStructureKey(m) !== targetStruct) return false;
    distractors.add(m);
    return true;
  };
  // 같은 tier-এ আগে দৈর্ঘ্য-কাছাকাছি প্রার্থী নিই, যাতে সঠিক উত্তর দৈর্ঘ্যে আলাদা না হয়
  const ordered = (list) => {
    const arr = Array.from(list);
    const near = arr.filter((m) => Math.abs(meaningLengthBucket(m) - targetLen) <= 0);
    const rest = arr.filter((m) => !near.includes(m));
    return [...shuffle(near), ...shuffle(rest)];
  };

  // 1. Same semantic category + similar meaning (most confusing)
  const cats = targetKanji.categories || [];
  if (cats.length && allKanjiPool) {
    const sameCat = allKanjiPool.filter((k) => {
      if (k.char === targetKanji.char) return false;
      const kCats = k.categories || [];
      return kCats.some((c) => cats.includes(c));
    });
    // Sort by semantic similarity (prefer kanji with overlapping vocabulary)
    const scored = sameCat.map(k => ({
      kanji: k,
      score: (k.vocabIds || []).filter(id => (targetKanji.vocabIds || []).includes(id)).length
    })).sort((a, b) => b.score - a.score);

    for (const {kanji: other} of shuffle(scored.slice(0, 20))) {
      if (distractors.size >= 3) break;
      tryAdd(primaryMeaning(other));
    }
  }

  // 2. Homophone/phonetic similarity - Same reading, different meaning (JLPT favorite trap!)
  if (distractors.size < 3) {
    const targetReading = (targetKanji.kun && targetKanji.kun[0]) || (targetKanji.on && targetKanji.on[0]) || '';
    const targetHira = kataToHira(cleanReading(targetReading));

    const phoneticSimilar = allKanjiPool.filter(k => {
      if (k.char === targetKanji.char) return false;
      const kReading = (k.kun && k.kun[0]) || (k.on && k.on[0]) || '';
      const kHira = kataToHira(cleanReading(kReading));
      // Same or similar reading
      return kHira && targetHira && (kHira === targetHira ||
        Math.abs(kHira.length - targetHira.length) <= 1);
    });

    for (const other of ordered(phoneticSimilar)) {
      if (distractors.size >= 3) break;
      tryAdd(primaryMeaning(other));
    }
  }

  // 3. Same radical/structural similarity (look-alike kanji)
  if (distractors.size < 3) {
    const radical = targetKanji.radical || (targetKanji.radicalInfo && targetKanji.radicalInfo.character);
    if (radical) {
      const radicalSimilar = allKanjiPool.filter(k => {
        if (k.char === targetKanji.char) return false;
        const kRad = k.radical || (k.radicalInfo && k.radicalInfo.character);
        return kRad === radical;
      });
      for (const other of ordered(radicalSimilar)) {
        if (distractors.size >= 3) break;
        tryAdd(primaryMeaning(other));
      }
    }
  }

  // 4. Same stroke count (±1) - Visually similar complexity
  if (distractors.size < 3) {
    const strokeSimilar = allKanjiPool.filter(k => {
      if (k.char === targetKanji.char) return false;
      const diff = Math.abs((k.strokes || 0) - (targetKanji.strokes || 0));
      return diff <= 1;
    });
    for (const other of ordered(strokeSimilar)) {
      if (distractors.size >= 3) break;
      tryAdd(primaryMeaning(other));
    }
  }

  // 5. Same JLPT level but from different categories (broad distractors)
  if (distractors.size < 3 && allKanjiPool) {
    const sameLevel = allKanjiPool.filter(k =>
      k.char !== targetKanji.char && k.level === targetKanji.level
    );
    for (const other of ordered(sameLevel)) {
      if (distractors.size >= 3) break;
      tryAdd(primaryMeaning(other));
    }
  }

  // 6. Cross-level distractors - N4 kanji in N5 quiz etc.
  if (distractors.size < 3) {
    const crossLevel = allKanjiPool.filter(k => {
      if (k.char === targetKanji.char) return false;
      const levelDiff = Math.abs(
        ['N5', 'N4', 'N3', 'N2', 'N1'].indexOf(k.level) -
        ['N5', 'N4', 'N3', 'N2', 'N1'].indexOf(targetKanji.level)
      );
      return levelDiff <= 1; // Adjacent levels
    });
    for (const other of ordered(crossLevel)) {
      if (distractors.size >= 3) break;
      tryAdd(primaryMeaning(other));
    }
  }

  // 7. Semantic opposites + near-synonyms (intentional confusion)
  if (distractors.size < 3 && targetKanji.examples && targetKanji.examples.length > 0) {
    // Look for kanji that often appear together in similar contexts
    const exampleWords = targetKanji.examples
      .flatMap(e => (e.japanese || '').split('').filter(c => c.charCodeAt(0) >= 0x4e00 && c.charCodeAt(0) <= 0x9faf));
    const coOccurringKanji = allKanjiPool.filter(k => {
      if (k.char === targetKanji.char) return false;
      return exampleWords.includes(k.char);
    });
    for (const other of ordered(coOccurringKanji)) {
      if (distractors.size >= 3) break;
      tryAdd(primaryMeaning(other));
    }
  }

  // 8. Final fallback - ensure we always have 3 distractors
  if (distractors.size < 3 && allKanjiPool) {
    for (const other of ordered(allKanjiPool)) {
      if (distractors.size >= 3) break;
      if (other.char === targetKanji.char) continue;
      tryAdd(primaryMeaning(other));
    }
  }


  // 9. Last resort if the pool lacks enough same-structure meanings: relax structure to reach 3
  if (distractors.size < 3 && allKanjiPool) {
    for (const other of ordered(allKanjiPool)) {
      if (distractors.size >= 3) break;
      if (other.char === targetKanji.char) continue;
      const m = primaryMeaning(other);
      if (m && m !== correct && !distractors.has(m)) {
        distractors.add(m);
      }
    }
  }

  return Array.from(distractors).slice(0, 3);
}

function snapshotQuiz() {
  if (!quiz) return;
  try {
    quizSnapshot = (typeof structuredClone === "function")
      ? structuredClone(quiz)
      : JSON.parse(JSON.stringify(quiz));
  } catch (_) {
    quizSnapshot = null;
  }
}

/* চলমান কুইজ localStorage-এ সেভ করে — পেজ রিলোড হলেও কুইজ হারায় না */
function persistActiveQuiz() {
  if (!quiz || !quiz.active) return;
  try {
    localStorage.setItem(QUIZ_PERSIST_KEY, JSON.stringify(quiz));
  } catch {}
}

function clearPersistedQuiz() {
  try {
    localStorage.removeItem(QUIZ_PERSIST_KEY);
  } catch {}
}

function restorePersistedQuiz() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(QUIZ_PERSIST_KEY) || "null");
  } catch {
    saved = null;
  }
  if (!saved || !saved.active) {
    clearPersistedQuiz();
    return false;
  }
  quiz = saved;
  persistQuizInterval();
  return true;
}

function persistQuizInterval() {
  if (!quiz || !quiz.active || quiz.mode !== "mock") return;
  clearInterval(mockInterval);
  mockInterval = setInterval(() => {
    if (!quiz || !quiz.active || quiz.mode !== "mock") {
      clearInterval(mockInterval);
      return;
    }
    quiz.timeLeft = (typeof quiz.timeLeft === "number" ? quiz.timeLeft : 0) - 1;
    const el = document.getElementById("mock-timer-display");
    if (el) el.textContent = `⏱ ${formatMockTime(quiz.timeLeft)}`;
    persistActiveQuiz();
    if (quiz.timeLeft <= 0) {
      clearInterval(mockInterval);
      finishMockExam();
    }
  }, 1000);
}

function restoreQuizSnapshot() {
  if (!quizSnapshot) return false;
  quiz = (typeof structuredClone === "function")
    ? structuredClone(quizSnapshot)
    : JSON.parse(JSON.stringify(quizSnapshot));
  persistQuizInterval();
  return true;
}

function startQuiz(level = quizLevel, mode = quizMode, category = quizCategory, customPool = null, opts = {}) {
  hideSnackbar();
  // প্রশ্নের বাক্য-প্রম্পট, JLPT কনটেক্সট ও শব্দ-রিডিংয়ের জন্য chunk প্রস্তুত না হলে আগে লোড করি
  const needsQuizData = (typeof KanjiDataLoader !== "undefined" && !KanjiDataLoader.isReady() && KanjiDataLoader.getStatus() !== "error")
    || (typeof VocabDataLoader !== "undefined" && !VocabDataLoader.isReady() && VocabDataLoader.getStatus() !== "error");
  if (needsQuizData) {
    ensureDataChunks("kanji", "vocab").then(() => startQuiz(level, mode, category, customPool, opts));
    return;
  }
  clearTimeout(quizTimer);
  clearInterval(mockInterval);
  quizSnapshot = null;
  quizLevel = level;
  quizMode = mode;
  quizCategory = category;
  currentView = "quiz";
  const gradeSrs = !!(opts && opts.gradeSrs);
  const confusableQuiz = !!(opts && opts.confusableQuiz);
  const twinPartnerMap = (opts && opts.twinPartnerMap) || null;
  const twinTipMap = (opts && opts.twinTipMap) || null;

  let pool = customPool;
  if (!pool || !pool.length) {
    pool = KANJI.filter((k) => (level === "all" || k.level === level) && (category === "all" || (k.categories || []).includes(category)));
    if (pool.length < 4) {
      pool = KANJI.filter((k) => level === "all" || k.level === level);
    }
  }

  // Filter pool if specialized sub-mode is selected
  if (mode === "reading" && readingSubMode === "on") {
    const onPool = pool.filter((k) => Array.isArray(k.on) && k.on.some(Boolean));
    if (onPool.length >= 4) pool = onPool;
  } else if (mode === "reading" && readingSubMode === "kun") {
    const kunPool = pool.filter((k) => (Array.isArray(k.kun) && k.kun.some(Boolean)) || (typeof JOYO_KUN_SUPPLEMENT !== "undefined" && JOYO_KUN_SUPPLEMENT[k.char]));
    if (kunPool.length >= 4) pool = kunPool;
  } else if (mode === "reverse" && reverseSubMode === "katakana") {
    const onPool = pool.filter((k) => Array.isArray(k.on) && k.on.some(Boolean));
    if (onPool.length >= 4) pool = onPool;
  } else if (mode === "reverse" && reverseSubMode === "hiragana") {
    const hiraPool = pool.filter((k) => (Array.isArray(k.kun) && k.kun.some(Boolean)) || (Array.isArray(k.on) && k.on.some(Boolean)));
    if (hiraPool.length >= 4) pool = hiraPool;
  }

  const questionCount = mode === "mock" ? 25 : (quizDeckSize || 10);
  pool = gradeSrs ? pool.slice(0, questionCount) : shuffle(pool).slice(0, questionCount);
  if (!pool.length) return;

  const REVIEW_KINDS = ["meaning", "reading", "writing", "sentence"];
  const questions = pool.map((k, idx) => {
    const reviewKind = (gradeSrs && mode === "flashcard") ? REVIEW_KINDS[idx % REVIEW_KINDS.length] : null;
    let answer = "";
    let promptText = "";
    let promptEn = "";
    let tts = "";
    let wordTts = "";
    let sentencePrompt = "";
    let sentenceBn = "";
    let mondaiType = "";
    let distractors = [];
    let readingTarget = "";

    // Distribute question types in mock mode (Mondai 1, Mondai 2, and Meaning/Vocab)
    let effectiveMode = mode;
    let effectiveReadingSub = readingSubMode;
    let effectiveReverseSub = reverseSubMode;
    if (mode === "mock") {
      if (idx < 10) {
        effectiveMode = "reading";
        effectiveReadingSub = "all";
      } else if (idx < 18) {
        effectiveMode = "reverse";
        effectiveReverseSub = "auto";
      } else {
        effectiveMode = "meaning";
      }
    }

    // Resolve context-accurate reading and underlined sentence prompts
    const ctx = resolveQuizContextForKanji(k);

    if (effectiveMode === "reverse") {
      answer = k.char;
      if (effectiveReverseSub === "katakana") {
        mondaiType = "カタカナ ➔ 漢字 (কাতাকানা On'yomi থেকে কাঞ্জি)";
        const kataReading = cleanReading((k.on && k.on[0]) || "");
        promptText = kataReading;
        promptEn = primaryMeaning(k) + (secondaryMeaning(k) ? ` · ${secondaryMeaning(k)}` : "");
        sentencePrompt = "";
        tts = cleanReadingForTts(kataReading);
      } else if (effectiveReverseSub === "hiragana") {
        mondaiType = "ひらがな ➔ 漢字 (হিরাগানা থেকে কাঞ্জি)";
        const kunList = (typeof getEffectiveKunList === "function") ? getEffectiveKunList(k) : (k.kun || []);
        const rawHira = kunList[0] || (k.kun && k.kun[0]) || (k.on && k.on[0]) || "";
        const hiraReading = kataToHira(cleanReading(rawHira.split(".")[0]));
        promptText = hiraReading;
        promptEn = primaryMeaning(k) + (secondaryMeaning(k) ? ` · ${secondaryMeaning(k)}` : "");
        sentencePrompt = "";
        tts = cleanReadingForTts(hiraReading);
      } else if (effectiveReverseSub === "meaning") {
        mondaiType = "অর্থ ➔ 漢字 (বাংলা অর্থ থেকে কাঞ্জি)";
        promptText = primaryMeaning(k);
        promptEn = secondaryMeaning(k);
        sentencePrompt = "";
      } else {
        // "auto": Standard JLPT Style
        mondaiType = "問題２ · 表記";
        if (ctx.sentencePromptReverse) {
          sentencePrompt = ctx.sentencePromptReverse;
          sentenceBn = ctx.sentenceBn;
          promptText = primaryMeaning(k);
          promptEn = secondaryMeaning(k);
        } else {
          const kunList = (typeof getEffectiveKunList === "function") ? getEffectiveKunList(k) : (k.kun || []);
          const repReading = (kunList[0] || (k.kun && k.kun[0])) ? kataToHira(cleanReading((kunList[0] || k.kun[0]).split(".")[0])) : cleanReading((k.on && k.on[0]) || "");
          promptText = repReading || primaryMeaning(k);
          promptEn = primaryMeaning(k) + (secondaryMeaning(k) ? ` · ${secondaryMeaning(k)}` : "");
          sentencePrompt = "";
          tts = cleanReadingForTts(repReading);
        }
      }
      const twinGroup = (confusableQuiz && typeof getConfusableGroupForChar === "function") ? getConfusableGroupForChar(k.char) : null;
      const partnerPool = confusableQuiz
        ? ((twinPartnerMap && Array.isArray(twinPartnerMap[k.char])) ? twinPartnerMap[k.char] : (twinGroup ? twinGroup.chars.filter((c) => c !== k.char && byChar[c]) : []))
        : [];
      if (partnerPool.length) {
        // Twin quiz: আসল জোড়ার কাঞ্জি অবশ্যই distractor-এ থাকবে, বাকি স্লট fallback থেকে
        const partners = shuffle(partnerPool);
        const picked = partners.slice(0, 3);
        for (const c of getConfusableKanji(k.char, k, KANJI)) {
          if (picked.length >= 3) break;
          if (c !== answer && !picked.includes(c)) picked.push(c);
        }
        distractors = picked;
      } else {
        distractors = getConfusableKanji(k.char, k, KANJI);
      }
    } else if (effectiveMode === "reading") {
      readingTarget = effectiveReadingSub;
      if (effectiveReadingSub === "on") {
        mondaiType = "音読み · On'yomi (কাতাকানা)";
        answer = cleanReading((k.on && k.on[0]) || "");
        promptText = k.char;
        promptEn = primaryMeaning(k);
        tts = cleanReadingForTts(answer);
        sentencePrompt = "";
        const rawDist = generateReadingDistractors(kataToHira(answer), k, KANJI);
        distractors = rawDist.map(hiraToKata);
      } else if (effectiveReadingSub === "kun") {
        mondaiType = "訓読み · Kun'yomi (হিরাগানা)";
        const kunList = (typeof getEffectiveKunList === "function") ? getEffectiveKunList(k) : (k.kun || []);
        const primaryKun = (kunList[0] || (k.kun && k.kun[0]) || "").split(".")[0];
        answer = kataToHira(cleanReading(primaryKun || kunList[0] || ""));
        promptText = k.char;
        promptEn = primaryMeaning(k);
        tts = cleanReadingForTts(answer);
        sentencePrompt = "";
        distractors = generateReadingDistractors(answer, k, KANJI);
      } else {
        mondaiType = "問題１ · 漢字読み";
        answer = ctx.answer || k.char;
        promptText = k.char;
        if (ctx.sentencePromptReading) {
          sentencePrompt = ctx.sentencePromptReading;
          sentenceBn = ctx.sentenceBn;
        }
        distractors = generateReadingDistractors(answer, k, KANJI);
        tts = cleanReadingForTts(answer);
      }
    } else if (effectiveMode === "listening") {
      mondaiType = "聴解 · Listening";
      tts = (k.kunTts && k.kunTts[0]) || (k.kun && k.kun[0] ? cleanReading(k.kun[0]) : "") || (k.onTts && k.onTts[0]) || (k.on && k.on[0] ? cleanReading(k.on[0]) : "") || k.char;
      if (k.example && k.example.reading) {
        wordTts = cleanReading(k.example.reading);
      } else if (k.examples && k.examples[0] && k.examples[0].tts) {
        wordTts = k.examples[0].tts;
      }
      if (listeningSubMode === "kanji") {
        answer = k.char;
        distractors = getConfusableKanji(k.char, k, KANJI);
      } else {
        answer = primaryMeaning(k);
        distractors = generateMeaningDistractors(k, KANJI);
      }
    } else {
      // meaning or flashcard
      mondaiType = "意味 · Meaning";
      answer = primaryMeaning(k);
      promptText = k.char;
      tts = (k.kunTts && k.kunTts[0]) || (k.kun && k.kun[0] ? cleanReading(k.kun[0]) : "") || (k.onTts && k.onTts[0]) || (k.on && k.on[0] ? cleanReading(k.on[0]) : "") || k.char;
      if (ctx.sentencePromptMeaning) {
        sentencePrompt = ctx.sentencePromptMeaning;
        sentenceBn = ctx.sentenceBn;
      }
      distractors = generateMeaningDistractors(k, KANJI);
    }

    // Safety fallback: ensure exactly 3 distinct distractors
    const isKanjiChoice = effectiveMode === "reverse" || (effectiveMode === "listening" && listeningSubMode === "kanji");
    const finalDistractors = [];
    const seen = effectiveMode === "reading" ? getAllValidReadingsForKanji(k) : new Set([answer]);
    seen.add(answer);
    if (effectiveMode === "reading" && effectiveReadingSub === "on") {
      (k.on || []).forEach((o) => seen.add(cleanReading(o)));
    }
    for (const d of distractors) {
      if (d && !seen.has(d)) {
        seen.add(d);
        finalDistractors.push(d);
        if (finalDistractors.length === 3) break;
      }
    }
    if (finalDistractors.length < 3) {
      const targetSlashM = effectiveMode === "reading" ? -1 : meaningSlashCount(answer);
      const targetPrimaryM = primaryMeaning(k);
      for (const other of shuffle(KANJI)) {
        if (finalDistractors.length === 3) break;
        let cand = "";
        if (isKanjiChoice) {
          cand = other.char;
          // সমার্থক কাঞ্জি distractors-এ দিলে একই অর্থের দুই উত্তর হয়ে যায় — বাদ
          if (primaryMeaning(other) === targetPrimaryM) continue;
        } else if (effectiveMode === "reading") {
          if (effectiveReadingSub === "on") {
            cand = cleanReading((other.on && other.on[0]) || "");
            if (!isPlausibleReadingVariant(kataToHira(cand))) continue;
            cand = hiraToKata(kataToHira(cand));
          } else if (effectiveReadingSub === "kun") {
            const oKun = (typeof getEffectiveKunList === "function") ? getEffectiveKunList(other) : (other.kun || []);
            cand = kataToHira(cleanReading((oKun[0] || (other.kun && other.kun[0]) || "").split(".")[0]));
            if (!isPlausibleReadingVariant(cand)) continue;
          } else {
            cand = kataToHira(cleanReading((other.kun && other.kun[0]) || (other.on && other.on[0]) || ""));
            if (!isPlausibleReadingVariant(cand)) continue;
          }
        } else {
          cand = primaryMeaning(other);
          if (!cand || meaningSlashCount(cand) !== targetSlashM) continue;
        }
        if (cand && !seen.has(cand)) {
          seen.add(cand);
          finalDistractors.push(cand);
        }
      }
      // শেষ চেষ্টা: গঠন মেলানো না গেলে আগের মতোই (তবুও সমার্থক কাঞ্জি নয়)
      if (finalDistractors.length < 3) {
        for (const other of shuffle(KANJI)) {
          if (finalDistractors.length === 3) break;
          const cand = isKanjiChoice ? other.char : primaryMeaning(other);
          if (!cand || seen.has(cand)) continue;
          if (isKanjiChoice && primaryMeaning(other) === targetPrimaryM) continue;
          seen.add(cand);
          finalDistractors.push(cand);
        }
      }
    }

    const acceptedAnswers = effectiveMode === "reading"
      ? (effectiveReadingSub === "on"
          ? (k.on || []).map(cleanReading).filter(Boolean)
          : effectiveReadingSub === "kun"
            ? ((typeof getEffectiveKunList === "function" ? getEffectiveKunList(k) : (k.kun || [])).map((r) => kataToHira(cleanReading(r.split(".")[0]))).filter(Boolean))
            : Array.from(new Set([answer, ...(!ctx.verified ? getAllValidReadingsForKanji(k) : [])]))
        )
      : [answer];

    return {
      char: k.char,
      answer,
      acceptedAnswers,
      meaning: primaryMeaning(k),
      meaningEn: secondaryMeaning(k),
      promptText,
      promptEn,
      sentencePrompt,
      sentenceBn,
      mondaiType,
      readingTarget,
      tts,
      wordTts,
      listeningTarget: effectiveMode === "listening" ? listeningSubMode : "meaning",
      level: k.level,
      strokes: k.strokes,
      twinTipBn: confusableQuiz ? ((twinTipMap && twinTipMap[k.char]) || "") : "",
      twinChars: (confusableQuiz && twinPartnerMap && twinPartnerMap[k.char]) ? [...new Set([...twinPartnerMap[k.char], k.char])] : null,
      reviewKind,
      options: shuffle([answer, ...finalDistractors]),
    };
  });

  quiz = {
    active: true,
    done: false,
    level,
    mode,
    category,
    questions,
    index: 0,
    score: 0,
    selected: null,
    answers: [],
    timeLeft: mode === "mock" ? 25 * 60 : null,
    poolChars: pool.map((k) => k.char),
    gradeSrs,
    confusableQuiz,
    lapsedChars: {},
  };

  if (mode === "mock") persistQuizInterval();

  render(true);
  window.scrollTo(0, 0);

  if (mode === "listening" && questions[0] && questions[0].tts) {
    setTimeout(() => speakJapanese(questions[0].tts), 350);
  }
}

function answerQuestion(selected) {
  if (!quiz || !quiz.active || quiz.selected !== null) return;
  const q = quiz.questions[quiz.index];
  if (!q) return;

  quiz.selected = selected;
  const isRight = selected === q.answer || (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.includes(selected));
  if (isRight) quiz.score += 1;

  state.quiz.total += 1;
  if (isRight) state.quiz.correct += 1;
  recordStudy();
  if (quiz.gradeSrs) {
    recordSrsAnswer(q.char, isRight, isRight ? 3 : 1);
  }

  quiz.answers.push({
    char: q.char,
    meaning: q.meaning,
    meaningEn: q.meaningEn,
    answer: q.answer,
    correct: isRight,
    selected,
    mondaiType: q.mondaiType || "",
  });

  /* Weak-spot loop: graded review-এ ভুল হলে একই session-এ কার্ডটি আবার আসবে */
  if (quiz.gradeSrs && !isRight) {
    if (!quiz.lapsedChars || typeof quiz.lapsedChars !== "object") quiz.lapsedChars = {};
    if (!quiz.lapsedChars[q.char] && quiz.questions.length < (quiz.poolChars.length || 10) + 12) {
      quiz.lapsedChars[q.char] = true;
      quiz.questions.push(q);
    }
  }
  /* Confusable: ঠিক যে কাঞ্জিতে ভুল হয়েছে সেটাই লক্ষ্য; ভুল বিকল্পটিও পরিচয়ের জন্য ফিরবে */
  if (quiz.confusableQuiz && !isRight) {
    if (!quiz.confusableMisses || typeof quiz.confusableMisses !== "object") quiz.confusableMisses = {};
    quiz.confusableMisses[q.char] = (quiz.confusableMisses[q.char] || 0) + 1;
    if (!quiz.lapsedChars || typeof quiz.lapsedChars !== "object") quiz.lapsedChars = {};
    if (!quiz.lapsedChars[q.char] && quiz.questions.length < (quiz.poolChars.length || 10) + 12) {
      quiz.lapsedChars[q.char] = true;
      const wrongKanji = typeof selected === "string" && byChar[selected] ? byChar[selected] : null;
      quiz.questions.push(q);
      if (wrongKanji && wrongKanji.char !== q.char && !quiz.questions.some((x) => x.char === wrongKanji.char)) {
        const twinQ = { ...q, char: wrongKanji.char, answer: wrongKanji.char, meaning: primaryMeaning(wrongKanji), meaningEn: secondaryMeaning(wrongKanji) };
        quiz.questions.push(twinQ);
      }
    }
  }

  saveState();
  persistActiveQuiz();
  render(false);
}

function advanceQuizNext() {
  if (!quiz || !quiz.active || quiz.selected === null) return;
  clearTimeout(quizTimer);
  quizTimer = null;
  quiz.index += 1;
  quiz.selected = null;

  if (quiz.index >= quiz.questions.length) {
    clearInterval(mockInterval);
    quiz.active = false;
    quiz.done = true;
    state.best = Math.max(state.best, quiz.score);
    clearPersistedQuiz();
    saveState();
    render(true);
    window.scrollTo(0, 0);
  } else {
    persistActiveQuiz();
    render(true);
    window.scrollTo(0, 0);
    const nextQ = quiz.questions[quiz.index];
    if (quiz.mode === "listening" && nextQ && nextQ.tts) {
      setTimeout(() => speakJapanese(nextQ.tts), 300);
    }
  }
}

function submitFlashcardRating(rating) {
  if (!quiz || !quiz.active || quiz.mode !== "flashcard") return;
  const q = quiz.questions[quiz.index];
  if (!q) return;

  recordStudy();
  if (!quiz.lapsedChars || typeof quiz.lapsedChars !== "object") quiz.lapsedChars = {};
  if (rating === "again") {
    // সেশনে একই কার্ডে প্রথম Again-ই lapse; পরের Again শুধু কার্ড আবার দেখাবে
    if (!quiz.lapsedChars[q.char]) {
      recordSrsAnswer(q.char, false, 1);
      quiz.lapsedChars[q.char] = true;
    }
    quiz.answers.push({ char: q.char, meaning: primaryMeaning(q), correct: false, selected: "ভুলে গেছি" });
  } else if (rating === "hard") {
    recordSrsAnswer(q.char, true, 2);
    quiz.score += 1;
    quiz.answers.push({ char: q.char, meaning: primaryMeaning(q), correct: true, selected: "কষ্টে মনে পড়েছে" });
  } else if (rating === "easy") {
    recordSrsAnswer(q.char, true, 4);
    quiz.score += 1;
    quiz.answers.push({ char: q.char, meaning: primaryMeaning(q), correct: true, selected: "খুব সহজ" });
  } else {
    recordSrsAnswer(q.char, true, 3);
    quiz.score += 1;
    quiz.answers.push({ char: q.char, meaning: primaryMeaning(q), correct: true, selected: "মনে আছে" });
  }

  quiz.index += 1;
  if (rating === "again") {
    quiz.questions.push(q);
  }
  quiz.revealed = false;
  quiz.showStory = false;
  if (!quiz.storyForChars || typeof quiz.storyForChars !== "object") quiz.storyForChars = {};
  /* ভুল হলে (Again) ওই কার্ড আবার এলে গল্প স্বয়ংক্রিয়ভাবে দেখানো হবে */
  if (rating === "again") quiz.storyForChars[q.char] = true;
  else delete quiz.storyForChars[q.char];

  if (quiz.index >= quiz.questions.length) {
    quiz.active = false;
    quiz.done = true;
    clearPersistedQuiz();
    saveState();
    render(true);
    window.scrollTo(0, 0);
  } else {
    persistActiveQuiz();
    saveState();
    render(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function finishMockExam() {
  clearInterval(mockInterval);
  clearTimeout(quizTimer);
  if (!quiz || !quiz.active) return;
  quiz.active = false;
  quiz.done = true;
  state.best = Math.max(state.best, quiz.score);
  clearPersistedQuiz();
  saveState();
  render(true);
  window.scrollTo(0, 0);
}

function quitQuiz() {
  clearTimeout(quizTimer);
  clearInterval(mockInterval);
  clearPersistedQuiz();
  quiz = null;
  render(true);
  snackbar("Quiz ended — no worries", "info");
}

/* ---------- Reset & Shortcuts Dialogs ---------- */

function openShortcutsDialog() {
  const dialog = document.getElementById("shortcuts-dialog");
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
}

function closeShortcutsDialog() {
  const dialog = document.getElementById("shortcuts-dialog");
  if (dialog && dialog.open) {
    dialog.close();
  }
}

let pwaInstalledSession = false;

function isAppInstalled() {
  if (typeof window === "undefined") return false;
  try {
    if (pwaInstalledSession) return true;
    if (window.navigator && window.navigator.standalone === true) return true;
    if (typeof document !== "undefined" && document.referrer && document.referrer.includes("android-app://")) return true;
    if (typeof window.matchMedia === "function") {
      if (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.matchMedia("(display-mode: fullscreen)").matches ||
        window.matchMedia("(display-mode: minimal-ui)").matches ||
        window.matchMedia("(display-mode: window-controls-overlay)").matches
      ) {
        return true;
      }
    }
  } catch (_) {}
  return false;
}

function syncInstallButtonVisibility() {
  const btn = document.getElementById("install-app-btn");
  if (!btn) return;
  const installed = isAppInstalled();
  if (btn.classList && typeof btn.classList.toggle === "function") {
    btn.classList.toggle("hidden", installed);
  }
  if (btn.style) {
    btn.style.display = installed ? "none" : "";
  }
}

function promptInstallApp() {
  if (isAppInstalled()) {
    snackbar("✓ অ্যাপটি ইতিমধ্যে আপনার ডিভাইসে ইনস্টল করা আছে!", "check");
    syncInstallButtonVisibility();
    return;
  }
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((choiceResult) => {
      if (choiceResult && choiceResult.outcome === "accepted") {
        pwaInstalledSession = true;
        syncInstallButtonVisibility();
        if (currentView === "profile" || currentView === "settings") render(false);
        snackbar("✓ ইনস্টলেশন শুরু হয়েছে...", "check");
      }
      deferredInstallPrompt = null;
    });
  } else {
    openInstallGuide();
  }
}

function openInstallGuide() {
  const dialog = document.getElementById("install-dialog");
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
}

function closeInstallGuide() {
  const dialog = document.getElementById("install-dialog");
  if (dialog && dialog.open) {
    dialog.close();
  }
}

function resetProgress() {
  clearTimeout(quizTimer);
  quiz = null;
  closeSheet();
  state = freshState();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  const dialog = document.getElementById("confirm-dialog");
  if (dialog && dialog.open) dialog.close();
  currentView = "home";
  browseFilter = "all";
  searchQuery = "";
  applyDisplayPrefs();
  render(true);
  window.scrollTo(0, 0);
  snackbar("All progress reset", "refresh");
}

/* ---------- Speech ---------- */

/* Chrome/Android ভয়েস লিস্ট async লোড করে — ভয়েস না থাকলে একবার জানানো হয় */
let jaVoiceWarned = false;

function japaneseVoiceAvailable() {
  if (!("speechSynthesis" in window)) return false;
  const voices = speechSynthesis.getVoices ? speechSynthesis.getVoices() : [];
  return voices.some((item) => item.lang?.toLowerCase().startsWith("ja"));
}

if ("speechSynthesis" in window) {
  /* Auto-load toast বন্ধ: শুধু ব্যবহারকারী অডিও চালালে ও ভয়েস না থাকলে জানানো হবে */
  const cacheJaVoiceState = () => {
    if (japaneseVoiceAvailable()) jaVoiceWarned = false;
  };
  if (typeof speechSynthesis.addEventListener === "function") {
    speechSynthesis.addEventListener("voiceschanged", cacheJaVoiceState);
  } else {
    speechSynthesis.onvoiceschanged = cacheJaVoiceState;
  }
}

function speakJapanese(text, triggerEl) {
  if (!text) return;
  if (!("speechSynthesis" in window)) {
    snackbar("এই ব্রাউজারে জাপানি অডিও সাপোর্ট নেই", "info");
    return;
  }
  if (triggerEl && triggerEl.classList) {
    document.querySelectorAll(".is-speaking").forEach((el) => el.classList.remove("is-speaking"));
    triggerEl.classList.add("is-speaking");
    setTimeout(() => triggerEl.classList.remove("is-speaking"), 950);
  }
  try {
    speechSynthesis.cancel();
    if (speechSynthesis.paused) speechSynthesis.resume();
  } catch (_) {}

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = state.prefs?.audioSlow ? 0.65 : 0.85;
  const voices = speechSynthesis.getVoices ? speechSynthesis.getVoices() : [];
  const voice = voices.find((item) => item.lang?.toLowerCase().startsWith("ja"));
  if (voice) utterance.voice = voice;
  else if (voices.length > 0 && !jaVoiceWarned) {
    jaVoiceWarned = true;
    snackbar("জাপানি ভয়েস পাওয়া যায়নি — ডিভাইসের টেক্সট-টু-স্পিচ সেটিংসে Japanese voice ইনস্টল করুন", "info");
  }
  speechSynthesis.speak(utterance);
}

function speakJapaneseSlow(text, triggerEl) {
  if (!text) return;
  if (!("speechSynthesis" in window)) {
    snackbar("এই ব্রাউজারে জাপানি অডিও সাপোর্ট নেই", "info");
    return;
  }
  if (triggerEl && triggerEl.classList) {
    document.querySelectorAll(".is-speaking").forEach((el) => el.classList.remove("is-speaking"));
    triggerEl.classList.add("is-speaking");
    setTimeout(() => triggerEl.classList.remove("is-speaking"), 1200);
  }
  try {
    speechSynthesis.cancel();
    if (speechSynthesis.paused) speechSynthesis.resume();
  } catch (_) {}

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = 0.55;
  const voices = speechSynthesis.getVoices ? speechSynthesis.getVoices() : [];
  const voice = voices.find((item) => item.lang?.toLowerCase().startsWith("ja"));
  if (voice) utterance.voice = voice;
  else if (voices.length > 0 && !jaVoiceWarned) {
    jaVoiceWarned = true;
    snackbar("জাপানি ভয়েস পাওয়া যায়নি — ডিভাইসের টেক্সট-টু-স্পিচ সেটিংসে Japanese voice ইনস্টল করুন", "info");
  }
  speechSynthesis.speak(utterance);
}

/* ---------- Actions ---------- */

let searchBlurTimer = null;

function syncBrowseSearchCollapse() {
  const active = Boolean((searchQuery && searchQuery.trim()) || (document.body && document.body.classList && document.body.classList.contains("search-focus-active")));
  document.querySelectorAll(".browse-view-head, .browse-topic-filter, #browse-ref-hub").forEach((el) => {
    if (el && el.classList) el.classList.toggle("search-collapsed", active);
  });
}

function enterSearchFocusMode(inputEl) {
  clearTimeout(searchBlurTimer);
  if (document.body && document.body.classList) {
    document.body.classList.add("search-focus-active");
  }
  syncBrowseSearchCollapse();
  setTimeout(() => {
    if (currentView === "browse") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (inputEl && typeof inputEl.scrollIntoView === "function") {
      inputEl.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, 60);
}

function exitSearchFocusMode() {
  clearTimeout(searchBlurTimer);
  if (document.body && document.body.classList) {
    document.body.classList.remove("search-focus-active");
  }
  if (document.activeElement && typeof document.activeElement.blur === "function" && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    document.activeElement.blur();
  }
  syncBrowseSearchCollapse();
}

function focusSearch() {
  requestAnimationFrame(() => {
    const input = document.getElementById("kanji-search");
    if (input) {
      input.focus();
      enterSearchFocusMode(input);
    }
  });
}

function syncChips(action, key, value) {
  document.querySelectorAll(`[data-action="${action}"]`).forEach((chip) => {
    const on = (chip.dataset[key] || "") === value;
    chip.classList.toggle("active", on);
    if (chip.hasAttribute("aria-selected")) chip.setAttribute("aria-selected", on);
    if (chip.hasAttribute("aria-pressed")) chip.setAttribute("aria-pressed", on);
  });
}

function filterWords() {
  const list = filteredWords();
  const shown = list.slice(0, wordsLimit);

  const el = document.getElementById("word-list");
  if (el) el.innerHTML = wordListMarkup(shown);

  const count = document.getElementById("word-count");
  if (count) count.textContent = `${list.length} word${list.length === 1 ? "" : "s"}${wordsQuery.trim() ? " found" : ""}`;

  const remaining = list.length - shown.length;
  const more = document.getElementById("words-more");
  if (more) {
    more.classList.toggle("hidden", remaining <= 0);
    if (remaining > 0) more.textContent = `Show ${Math.min(remaining, 60)} more · ${remaining} left`;
  }

  const empty = document.getElementById("word-empty");
  if (empty) empty.classList.toggle("hidden", list.length !== 0);

  const clear = viewEl.querySelector(".search-clear");
  if (clear) clear.classList.toggle("hidden", !wordsQuery);
}

function handleAction(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  switch (action) {
    case "open-kanji":
      openKanji(target.dataset.char);
      break;
    case "reader-word-popup": {
      const word = target.dataset.word || "";
      const firstKanji = [...word].find((c) => byChar[c]) || "";
      readerWordPopup = {
        word,
        reading: target.dataset.reading || "",
        meaning: target.dataset.meaning || "",
        kanji: firstKanji,
      };
      render(false);
      break;
    }
    case "reader-word-close":
      readerWordPopup = null;
      render(false);
      break;
    case "sheet-tab":
      switchSheetTab(target.dataset.tab);
      break;
    case "sheet-back":
      sheetBack();
      break;
    case "close-sheet":
      closeSheet();
      break;
    case "nav-hierarchy-level": {
      const level = target.dataset.level || "N5";
      const targetChar = sheetChar;
      browseFilter = level;
      browseCategory = "all";
      searchQuery = "";
      const list = filteredKanji();
      const idx = targetChar ? list.findIndex((x) => x.char === targetChar) : -1;
      kanjiLimit = idx >= 72 ? Math.ceil((idx + 24) / 72) * 72 : 72;
      closeSheet();
      setView("browse", true);
      if (targetChar) jumpToBrowseKanji(targetChar);
      snackbar(`✓ JLPT ${level} কাঞ্জি তালিকায় (${targetChar || ""}) এসেছেন`, "check");
      break;
    }
    case "nav-hierarchy-cat": {
      const level = target.dataset.level || "N5";
      const category = target.dataset.category || "all";
      const targetChar = sheetChar;
      browseFilter = level;
      browseCategory = category;
      searchQuery = "";
      const list = filteredKanji();
      const idx = targetChar ? list.findIndex((x) => x.char === targetChar) : -1;
      kanjiLimit = idx >= 72 ? Math.ceil((idx + 24) / 72) * 72 : 72;
      closeSheet();
      setView("browse", true);
      if (targetChar) jumpToBrowseKanji(targetChar);
      const catLabel = (typeof TAXONOMY !== "undefined" && TAXONOMY.kanjiCategories && TAXONOMY.kanjiCategories[category]) || category;
      snackbar(`✓ ${catLabel} ক্যাটাগরির তালিকায় এসেছেন`, "check");
      break;
    }
    case "jump-resume-kanji": {
      const resumeChar = target.dataset.char;
      if (resumeChar) {
        jumpToBrowseKanji(resumeChar);
        snackbar(`▶ যেখান থেকে বাকি ছিল (${resumeChar}) সেখানে নেওয়া হয়েছে`, "check");
      }
      break;
    }
    case "nav-hierarchy-radical": {
      const radChar = target.dataset.radical;
      closeSheet();
      setView("radicals");
      const inp = document.getElementById("radical-search");
      if (inp && radChar) {
        inp.value = radChar;
        if (typeof filterRadicals === "function") filterRadicals();
      }
      snackbar(`✓ র‍্যাডিক্যাল ${radChar}-এর তালিকায় এসেছেন`, "check");
      break;
    }
    case "fav":
      toggleFavorite(target.dataset.char || sheetChar);
      break;
    case "toggle-learned":
      toggleLearned(target.dataset.char || sheetChar);
      break;
    case "hero-learn": {
      const char = target.dataset.char;
      const k = byChar[char];
      if (!k) break;
      const alreadyLearned = state.learned.includes(char);
      if (!alreadyLearned) {
        state.learned = [...state.learned, char];
        recordStudy();
        if (!state.srs) state.srs = {};
        state.srs[char] = {
          d: fsrsInitDifficulty(3),
          s: fsrsInitStability(3),
          nextReview: Date.now() + 24 * 3600 * 1000,
          lastReview: Date.now(),
          streak: 1,
        };
      }
      heroOffset += 1;
      saveState();
      render(false);
      const nextK = todayKanji();
      snackbar(`「${char}」শেখা সম্পন্ন! নতুন কাঞ্জি「${nextK.char}」এসেছে ✨`, "check");
      break;
    }
    case "next-daily-kanji": {
      heroOffset += 1;
      refreshHeroCardInPlace();
      setupHeroAutoRotate();
      const nextK = todayKanji();
      snackbar(`নতুন কাঞ্জি: 「${nextK.char}」— ${primaryMeaning(nextK)}`, "refresh");
      break;
    }
    case "start-new-lesson": {
      const char = target.dataset.char || (typeof upcomingNewKanji === "function" ? upcomingNewKanji(1)[0]?.char : "");
      if (char && byChar[char]) {
        openKanji(char);
        snackbar(`নতুন কাঞ্জি শেখা শুরু: 「${char}」`, "book");
      } else if (typeof setView === "function") {
        setView("browse");
      }
      break;
    }
    case "toggle-study-level": {
      toggleStudyLevel(target.dataset.level);
      break;
    }
    case "see-all":
      browseFilter = "all";
      searchQuery = "";
      kanjiLimit = 72;
      setView("browse");
      break;
    case "filter-level":
      browseFilter = target.dataset.level;
      searchQuery = "";
      kanjiLimit = 72;
      setView("browse");
      break;
    case "filter": {
      browseFilter = target.dataset.filter;
      kanjiLimit = 72;
      document.querySelectorAll("[data-filter]").forEach((chip) => {
        const active = chip.dataset.filter === browseFilter;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-selected", active);
      });
      renderKanjiGrid();
      break;
    }
    case "filter-category": {
      browseCategory = target.dataset.category || "all";
      kanjiLimit = 72;
      syncChips("filter-category", "category", browseCategory);
      renderKanjiGrid();
      break;
    }
    case "kanji-more":
      loadMoreKanji();
      break;
    case "clear-search": {
      searchQuery = "";
      kanjiLimit = 72;
      const input = document.getElementById("kanji-search");
      if (input) {
        input.value = "";
        input.focus();
      }
      const clear = viewEl.querySelector(".search-clear");
      if (clear) clear.classList.add("hidden");
      syncBrowseSearchCollapse();
      renderKanjiGrid({ showSkeleton: false });
      break;
    }
    case "exit-search-focus": {
      exitSearchFocusMode();
      break;
    }
    case "open-search":
      setView("browse");
      focusSearch();
      break;
    case "open-home":
      setView("home");
      break;
    case "open-life":
      setView("life");
      break;
    case "life-domain": {
      lifeDomain = target.dataset.domain || "shop";
      lifeWordsLimit = 60;
      lifeExamplesLimit = 20;
      render();
      break;
    }
    case "life-words-more":
      lifeWordsLimit += 60;
      render();
      break;
    case "life-examples-more":
      lifeExamplesLimit += 20;
      render();
      break;
    case "start-life-srs-review":
      startLifeSrsReview();
      break;
    case "open-browse":
      setView("browse");
      break;
    case "open-radicals":
      setView("radicals");
      break;
    case "set-radical-position-filter": {
      const pos = target.dataset.position || "all";
      radicalPositionFilter = pos;
      document.querySelectorAll("[data-action='set-radical-position-filter']").forEach((b) => {
        b.classList.toggle("active", (b.dataset.position || "all") === pos);
      });
      filterRadicals();
      break;
    }
    case "set-radical-stroke-filter": {
      const s = target.dataset.strokes || "all";
      radicalStrokeFilter = s;
      document.querySelectorAll("[data-action='set-radical-stroke-filter']").forEach((b) => {
        b.classList.toggle("active", (b.dataset.strokes || "all") === s);
      });
      filterRadicals();
      break;
    }
    case "open-words":
      setView("words");
      break;
    case "open-grammar":
      setView("grammar");
      break;
    case "grammar-tab":
      grammarTab = target.dataset.tab || "list";
      render(false);
      break;
    case "grammar-level":
      grammarLevel = target.dataset.level || "all";
      render(false);
      break;
    case "clear-grammar-search":
      grammarQuery = "";
      render(false);
      break;
    case "open-reader":
      setView("reader");
      break;
    case "reader-sample": {
      const sId = target.dataset.sample;
      if (sId === "1") readerInputText = "私は毎朝七時に起きて、朝ご飯を食べます。";
      else if (sId === "2") readerInputText = "日本へ行ったことがありますから、案内することができます。";
      else readerInputText = "環境問題に関しては、人によって様々な考え方があります。";
      analyzeReaderText();
      render(false);
      break;
    }
    case "reader-analyze": {
      const ta = document.getElementById("reader-textarea");
      if (ta) readerInputText = ta.value;
      analyzeReaderText();
      render(false);
      break;
    }
    case "open-printable":
      setView("printable");
      break;
    case "open-confusable":
      setView("confusable");
      break;
    case "confusable-level":
      confusableLevel = target.dataset.level || "all";
      render(false);
      break;
    case "clear-confusable-search":
      confusableQuery = "";
      render(false);
      break;
    case "confusable-quiz":
      startConfusableQuiz(target.dataset.chars || "");
      break;
    case "open-kana":
      setView("kana");
      break;
    case "kana-script":
      kanaScript = target.dataset.script || "both";
      render(false);
      break;
    case "kana-script-toggle":
      kanaScript = kanaScript === "kata" ? "hira" : "kata";
      render(false);
      break;
    case "kana-group":
      kanaGroup = target.dataset.group || "all";
      if (kanaGroup !== "all" && typeof KANA_DATA !== "undefined") {
        const firstIdx = KANA_DATA.findIndex((x) => x.group === kanaGroup);
        if (firstIdx >= 0) kanaSelectedIdx = firstIdx;
      }
      render(false);
      break;
    case "select-kana":
    case "kana-select": {
      const idx = parseInt(target.dataset.idx, 10);
      if (!Number.isNaN(idx) && typeof KANA_DATA !== "undefined" && KANA_DATA[idx]) {
        kanaSelectedIdx = idx;
        render(false);
        speakJapanese(KANA_DATA[idx].hira);
      }
      break;
    }
    case "kana-prev":
      if (typeof KANA_DATA !== "undefined" && KANA_DATA.length) {
        kanaSelectedIdx = (kanaSelectedIdx - 1 + KANA_DATA.length) % KANA_DATA.length;
        render(false);
        speakJapanese(KANA_DATA[kanaSelectedIdx].hira);
      }
      break;
    case "kana-next":
      if (typeof KANA_DATA !== "undefined" && KANA_DATA.length) {
        kanaSelectedIdx = (kanaSelectedIdx + 1) % KANA_DATA.length;
        render(false);
        speakJapanese(KANA_DATA[kanaSelectedIdx].hira);
      }
      break;
    case "kana-canvas-undo":
      undoKanaStroke();
      break;
    case "kana-canvas-clear":
      clearKanaCanvas();
      break;
    case "kana-canvas-guide":
      toggleKanaGuide();
      break;
    case "start-kana-quiz":
      startKanaQuiz();
      break;
    case "quick-flashcards":
    case "quick-start-flashcard":
      quizMode = "flashcard";
      startQuiz(quizLevel, "flashcard", "all");
      break;
    case "quick-listening":
    case "quick-start-listening":
      quizMode = "listening";
      startQuiz(quizLevel, "listening", "all");
      break;
    case "printable-level":
      printableLevel = target.dataset.level || "target";
      printablePage = 0;
      render(false);
      break;
    case "printable-page-prev":
      if (printablePage > 0) {
        printablePage--;
        render(false);
      }
      break;
    case "printable-page-next":
      printablePage++;
      render(false);
      break;
    case "printable-per-page": {
      const cnt = parseInt(target.dataset.count, 10);
      if ([2, 3, 4, 5, 6].includes(cnt)) {
        printablePerPage = cnt;
        printablePage = 0;
        render(false);
      }
      break;
    }
    case "printable-mode":
      printableStyleMode = target.dataset.mode || "school";
      render(false);
      break;
    case "printable-meaning-toggle":
      printableShowMeaning = !printableShowMeaning;
      render(false);
      break;
    case "printable-custom-apply": {
      const inp = document.getElementById("printable-custom-input");
      const rawText = inp ? inp.value.trim() : "";
      if (rawText) {
        const kanjiOnly = typeof extractKanjiOnly === "function"
          ? extractKanjiOnly(rawText)
          : Array.from(rawText).filter((ch) => /[\u4e00-\u9faf]/.test(ch));

        if (kanjiOnly.length === 0) {
          snackbar("কোনো কাঞ্জি পাওয়া যায়নি! (হিরাগানা/কাতাকানা বা রোমাজি ছাড়া কাঞ্জি লিখুন বা পেস্ট করুন)", "info");
          break;
        }

        // Cleaned string containing only extracted unique kanji
        printableCustomChars = kanjiOnly.join("");
        printableLevel = "custom";
        printablePage = 0;
        render(false);

        const matched = getPrintableKanjiPool();
        const nonDbCount = kanjiOnly.length - matched.length;
        if (matched.length > 0) {
          const msg = nonDbCount > 0
            ? `ফিল্টার করে ${matched.length}টি কাঞ্জি শিটে নেওয়া হয়েছে (${nonDbCount}টি ডাটাবেসের বাইরে বাদ পড়েছে)`
            : `টেক্সট থেকে ${matched.length}টি কাঞ্জি বের করে প্র্যাকটিস শিট তৈরি হয়েছে!`;
          snackbar(msg, "check");
        } else {
          snackbar("কাঞ্জিগুলো আমাদের JLPT N5–N1 ডাটাবেসে পাওয়া যায়নি", "info");
        }
      } else {
        snackbar("অনুগ্রহ করে টেক্সট বা কাঞ্জি পেস্ট করুন (যেমন: 私は日本語を勉強します)", "info");
      }
      break;
    }
    case "download-printable-sheet":
      downloadSchoolWorksheetCanvas();
      break;
    case "window-print":
      triggerPrintablePrint();
      break;
    case "mock-submit":
      if (confirm("আপনি কি এখনই পরীক্ষা সমাপ্ত করে ফলাফল দেখতে চান?")) {
        finishMockExam();
      }
      break;
    case "clear-word-search": {
      wordsQuery = "";
      const input = document.getElementById("word-search");
      if (input) {
        input.value = "";
        input.focus();
      }
      filterWords();
      break;
    }
    case "word-topic":
      wordsTopic = target.dataset.topic || "all";
      wordsLimit = 60;
      syncChips("word-topic", "topic", wordsTopic);
      filterWords();
      break;
    case "word-pos":
      wordsPos = target.dataset.pos || "all";
      wordsLimit = 60;
      syncChips("word-pos", "pos", wordsPos);
      filterWords();
      break;
    case "word-level":
      wordsLevel = target.dataset.level || "all";
      wordsLimit = 60;
      syncChips("word-level", "level", wordsLevel);
      filterWords();
      break;
    case "words-more":
      wordsLimit += 60;
      filterWords();
      break;
    case "clear-radical-search":
      clearRadicalSearch();
      break;
    case "open-profile":
      setView("profile");
      break;
    case "open-settings":
      setView("settings");
      break;
    case "toggle-pref":
      togglePref(target.dataset.pref);
      break;
    case "cycle-kanji-size":
      cycleKanjiSize();
      break;
    case "set-kanji-size":
      setKanjiSize(target.dataset.size);
      break;
    case "reset-prefs":
      resetPrefs();
      break;
    case "stage-mode-watch":
      setStageMode("watch");
      break;
    case "stage-mode-draw":
      setStageMode("draw");
      break;
    case "stroke-replay":
      strokeReplay();
      break;
    case "stroke-prev":
      strokeStep(-1);
      break;
    case "stroke-next":
      strokeStep(1);
      break;
    case "stroke-play":
      strokePlay();
      break;
    case "stroke-toggle-numbers":
      strokeToggleNumbers();
      break;
    case "canvas-undo":
      undoPracticeStroke();
      break;
    case "canvas-clear":
      clearPracticeCanvas();
      break;
    case "canvas-check-strokes":
      checkPracticeStrokes();
      break;
    case "canvas-toggle-guide":
      togglePracticeGuide();
      break;
    case "canvas-memory-test":
      togglePracticeMemoryTest();
      break;
    case "canvas-pen-size":
      cyclePracticePenSize();
      break;
    case "canvas-toggle-xl":
      togglePracticeXL();
      break;
    case "canvas-save-rep":
      savePracticeRep();
      break;
    case "save-kanji-note": {
      const char = target.dataset.char || sheetChar;
      const input = document.getElementById("kanji-note-input");
      if (!char || !input) break;
      const text = input.value.trim().slice(0, 500);
      if (!state.notes) state.notes = {};
      if (text) {
        state.notes[char] = text;
        saveState();
        refreshSheet();
        if (currentView === "browse") renderKanjiGrid({ showSkeleton: false });
        snackbar(`📝 「${char}」 কাঞ্জির ব্যক্তিগত নোট সংরক্ষিত হয়েছে!`, "check");
      } else {
        delete state.notes[char];
        saveState();
        refreshSheet();
        if (currentView === "browse") renderKanjiGrid({ showSkeleton: false });
        snackbar("নোট মুছে ফেলা হয়েছে", "info");
      }
      break;
    }
    case "clear-kanji-note": {
      const char = target.dataset.char || sheetChar;
      if (!char || !state.notes) break;
      delete state.notes[char];
      saveState();
      refreshSheet();
      if (currentView === "browse") renderKanjiGrid({ showSkeleton: false });
      snackbar("নোট মুছে ফেলা হয়েছে", "trash");
      break;
    }
    case "start-weak-spot-review":
      startWeakSpotReview();
      break;
    case "start-srs-review":
      startSrsReview();
      break;
    case "srs-start": {
      const char = target.dataset.char || sheetChar;
      if (!state.learned.includes(char)) {
        state.learned.push(char);
      }
      if (!state.srs) state.srs = {};
      state.srs[char] = {
        d: fsrsInitDifficulty(3),
        s: fsrsInitStability(3),
        nextReview: Date.now() + 24 * 3600 * 1000,
        lastReview: Date.now(),
        streak: 1,
      };
      recordStudy();
      saveState();
      refreshSheet();
      render(false);
      snackbar(`「${char}」বৈজ্ঞানিক FSRS চক্রে যুক্ত হয়েছে! প্রথম রিভিশন আগামীকাল।`, "check");
      break;
    }
    case "srs-reset": {
      const char = target.dataset.char || sheetChar;
      state.learned = state.learned.filter((c) => c !== char);
      if (state.srs) delete state.srs[char];
      saveState();
      refreshSheet();
      render(false);
      snackbar(`「${char}」FSRS ডেক থেকে মুছে ফেলা হয়েছে`, "refresh");
      break;
    }
    case "srs-review-single": {
      const char = target.dataset.char || sheetChar;
      const k = byChar[char];
      if (k) {
        closeSheet();
        startQuiz(k.level, "reading", "all", [k]);
      }
      break;
    }
    case "quiz-level":
      quizLevel = target.dataset.level;
      render(false);
      break;
    case "quiz-mode":
      hideSnackbar();
      quizMode = target.dataset.mode || "meaning";
      render(false);
      break;
    case "quiz-category":
      quizCategory = target.dataset.category || "all";
      render(false);
      break;
    case "quiz-deck-size": {
      const sz = parseInt(target.dataset.size, 10);
      if ([10, 20, 35, 50].includes(sz)) {
        quizDeckSize = sz;
        render(false);
      }
      break;
    }
    case "flashcard-front-mode":
      flashcardFrontMode = target.dataset.front || "kanji";
      render(false);
      break;
    case "listening-sub-mode":
    case "listening-submode":
      listeningSubMode = target.dataset.sub || target.dataset.submode || "meaning";
      render(false);
      break;
    case "reading-sub-mode":
      readingSubMode = target.dataset.sub || "all";
      globalThis.readingSubMode = readingSubMode;
      render(false);
      break;
    case "reverse-sub-mode":
      reverseSubMode = target.dataset.sub || "auto";
      globalThis.reverseSubMode = reverseSubMode;
      render(false);
      break;
    case "start-quiz":
      startQuiz(quizLevel, quizMode, quizCategory);
      break;
    case "answer":
      answerQuestion(target.dataset.answer);
      break;
    case "quiz-next":
      advanceQuizNext();
      break;
    case "flashcard-reveal":
      if (quiz && quiz.active) {
        quiz.revealed = true;
        quiz.showStory = false;
        render(false);
      }
      break;
    case "toggle-recall-story":
      if (quiz && quiz.active && quiz.revealed) {
        quiz.showStory = !quiz.showStory;
        render(false);
      }
      break;
    case "flashcard-rate": {
      if (!quiz || !quiz.active) break;
      const btn = target.closest("[data-rating]");
      const rating = btn ? btn.dataset.rating : "good";
      submitFlashcardRating(rating);
      break;
    }
    case "toggle-srs-info": {
      const box = document.getElementById("srs-info-box");
      if (!box) break;
      box.hidden = !box.hidden;
      break;
    }
    case "speak":
      speakJapanese(target.dataset.text, target);
      break;
    case "speak-slow":
      speakJapaneseSlow(target.dataset.text, target);
      break;
    case "quit-quiz":
      quitQuiz();
      break;
    case "retry-data-load": {
      const loaders = [KanjiDataLoader, VocabDataLoader, GrammarDataLoader].filter(Boolean);
      const failed = loaders.filter((l) => l.getStatus() === "error");
      const targets = failed.length ? failed : loaders.filter((l) => !l.isReady() && l.getStatus() !== "loading");
      if (targets.length) {
        Promise.all(targets.map((l) => l.retry())).then(() => {
          if (sheetChar) refreshSheet();
          render(false);
        });
      }
      break;
    }
    case "quiz-again":
      startQuiz(
        quiz ? quiz.level : quizLevel,
        quiz ? quiz.mode : quizMode,
        quiz ? quiz.category : quizCategory,
        quiz && Array.isArray(quiz.poolChars) ? quiz.poolChars.map((c) => byChar[c]).filter(Boolean) : null
      );
      break;
    case "quiz-redo-wrong": {
      const wrongChars = quiz && Array.isArray(quiz.answers)
        ? quiz.answers.filter((a) => !a.correct).map((a) => a.char)
        : [];
      const wrongPool = [...new Set(wrongChars)].map((c) => byChar[c]).filter(Boolean);
      if (wrongPool.length) {
        startQuiz(quiz.level, quiz.mode, quiz.category, wrongPool);
      }
      break;
    }
    case "back-home":
      quiz = null;
      clearPersistedQuiz();
      setView("home");
      break;
    case "open-shortcuts":
      openShortcutsDialog();
      break;
    case "close-shortcuts":
      closeShortcutsDialog();
      break;
    case "prompt-install":
      promptInstallApp();
      break;
    case "open-install-guide":
      openInstallGuide();
      break;
    case "close-install-guide":
      closeInstallGuide();
      break;
    case "reset-data": {
      const dialog = document.getElementById("confirm-dialog");
      if (dialog) dialog.showModal();
      break;
    }
    case "export-progress": {
      exportProgressJson();
      snackbar("✓ ব্যাকআপ JSON ফাইল ডাউনলোড সম্পন্ন", "check");
      break;
    }
    case "import-progress": {
      const fileInput = document.getElementById("import-progress-file");
      if (fileInput) fileInput.click();
      break;
    }
    case "cancel-progress-import": {
      pendingImportState = null;
      const dlg = document.getElementById("progress-import-dialog");
      if (dlg && dlg.open) dlg.close();
      break;
    }
    case "confirm-progress-import":
      confirmProgressImport();
      break;
    case "close-dialog": {
      const dialog = document.getElementById("confirm-dialog");
      if (dialog && dialog.open) dialog.close();
      break;
    }
    case "confirm-reset-all": {
      const resetDialog = document.getElementById('reset-confirm-dialog');
      if (resetDialog) {
        resetDialog.showModal();
      }
      break;
    }
    case "confirm-reset":
      resetProgress();
      document.getElementById('reset-confirm-dialog').close();
      break;
    case "show-about": {
      const aboutDialog = document.getElementById('about-dialog');
      if (aboutDialog) {
        aboutDialog.showModal();
      } else {
        snackbar("About dialog not found", "x");
      }
      break;
    }
    case "close-about-dialog": {
      const aboutDialog = document.getElementById('about-dialog');
      if (aboutDialog && aboutDialog.open) aboutDialog.close();
      break;
    }
    case "copy-about-link": {
      const text = 'https://rifuahmed90.github.io/jlptrifat/';
      navigator.clipboard.writeText(text).then(() => {
        snackbar("লিংক কপি হয়েছে", "check");
      }).catch(() => {
        snackbar("লিংক কপি করতে সমস্যা হয়েছে", "error");
      });
      break;
    }
    case "google-signin": {
      if (!window.firebaseSync) {
        snackbar("ক্লাউড সিঙ্ক লোড হচ্ছে, অনুগ্রহ করে আবার চেষ্টা করুন", "x");
        break;
      }
      snackbar("Google সাইন-ইন উইন্ডো খোলা হচ্ছে...", "cloud");
      window.firebaseSync.signInWithGoogle()
        .then((res) => {
          if (res && res.cancelled) {
            snackbar("সাইন-ইন উইন্ডো বন্ধ করা হয়েছে। পুনরায় চেষ্টা করতে লগইন বাটনে চাপুন।", "info");
            return;
          }
          snackbar("Google একাউন্ট দিয়ে সফলভাবে লগইন হয়েছে!", "check");
          updateTopAvatar();
          render(false);
        })
        .catch((err) => {
          const code = (err && err.code) || "";
          const msg = (err && err.message) || "";
          if (
            code === "auth/popup-closed-by-user" ||
            code === "auth/cancelled-popup-request" ||
            msg.includes("popup-closed-by-user") ||
            msg.includes("cancelled-popup-request")
          ) {
            snackbar("সাইন-ইন উইন্ডো বন্ধ করা হয়েছে। পুনরায় চেষ্টা করতে লগইন বাটনে চাপুন।", "info");
            return;
          }
          if (code === "auth/popup-blocked" || msg.includes("popup-blocked")) {
            snackbar("পপ-আপ ব্লক করা হয়েছে। ব্রাউজারে পপ-আপ (Popup) অনুমতি দিন।", "info");
            return;
          }
          if (code === "auth/network-request-failed" || msg.includes("network-request-failed")) {
            snackbar("ইন্টারনেট সংযোগ পাওয়া যায়নি। নেটওয়ার্ক চেক করে আবার চেষ্টা করুন।", "x");
            return;
          }
          snackbar("লগইন সম্পন্ন হয়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।", "x");
        });
      break;
    }
    case "signout": {
      if (window.firebaseSync) {
        window.firebaseSync.signOut().then(() => {
          snackbar("Google একাউন্ট থেকে সাইন আউট করা হয়েছে", "refresh");
          updateTopAvatar();
          render(false);
        });
      }
      break;
    }
    case "manual-sync": {
      if (window.firebaseSync && window.firebaseSync.currentUser) {
        window.firebaseSync.saveToCloud(state, true);
        snackbar("ক্লাউডের সাথে সকল ডাটা সিঙ্ক করা হচ্ছে...", "cloud");
      }
      break;
    }
    default:
      break;
  }
}

/* ---------- Input & misc events ---------- */

function filterRadicals() {
  const q = radicalQuery.trim().toLowerCase();
  const numeric = /^#?\d+$/.test(q);
  const number = numeric ? String(Number(q.replace("#", ""))) : "";
  let shown = 0;
  document.querySelectorAll("#radical-list .radical-card").forEach((card) => {
    const searchMatch = !q
      || (numeric ? card.dataset.number === number : (card.dataset.search || "").includes(q));
    const posMatch = radicalPositionFilter === "all" || card.dataset.position === radicalPositionFilter;
    let strokeMatch = true;
    if (radicalStrokeFilter !== "all") {
      const cardStrokes = Number(card.dataset.strokes || 0);
      if (radicalStrokeFilter === "9+") {
        strokeMatch = cardStrokes >= 9;
      } else {
        strokeMatch = cardStrokes === Number(radicalStrokeFilter);
      }
    }
    const match = searchMatch && posMatch && strokeMatch;
    card.classList.toggle("hidden", !match);
    if (match) shown += 1;
  });

  const count = document.getElementById("radical-count");
  if (count) count.textContent = `${shown} radical${shown === 1 ? "" : "s"}${q || radicalPositionFilter !== "all" || radicalStrokeFilter !== "all" ? " found" : ""}`;

  const empty = document.getElementById("radical-empty");
  if (empty) empty.classList.toggle("hidden", shown !== 0);

  const clear = viewEl.querySelector(".search-clear");
  if (clear) clear.classList.toggle("hidden", !radicalQuery);
}

function clearRadicalSearch() {
  radicalQuery = "";
  const input = document.getElementById("radical-search");
  if (input) {
    input.value = "";
    input.focus();
  }
  filterRadicals();
}

function analyzeReaderText() {
  if (typeof readerWordPopup !== "undefined") readerWordPopup = null;
  if (!readerInputText || !readerInputText.trim()) {
    readerAnalyzedTokens = null;
    return;
  }
  // রিডারের ফুরিগানা ও রূপান্তর বিশ্লেষণের জন্য VOCAB প্রস্তুত কিনা নিশ্চিত করি
  if (typeof VocabDataLoader !== "undefined" && !VocabDataLoader.isReady() && VocabDataLoader.getStatus() !== "error") {
    VocabDataLoader.ensure().then(() => {
      if (readerInputText && readerInputText.trim()) analyzeReaderText();
    });
    return;
  }
  const vocabByWord = getVocabReadingMap();
  const conjByWord = buildConjugatedReadingMap();
  const isKanjiChar = (ch) => ch && ch.charCodeAt(0) >= 0x4e00 && ch.charCodeAt(0) <= 0x9faf;
  const isHiraganaChar = (ch) => ch && ch.charCodeAt(0) >= 0x3040 && ch.charCodeAt(0) <= 0x309f;
  const isKatakanaChar = (ch) => ch && ch.charCodeAt(0) >= 0x30a0 && ch.charCodeAt(0) <= 0x30ff;

  let html = "";
  let i = 0;
  const text = readerInputText;
  // Held-back non-particle hiragana (max 2) that may prefix the next kanji
  // run as a vocab word (ご飯, お茶). Emitted plain if nothing consumes it.
  let pending = "";

  while (i < text.length) {
    const ch = text[i];
    if (!isKanjiChar(ch)) {
      if (isHiraganaChar(ch) && !/[はがをのでにへとやも]/.test(ch) && pending.length < 2) {
        pending += ch;
      } else {
        html += escapeHtml(pending);
        pending = "";
        if (ch === "\n") html += "<br/>";
        else html += escapeHtml(ch);
      }
      i++;
      continue;
    }

    // Find the contiguous word run starting at i (kanji + hiragana/katakana = okurigana)
    let runEnd = i;
    while (runEnd < text.length) {
      const c = text[runEnd];
      if (isKanjiChar(c) || isHiraganaChar(c) || isKatakanaChar(c)) {
        runEnd++;
      } else {
        break;
      }
    }

    // Greedy left-to-right scan over the run, prefixed by any pending
    // leading hiragana: at each offset take the longest vocab/conjugated
    // match, else emit one char (kanji get their per-kanji ruby).
    // 学校に行った -> 学校 + 行った; ご飯は食べた -> ご飯 + 食べた.
    const vocabMeaningMap = getVocabMeaningMap();
    const seg = pending + text.slice(i, runEnd);
    pending = "";
    let s = 0;
    while (s < seg.length) {
      let matchedWord = "";
      let matchedReading = "";
      let matchStart = s;
      // Lookback: up to 2 hiragana before the current kanji can prefix a
      // vocab word (ご飯, お茶) without swallowing sentence particles
      const lookback = isKanjiChar(seg[s]) ? Math.min(2, s) : 0;
      for (let back = lookback; back >= 0; back--) {
        const start = s - back;
        for (let len = Math.min(seg.length - start, 12); len >= 2; len--) {
          const candidate = seg.slice(start, start + len);
          if (vocabByWord.has(candidate) || conjByWord.has(candidate)) {
            matchedWord = candidate;
            matchedReading = vocabByWord.get(candidate) || conjByWord.get(candidate);
            matchStart = start;
            break;
          }
        }
        if (matchedWord) break;
      }
      if (matchedWord) {
        const wordMeaningBn = vocabMeaningMap.get(matchedWord);
        const meaning = wordMeaningBn
          ? escapeHtml(wordMeaningBn)
          : escapeHtml(primaryMeaning(byChar[matchedWord[0]]));
        const titleLabel = wordMeaningBn ? `${matchedWord}: ${wordMeaningBn}` : `${matchedWord}: ${primaryMeaning(byChar[matchedWord[0]])} (1st-kanji)`;
        html += `<ruby class="reader-ruby" data-action="reader-word-popup" data-word="${escapeHtml(matchedWord)}" data-reading="${escapeHtml(matchedReading)}" data-meaning="${escapeHtml(wordMeaningBn || primaryMeaning(byChar[matchedWord[0]]) || "")}" title="${escapeHtml(titleLabel)}" style="cursor:pointer;padding:0 var(--space-1)">${matchedWord}<rt style="font-size: var(--font-label);color:var(--primary);font-weight: var(--fw-bold)">${matchedReading}</rt></ruby>`;
        s = matchStart + matchedWord.length;
      } else {
        const singleCh = seg[s];
        if (isKanjiChar(singleCh)) {
          const k = byChar[singleCh];
          if (k) {
            const reading = kataToHira(cleanReading((k.kun && k.kun[0]) || (k.on && k.on[0]) || ""));
            const meaning = escapeHtml(primaryMeaning(k));
            html += `<ruby class="reader-ruby" data-action="open-kanji" data-char="${singleCh}" title="${singleCh}: কাঞ্জি অর্থ: ${meaning}" style="cursor:pointer;padding:0 var(--space-1)">${singleCh}<rt style="font-size: var(--font-label);color:var(--primary);font-weight: var(--fw-bold)">${reading}</rt></ruby>`;
          } else {
            html += singleCh;
          }
        } else {
          html += escapeHtml(singleCh);
        }
        s++;
      }
    }
    i = runEnd;
    continue;
  }
  html += escapeHtml(pending);
  readerAnalyzedTokens = html;
}

function handleInput(event) {
  if (event.target.id === "confusable-search") {
    const pos = event.target.selectionStart || event.target.value.length;
    confusableQuery = event.target.value;
    render(false);
    const cInput = document.getElementById("confusable-search");
    if (cInput) {
      cInput.focus();
      try { cInput.setSelectionRange(pos, pos); } catch (_) {}
    }
    return;
  }
  if (event.target.id === "grammar-search") {
    const pos = event.target.selectionStart || event.target.value.length;
    grammarQuery = event.target.value;
    render(false);
    const gInput = document.getElementById("grammar-search");
    if (gInput) {
      gInput.focus();
      try { gInput.setSelectionRange(pos, pos); } catch (_) {}
    }
    return;
  }
  if (event.target.id === "reader-textarea") {
    readerInputText = event.target.value;
    return;
  }
  if (event.target.id === "radical-search") {
    radicalQuery = event.target.value;
    filterRadicals();
    return;
  }
  if (event.target.id === "word-search") {
    wordsQuery = event.target.value;
    wordsLimit = 60;
    const clear = viewEl.querySelector(".search-clear");
    if (clear) clear.classList.toggle("hidden", !wordsQuery);
    // Words search-এর আগে VOCAB প্রস্তুত কিনা নিশ্চিত করি; না হলে লোড হয়ে এলে আবার ফিল্টার
    if (typeof VocabDataLoader !== "undefined" && !VocabDataLoader.isReady() && VocabDataLoader.getStatus() !== "error") {
      const list = viewEl.querySelector("#word-list");
      if (list) list.innerHTML = `<div class="empty-state"><strong>লোড হচ্ছে…</strong><p>শব্দের তথ্য আসছে</p></div>`;
      const q = wordsQuery;
      VocabDataLoader.ensure().then(() => {
        if (wordsQuery === q) filterWords();
      });
      return;
    }
    filterWords();
    return;
  }
  if (event.target.id !== "kanji-search") return;
  const q = event.target.value;
  searchQuery = q;
  kanjiLimit = 72;
  const clear = viewEl.querySelector(".search-clear");
  if (clear) clear.classList.toggle("hidden", !searchQuery);
  syncBrowseSearchCollapse();
  // ধাপ-৭-এর Kanji search-এ vocab মিলের জন্য VOCAB + ডিটেইল chunk প্রস্তুত কিনা নিশ্চিত করি
  const needsKanji = typeof KanjiDataLoader !== "undefined" && !KanjiDataLoader.isReady() && KanjiDataLoader.getStatus() !== "error";
  const needsVocab = typeof VocabDataLoader !== "undefined" && !VocabDataLoader.isReady() && VocabDataLoader.getStatus() !== "error";
  if (needsKanji || needsVocab) {
    const grid = viewEl.querySelector("#kanji-grid");
    if (grid) grid.innerHTML = `<div class="empty-state"><strong>লোড হচ্ছে…</strong><p>অর্থ ও উদাহরণের তথ্য আসছে</p></div>`;
    ensureDataChunks("kanji", "vocab").then(() => {
      if (searchQuery === q) renderKanjiGrid({ showSkeleton: false });
    });
    return;
  }
  renderKanjiGrid({ showSkeleton: false });
}

const RIPPLE_SELECTOR = ".btn, .icon-btn, .nav-item, .chip, .kanji-card, .mini-card, .level-row, .quiz-level, .option, .hero-tap, .setting-row, .radical-entry, .ref-entry, .radical-card, .radical-kanji";

function handleRipple(event) {
  const host = event.target.closest(RIPPLE_SELECTOR);
  if (!host || host.disabled) return;
  const rect = host.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.8;
  const ink = document.createElement("span");
  ink.className = "ripple-ink";
  ink.style.width = `${size}px`;
  ink.style.height = `${size}px`;
  ink.style.left = `${event.clientX - rect.left - size / 2}px`;
  ink.style.top = `${event.clientY - rect.top - size / 2}px`;
  host.appendChild(ink);
  setTimeout(() => ink.remove(), 650);
}

function handleKeydown(event) {
  // Allow native browser shortcuts like Ctrl+R, Ctrl+C, Ctrl+Shift+I
  // Special exception: Ctrl+P / Cmd+P on printable view triggers sheet print
  if (event.ctrlKey || event.metaKey || event.altKey) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p" && currentView === "printable") {
      event.preventDefault();
      triggerPrintablePrint();
    }
    return;
  }

  const inInput = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) || !!document.activeElement?.isContentEditable;
  const shortcutsDialog = document.getElementById("shortcuts-dialog");
  const installDialog = document.getElementById("install-dialog");
  const confirmDialog = document.getElementById("confirm-dialog");

  if (inInput && event.key === "Enter" && document.activeElement?.type === "search") {
    event.preventDefault();
    exitSearchFocusMode();
    return;
  }

  // 1. ESCAPE: blurs input, closes modals / sheets, or navigates back
  if (event.key === "Escape") {
    if (inInput) {
      exitSearchFocusMode();
      return;
    }
    if (installDialog && installDialog.open) {
      closeInstallGuide();
      return;
    }
    if (shortcutsDialog && shortcutsDialog.open) {
      closeShortcutsDialog();
      return;
    }
    if (confirmDialog && confirmDialog.open) {
      confirmDialog.close();
      return;
    }
    if (sheetChar) {
      if (sheetHistory && sheetHistory.length > 0) {
        sheetBack();
      } else {
        closeSheet();
      }
      return;
    }
    if (quiz && quiz.active) {
      quitQuiz();
      return;
    }
    if (quiz && quiz.done) {
      quiz = null;
      render(true);
      return;
    }
    if (["radicals", "words", "grammar", "reader", "printable", "confusable", "kana"].includes(currentView)) {
      setView("browse");
      return;
    }
    if (currentView === "settings") {
      setView("profile");
      return;
    }
    return;
  }

  // Prevent single-key hotkeys when typing in search or text boxes
  if (inInput) {
    return;
  }

  // 2. SHORTCUTS HELP MODAL: ? or Shift+/
  if (event.key === "?" || (event.shiftKey && event.key === "/")) {
    event.preventDefault();
    if (shortcutsDialog && shortcutsDialog.open) {
      closeShortcutsDialog();
    } else {
      openShortcutsDialog();
    }
    return;
  }

  // 3. SEARCH FOCUS: /
  if (event.key === "/") {
    event.preventDefault();
    if (currentView === "words") {
      const inp = document.getElementById("word-search");
      if (inp) { inp.focus(); return; }
    } else if (currentView === "radicals") {
      const inp = document.getElementById("radical-search");
      if (inp) { inp.focus(); return; }
    } else if (currentView === "printable") {
      const inp = document.getElementById("printable-custom-input");
      if (inp) { inp.focus(); return; }
    }
    if (currentView !== "browse") {
      setView("browse");
    }
    focusSearch();
    return;
  }

  // 4. KANJI DETAIL SHEET NAVIGATION & ACTIONS
  if (sheetChar) {
    const k = byChar[sheetChar];
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "j") {
      event.preventDefault();
      navigateSheetKanji(-1);
      return;
    }
    if (event.key === "ArrowRight" || event.key.toLowerCase() === "k") {
      event.preventDefault();
      navigateSheetKanji(1);
      return;
    }
    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFavorite(sheetChar);
      return;
    }
    if (event.key.toLowerCase() === "m" || event.key.toLowerCase() === "l") {
      event.preventDefault();
      toggleLearned(sheetChar);
      return;
    }
    if (event.key.toLowerCase() === "s" || event.key.toLowerCase() === "v") {
      event.preventDefault();
      if (k) {
        const toSpeak = (k.onTts && k.onTts[0]) || (k.kun && k.kun[0]) || k.char;
        speakJapanese(toSpeak);
      }
      return;
    }
    if (event.key === " " || event.key.toLowerCase() === "p") {
      event.preventDefault();
      strokePlay();
      return;
    }
    if (event.key === "[") {
      event.preventDefault();
      strokeStep(-1);
      return;
    }
    if (event.key === "]") {
      event.preventDefault();
      strokeStep(1);
      return;
    }
    if (event.key.toLowerCase() === "c") {
      event.preventDefault();
      clearPracticeCanvas();
      return;
    }
    if (event.key.toLowerCase() === "w") {
      event.preventDefault();
      const nextMode = (typeof stageMode !== "undefined" && stageMode === "watch") ? "draw" : "watch";
      setStageMode(nextMode);
      return;
    }
    return;
  }

  // 5. ACTIVE QUIZ SHORTCUTS
  if (quiz && quiz.active) {
    if (quiz.mode === "flashcard") {
      if (!quiz.revealed) {
        if (event.key === " " || event.key === "Enter" || event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          quiz.revealed = true;
          render(false);
          return;
        }
      } else {
        if (event.key === "1" || event.key.toLowerCase() === "a" || event.key === "ArrowLeft") {
          event.preventDefault();
          submitFlashcardRating("again");
          return;
        }
        if (event.key === "2" || event.key.toLowerCase() === "h") {
          event.preventDefault();
          submitFlashcardRating("hard");
          return;
        }
        if (event.key === "3" || event.key.toLowerCase() === "g" || event.key === "ArrowDown" || event.key === " ") {
          event.preventDefault();
          submitFlashcardRating("good");
          return;
        }
        if (event.key === "4" || event.key.toLowerCase() === "e" || event.key === "ArrowRight") {
          event.preventDefault();
          submitFlashcardRating("easy");
          return;
        }
      }
      if (event.key.toLowerCase() === "s" || event.key.toLowerCase() === "v") {
        event.preventDefault();
        const q = quiz.questions[quiz.index];
        if (q) speakJapanese(q.tts || q.char);
        return;
      }
      return;
    }

    // Multiple-choice / listening / sentence quiz questions
    if (quiz.selected === null) {
      const q = quiz.questions && quiz.questions[quiz.index];
      if (q && q.options) {
        let optIdx = -1;
        if (event.key >= "1" && event.key <= "4") {
          optIdx = parseInt(event.key, 10) - 1;
        } else {
          const lk = event.key.toLowerCase();
          if (lk === "a") optIdx = 0;
          else if (lk === "b") optIdx = 1;
          else if (lk === "c") optIdx = 2;
          else if (lk === "d") optIdx = 3;
        }
        if (optIdx >= 0 && optIdx < q.options.length) {
          event.preventDefault();
          answerQuestion(q.options[optIdx]);
          return;
        }
      }
    }
    if (event.key.toLowerCase() === "s" || event.key.toLowerCase() === "v") {
      event.preventDefault();
      const q = quiz.questions[quiz.index];
      if (q && q.tts) speakJapanese(q.tts);
      return;
    }
    return;
  }

  // 6. QUIZ RESULTS SCREEN
  if (quiz && quiz.done) {
    if (event.key.toLowerCase() === "r" || event.key === "Enter") {
      event.preventDefault();
      startQuiz(
        quiz.level,
        quiz.mode,
        quiz.category,
        Array.isArray(quiz.poolChars) ? quiz.poolChars.map((c) => byChar[c]).filter(Boolean) : null
      );
      return;
    }
    if (event.key.toLowerCase() === "h") {
      event.preventDefault();
      quiz = null;
      clearPersistedQuiz();
      setView("home");
      return;
    }
  }

  // 7. PRINTABLE WORKSHEET VIEW
  if (currentView === "printable") {
    if (event.key === "ArrowLeft" || event.key === "[") {
      event.preventDefault();
      if (printablePage > 0) {
        printablePage--;
        render(false);
      }
      return;
    }
    if (event.key === "ArrowRight" || event.key === "]") {
      event.preventDefault();
      printablePage++;
      render(false);
      return;
    }
    if (event.key.toLowerCase() === "d") {
      event.preventDefault();
      downloadSchoolWorksheetCanvas();
      return;
    }
    if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      triggerPrintablePrint();
      return;
    }
    if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      printableShowMeaning = !printableShowMeaning;
      render(false);
      return;
    }
  }

  // 8. GLOBAL NAVIGATION (1-4 or H, K, Q, U)
  if (event.key === "1" || event.key.toLowerCase() === "h") {
    event.preventDefault();
    setView("home");
    return;
  }
  if (event.key === "2" || event.key.toLowerCase() === "k") {
    event.preventDefault();
    setView("browse");
    return;
  }
  if (event.key === "3" || event.key.toLowerCase() === "q") {
    event.preventDefault();
    setView("quiz");
    return;
  }
  if (event.key === "4" || event.key.toLowerCase() === "u") {
    event.preventDefault();
    setView("profile");
    return;
  }

  // 9. SUBVIEW SHORTCUTS FROM LIBRARY
  if (currentView === "browse") {
    const lk = event.key.toLowerCase();
    if (lk === "w") {
      event.preventDefault();
      setView("words");
      return;
    }
    if (lk === "r") {
      event.preventDefault();
      setView("radicals");
      return;
    }
    if (lk === "g") {
      event.preventDefault();
      setView("grammar");
      return;
    }
    if (lk === "t") {
      event.preventDefault();
      setView("reader");
      return;
    }
    if (lk === "p") {
      event.preventDefault();
      setView("printable");
      return;
    }
  }

  // 10. HOME VIEW QUICK SHORTCUTS
  if (currentView === "home") {
    if (event.key.toLowerCase() === "n") {
      event.preventDefault();
      heroOffset += 1;
      refreshHeroCardInPlace();
      setupHeroAutoRotate();
      const nextK = todayKanji();
      snackbar(`নতুন কাঞ্জি: 「${nextK.char}」— ${primaryMeaning(nextK)}`, "refresh");
      return;
    }
    if (event.key.toLowerCase() === "r" && srsDueKanji().length > 0) {
      event.preventDefault();
      startSrsReview();
      return;
    }
  }

  // 11. PROFILE VIEW QUICK SHORTCUT
  if (currentView === "profile") {
    if (event.key.toLowerCase() === "s") {
      event.preventDefault();
      setView("settings");
      return;
    }
  }
}

/* ---------- Japanese School Worksheet A4 Download & Print ---------- */

const showSnackbar = (text, iconName = "info") => snackbar(text, iconName);

function triggerPrintablePrint() {
  try {
    window.focus();
    window.print();
  } catch (_) {
    snackbar("প্রিন্ট ডায়ালগ খোলা যায়নি — 'A4 শিট ডাউনলোড (PNG)' বাটন ব্যবহার করুন।", "info");
  }
}

function downloadSchoolWorksheetCanvas() {
  if (typeof getCurrentPrintableSlice !== "function") return;
  const { items, baseNum } = getCurrentPrintableSlice();
  if (!items || items.length === 0) {
    snackbar("ডাউনলোড করার জন্য কোনো কাঞ্জি নেই।", "info");
    return;
  }

  const pageW = 1654; // A4 width at 150 DPI
  const pageH = 2339; // Standard A4 portrait height at 150 DPI
  const padX = 64;
  const padTop = 50;
  const padBottom = 50;
  const headerH = 92;

  // For 5 kanji blocks on A4 (pageH = 2339):
  // Available height = 2339 - 100 (pads) - 92 (header) = 2147px
  // 5 blocks * ~390px + 4 gaps * ~40px = 1950 + 160 = 2110px (fits standard A4 with zero overflow)
  const isFiveOrMore = items.length >= 5;
  const numBarH = isFiveOrMore ? 38 : 44;
  const mainRowH = isFiveOrMore ? 124 : 136;
  const furiH = isFiveOrMore ? 30 : 34;
  const wboxH = isFiveOrMore ? 92 : 102;
  const yomiRowH = furiH + wboxH;
  const blockH = numBarH + mainRowH + yomiRowH * 2;
  const blockW = pageW - padX * 2;
  const sidebarW = 244;
  const vLabelW = 48;

  const totalBlockH = items.length * blockH;
  const availableForGaps = Math.max(0, (pageH - padTop - padBottom - headerH) - totalBlockH);
  const blockGap = items.length > 1 ? Math.min(36, Math.floor(availableForGaps / (items.length - 1))) : 24;

  const canvas = document.createElement("canvas");
  canvas.width = pageW;
  canvas.height = pageH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontJP = "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', sans-serif";
  const fontUI = "'Noto Sans Bengali', 'Inter', sans-serif";

  // 1. White paper background
  ctx.fillStyle = UI_PALETTE.white;
  ctx.fillRect(0, 0, pageW, pageH);

  // 2. Worksheet Header
  ctx.fillStyle = UI_PALETTE.paperSub;
  ctx.font = `700 17px ${fontJP}`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillText("漢字練習帳 · JAPANESE SCHOOL KANJI WORKSHEET", padX, padTop);

  const targetLvls = typeof activeStudyLevels === "function" ? activeStudyLevels().join("·") : "N5·N4";
  const titleLabel = printableLevel === "school_demo"
    ? "School Worksheet (別・引)"
    : printableLevel === "target"
    ? targetLvls
    : printableLevel === "fav"
    ? "Favorites"
    : printableLevel === "custom"
    ? "Custom Set"
    : printableLevel;

  ctx.fillStyle = UI_PALETTE.paperInk;
  ctx.font = `700 30px ${fontUI}`;
  ctx.fillText(`JLPT ${titleLabel} — কাঞ্জি ও 読み方 অনুশীলন শিট`, padX, padTop + 24);

  ctx.fillStyle = UI_PALETTE.paperMid;
  ctx.font = `500 19px ${fontJP}`;
  ctx.textAlign = "right";
  ctx.fillText("名前 (Name): ______________________   日付 (Date): ____/____/____", pageW - padX, padTop + 32);

  // Header bottom divider
  ctx.strokeStyle = UI_PALETTE.paperInk;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padX, padTop + headerH - 18);
  ctx.lineTo(pageW - padX, padTop + headerH - 18);
  ctx.stroke();

  // 3. Draw each Kanji School Block
  let curY = padTop + headerH;

  items.forEach((k, idx) => {
    const itemNum = baseNum + idx;
    const [row1, row2] = getSchoolWorksheetRows(k);
    const cells1 = buildTwelveSchoolCells(row1.unit);
    const cells2 = buildTwelveSchoolCells(row2.unit);

    const bx = padX;
    const by = curY;

    // Top Number Bar fill
    ctx.fillStyle = UI_PALETTE.white;
    ctx.fillRect(bx, by, blockW, numBarH);

    // Number badge cell (aligned with sidebarW)
    ctx.strokeStyle = UI_PALETTE.paperMid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + sidebarW, by);
    ctx.lineTo(bx + sidebarW, by + numBarH);
    ctx.moveTo(bx, by + numBarH);
    ctx.lineTo(bx + blockW, by + numBarH);
    ctx.stroke();

    ctx.fillStyle = UI_PALETTE.paperInk;
    ctx.font = `700 24px ${fontUI}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(String(itemNum), bx + 18, by + numBarH / 2);

    // Meaning, On/Kun readings & stroke count in top bar
    const onStr = (k.on && k.on.length) ? k.on.join(", ") : "—";
    const kunArr = typeof getEffectiveKunList === "function" ? getEffectiveKunList(k) : (k.kun || []);
    const kunStr = kunArr.length ? kunArr.join(", ") : "—";
    const readingSummary = `音: ${onStr} · 訓: ${kunStr}`;
    let metaText = `${readingSummary}   (${k.level} · ${k.strokes} strokes)`;
    if (printableShowMeaning) {
      const mBn = primaryMeaning(k);
      const mEn = secondaryMeaning(k);
      metaText = `${mBn}${mEn ? " · " + mEn : ""}  |  ${readingSummary}  (${k.level} · ${k.strokes} strokes)`;
    }
    ctx.fillStyle = UI_PALETTE.paperLine;
    ctx.font = `600 18.5px ${fontUI}`;
    ctx.fillText(metaText, bx + sidebarW + 18, by + numBarH / 2);

    // Row 1: Master Kanji + 10 Practice Boxes
    const mainY = by + numBarH;
    // Master cell right border & row bottom border
    ctx.strokeStyle = UI_PALETTE.paperInk;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bx + sidebarW, mainY);
    ctx.lineTo(bx + sidebarW, mainY + mainRowH);
    ctx.moveTo(bx, mainY + mainRowH);
    ctx.lineTo(bx + blockW, mainY + mainRowH);
    ctx.stroke();

    // Master Kanji character
    ctx.fillStyle = UI_PALETTE.black;
    ctx.font = `700 92px ${fontJP}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(k.char, bx + sidebarW / 2, mainY + mainRowH / 2 + 3);

    // 10 Kanji Practice Boxes
    const gridW = blockW - sidebarW;
    const kboxW = gridW / 10;
    for (let c = 0; c < 10; c++) {
      const cellX = bx + sidebarW + c * kboxW;
      // Dashed crosshairs
      ctx.save();
      ctx.strokeStyle = UI_PALETTE.paperBorder;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cellX + kboxW / 2, mainY + 6);
      ctx.lineTo(cellX + kboxW / 2, mainY + mainRowH - 6);
      ctx.moveTo(cellX + 6, mainY + mainRowH / 2);
      ctx.lineTo(cellX + kboxW - 6, mainY + mainRowH / 2);
      ctx.stroke();
      ctx.restore();

      // Trace character in first 3 boxes
      if (c < 3) {
        ctx.fillStyle = UI_PALETTE.paperGray;
        ctx.font = `500 80px ${fontJP}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(k.char, cellX + kboxW / 2, mainY + mainRowH / 2 + 3);
      }

      // Cell right border
      if (c < 9) {
        ctx.strokeStyle = UI_PALETTE.paperLine;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cellX + kboxW, mainY);
        ctx.lineTo(cellX + kboxW, mainY + mainRowH);
        ctx.stroke();
      }
    }

    // Rows 2 & 3: 読み方 Section
    const yomiY = mainY + mainRowH;
    const yomiTotalH = yomiRowH * 2;

    // Sidebar vertical dividers
    ctx.strokeStyle = UI_PALETTE.paperInk;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bx + sidebarW, yomiY);
    ctx.lineTo(bx + sidebarW, yomiY + yomiTotalH);
    ctx.stroke();

    ctx.strokeStyle = UI_PALETTE.paperLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx + vLabelW, yomiY);
    ctx.lineTo(bx + vLabelW, yomiY + yomiTotalH);
    // Horizontal divider between reading label 1 and reading label 2
    ctx.moveTo(bx + vLabelW, yomiY + yomiRowH);
    ctx.lineTo(bx + sidebarW, yomiY + yomiRowH);
    ctx.stroke();

    // Vertical "読み方" text
    ctx.fillStyle = UI_PALETTE.paperInk;
    ctx.font = `700 24px ${fontJP}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const vChars = ["読", "み", "方"];
    vChars.forEach((vc, vi) => {
      const vy = yomiY + (yomiTotalH / 4) * (vi + 1);
      ctx.fillText(vc, bx + vLabelW / 2, vy);
    });

    // Reading labels (Row 1 & Row 2)
    const labelAreaW = sidebarW - vLabelW;
    [row1, row2].forEach((rObj, rIdx) => {
      const ry = yomiY + rIdx * yomiRowH;
      const lbl = rObj.label || "";
      const fontSize = lbl.length >= 5 ? 24 : lbl.length === 4 ? 27 : 31;
      ctx.fillStyle = UI_PALETTE.paperInk;
      ctx.font = `700 ${fontSize}px ${fontJP}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, bx + vLabelW + labelAreaW / 2, ry + yomiRowH / 2);
    });

    // 12 Columns for Row 1 and Row 2
    const wColW = gridW / 12;
    [cells1, cells2].forEach((cellArr, rIdx) => {
      const ry = yomiY + rIdx * yomiRowH;

      // Furigana bottom line
      ctx.strokeStyle = UI_PALETTE.paperLight;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx + sidebarW, ry + furiH);
      ctx.lineTo(bx + blockW, ry + furiH);
      ctx.stroke();

      // Row divider between Row 1 and Row 2
      if (rIdx === 0) {
        ctx.strokeStyle = UI_PALETTE.paperMid;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx + sidebarW, ry + yomiRowH);
        ctx.lineTo(bx + blockW, ry + yomiRowH);
        ctx.stroke();
      }

      cellArr.forEach((cell, cIdx) => {
        const cx = bx + sidebarW + cIdx * wColW;

        // Furigana text
        if (cell.furi) {
          const fSize = cell.furi.length >= 3 ? 16 : 19;
          ctx.fillStyle = UI_PALETTE.paperInk;
          ctx.font = `600 ${fSize}px ${fontJP}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(cell.furi, cx + wColW / 2, ry + furiH / 2 + 1);
        }

        // Word trace character
        if (cell.traceChar) {
          ctx.fillStyle = UI_PALETTE.paperGray;
          ctx.font = `500 62px ${fontJP}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(cell.traceChar, cx + wColW / 2, ry + furiH + wboxH / 2 + 2);
        }

        // Column right border
        if (cIdx < 11) {
          ctx.strokeStyle = cell.groupEnd ? UI_PALETTE.paperMid : UI_PALETTE.paperFaint;
          ctx.lineWidth = cell.groupEnd ? 2 : 1.2;
          ctx.beginPath();
          ctx.moveTo(cx + wColW, ry);
          ctx.lineTo(cx + wColW, ry + yomiRowH);
          ctx.stroke();
        }
      });
    });

    // Outer heavy black border around the entire Kanji block
    ctx.strokeStyle = UI_PALETTE.paperInk;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(bx, by, blockW, blockH);

    curY += blockH + blockGap;
  });

  // Trigger PNG download
  try {
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    const fileTag = printableLevel === "school_demo" ? "School-14-15" : `${printableLevel}-P${printablePage + 1}`;
    link.download = `Kanji-Worksheet-${fileTag}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    snackbar("✓ জাপানি স্কুল প্র্যাকটিস শিট (PNG) ডাউনলোড সম্পন্ন!", "check");
  } catch (_) {
    snackbar("ডাউনলোড করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।", "alert");
  }
}

/* ---------- Boot ---------- */

function init() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.nav));
  });
  const importInput = document.getElementById("import-progress-file");
  if (importInput) {
    importInput.addEventListener("change", async () => {
      const file = importInput.files && importInput.files[0];
      importInput.value = "";
      if (!file) return;
      try {
        const text = typeof file.text === "function" ? await file.text() : await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("ফাইল পড়া যায়নি"));
          reader.readAsText(file);
        });
        pendingImportState = parseProgressBackup(text);
        const summary = document.getElementById("progress-import-summary");
        if (summary) {
          summary.textContent = `ফাইলে ${(pendingImportState.learned || []).length}টি শেখা কাঞ্জি, ${Object.keys(pendingImportState.srs || {}).length}টি SRS রেকর্ড, ${(pendingImportState.reviewLog || []).length}টি রিভিউ ও ${Object.keys(pendingImportState.notes || {}).length}টি নোট আছে।`;
        }
        const dlg = document.getElementById("progress-import-dialog");
        if (dlg) dlg.showModal();
      } catch (err) {
        pendingImportState = null;
        snackbar(err && err.message ? err.message : "ব্যাকআপ ইমপোর্ট করা যায়নি", "alert");
      }
    });
  }

  document.addEventListener("click", handleAction);
  document.addEventListener("click", handleAction);
  document.addEventListener("input", handleInput);
  document.addEventListener("pointerdown", handleRipple);
  document.addEventListener("keydown", handleKeydown);

  document.addEventListener("focusin", (event) => {
    const t = event.target;
    if (t && t.tagName === "INPUT" && (t.type === "search" || ["kanji-search", "word-search", "radical-search", "grammar-search"].includes(t.id))) {
      enterSearchFocusMode(t);
    }
  });

  document.addEventListener("focusout", (event) => {
    const t = event.target;
    if (t && t.tagName === "INPUT" && (t.type === "search" || ["kanji-search", "word-search", "radical-search", "grammar-search"].includes(t.id))) {
      clearTimeout(searchBlurTimer);
      searchBlurTimer = setTimeout(() => {
        const activeEl = document.activeElement;
        const stillInSearch = activeEl && activeEl.tagName === "INPUT" && (activeEl.type === "search" || ["kanji-search", "word-search", "radical-search", "grammar-search"].includes(activeEl.id));
        if (!stillInSearch) {
          if (document.body && document.body.classList) {
            document.body.classList.remove("search-focus-active");
          }
          syncBrowseSearchCollapse();
        }
      }, 180);
    }
  });

  const dialog = document.getElementById("confirm-dialog");
  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right
        || event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) dialog.close();
    });
  }

  const shortcutsDialog = document.getElementById("shortcuts-dialog");
  if (shortcutsDialog) {
    shortcutsDialog.addEventListener("click", (event) => {
      if (event.target !== shortcutsDialog) return;
      const rect = shortcutsDialog.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right
        || event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) shortcutsDialog.close();
    });
  }

  const installDialog = document.getElementById("install-dialog");
  if (installDialog) {
    installDialog.addEventListener("click", (event) => {
      if (event.target !== installDialog) return;
      const rect = installDialog.getBoundingClientRect();
      const outside = event.clientX < rect.left || event.clientX > rect.right
        || event.clientY < rect.top || event.clientY > rect.bottom;
      if (outside) installDialog.close();
    });
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      pwaInstalledSession = false;
      syncInstallButtonVisibility();
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      pwaInstalledSession = true;
      syncInstallButtonVisibility();
      if (currentView === "profile" || currentView === "settings") render(false);
      snackbar("✓ KanjiTomo অ্যাপ আপনার ডিভাইসে ইনস্টল সম্পন্ন হয়েছে!", "check");
    });

    if (typeof window.matchMedia === "function") {
      try {
        const mq = window.matchMedia("(display-mode: standalone)");
        if (typeof mq.addEventListener === "function") {
          mq.addEventListener("change", () => {
            syncInstallButtonVisibility();
            if (currentView === "profile" || currentView === "settings") render(false);
          });
        }
      } catch (_) {}
    }

    window.addEventListener("popstate", (e) => {
      const stateObj = e && e.state;
      if (sheetChar) {
        if (sheetHistory && sheetHistory.length > 0) {
          sheetBack();
        } else {
          closeSheet(true);
          if (sheetOriginView && currentView !== sheetOriginView) {
            setView(sheetOriginView, true);
          }
        }
        return;
      }
      let targetView = null;
      if (stateObj && stateObj.type === "app-view" && stateObj.view) {
        targetView = stateObj.view;
      } else if (viewHistory && viewHistory.length > 0) {
        targetView = viewHistory.pop();
        globalThis.viewHistory = viewHistory;
      }
      if (targetView === "quiz" && quizSnapshot) {
        restoreQuizSnapshot();
      }
      if (targetView) {
        setView(targetView, true);
      }
    });
  }

  syncInstallButtonVisibility();
  updateTopAvatar();
  applyDisplayPrefs();
  if (restorePersistedQuiz()) {
    currentView = "quiz";
  }
  render(true);

  // প্রথম পেইন্ট শেষে শুধু কাঞ্জি-ডিটেইল chunk পেছনে লোড করি; VOCAB/GRAMMAR আসে প্রথম ব্যবহারে
  const refreshAfterChunkLoad = () => {
    if (sheetChar) refreshSheet();
    if (["words", "grammar", "browse", "printable", "reader"].includes(currentView)) render(false);
  };
  for (const loader of [KanjiDataLoader, VocabDataLoader, GrammarDataLoader]) {
    if (loader && typeof loader.onReady === "function") loader.onReady(refreshAfterChunkLoad);
  }
  if (typeof KanjiDataLoader !== "undefined") {
    KanjiDataLoader.startBackgroundLoad();
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("resize", syncSegmentedThumbs);
  }

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

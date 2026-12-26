/* ধাপ-৩২: Progress Export/Import — এক কমান্ডে apply */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

function patch(file, pairs) {
  const p = path.join(ROOT, file);
  const raw = fs.readFileSync(p, "utf8");
  const crlf = raw.includes("\r\n");
  let s = crlf ? raw.replace(/\r\n/g, "\n") : raw;
  for (const [oldStr0, newStr0] of pairs) {
    const oldStr = oldStr0.replace(/\r\n/g, "\n"), newStr = newStr0.replace(/\r\n/g, "\n");
    if (!s.includes(oldStr) && s.includes(newStr)) { console.log("  skip (already applied):", file, oldStr.slice(0, 50).replace(/\n/g, " ")); continue; }
    if (!s.includes(oldStr)) throw new Error(`পাওয়া যায়নি (${file}): ${oldStr.slice(0, 100)}`);
    if (s.split(oldStr).length !== 2) throw new Error(`একাধিক ম্যাচ (${file}): ${oldStr.slice(0, 100)}`);
    s = s.replace(oldStr, newStr);
  }
  fs.writeFileSync(p, crlf ? s.replace(/\n/g, "\r\n") : s, "utf8");
  console.log("patched:", file, pairs.length, "block(s)");
}

/* ---------- ১) index.html: import confirmation dialog ---------- */
patch("index.html", [
  [
`  <dialog class="confirm" id="confirm-dialog">
    <h3>Reset all progress?</h3>`,
`  <dialog class="confirm" id="progress-import-dialog" aria-label="অগ্রগতি ইমপোর্ট নিশ্চিতকরণ">
    <h3>অগ্রগতি ইমপোর্ট করবেন?</h3>
    <p id="progress-import-summary"></p>
    <p class="import-merge-rule"><strong>মার্জ নিয়ম:</strong> বেশি অগ্রগতি জিতবে — প্রতিটি কাঞ্জির SRS-এ বেশি stability (সমান হলে সাম্প্রতিক রিভিউ) জেতে; শেখা কাঞ্জি, প্রিয় কাঞ্জি ও রিভিউ লগ যুক্ত হয়; আপনার বিদ্যমান নোট থাকবে (খালি থাকলে ফাইলের নোট বসবে); ফাইলের সেটিংস প্রয়োগ হবে। বর্তমান অগ্রগতি মুছে যাবে না।</p>
    <div class="dialog-actions">
      <button class="btn ghost" data-action="cancel-progress-import">বাতিল</button>
      <button class="btn primary" data-action="confirm-progress-import">ইমপোর্ট করুন</button>
    </div>
  </dialog>

  <dialog class="confirm" id="confirm-dialog">
    <h3>Reset all progress?</h3>`
  ],
]);

/* ---------- ২) views.js: Profile-এ Export/Import বোতাম + hidden file input ---------- */
patch("js/views.js", [
  [
`      <div class="profile-actions-row">
        \${user ? \``,
`      <div class="profile-actions-row">
        <button class="btn tonal profile-action-btn" data-action="export-progress" title="সব অগ্রগতি JSON ফাইলে ডাউনলোড করুন">
          \${icon("download", 15)} ব্যাকআপ ডাউনলোড
        </button>
        <button class="btn tonal profile-action-btn" data-action="import-progress" title="JSON ব্যাকআপ ফাইল থেকে অগ্রগতি ফিরিয়ে আনুন">
          \${icon("upload", 15)} ব্যাকআপ ইমপোর্ট
        </button>
        <input type="file" id="import-progress-file" accept=".json,application/json" hidden />
        \${user ? \``
  ],
]);

/* ---------- ৩) app.js: upload icon, export/import logic, actions, file listener ---------- */
patch("js/app.js", [
  [
`  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',`,
`  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',`
  ],
  [
`function updateTopAvatar() {`,
`/* ---------- Progress JSON Backup (Export / Import) ---------- */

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
    link.download = \`kanjitomo-progress-\${date}.json\`;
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
  snackbar(\`✓ ইমপোর্ট সম্পন্ন: \${beforeLearned} → \${(state.learned || []).length}টি কাঞ্জি শেখা\`, "check");
}

function updateTopAvatar() {`
  ],
  [
`    case "close-dialog": {`,
`    case "export-progress": {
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
    case "close-dialog": {`
  ],
  [
`function init() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.nav));
  });`,
`function init() {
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
          summary.textContent = \`ফাইলে \${(pendingImportState.learned || []).length}টি শেখা কাঞ্জি, \${Object.keys(pendingImportState.srs || {}).length}টি SRS রেকর্ড, \${(pendingImportState.reviewLog || []).length}টি রিভিউ ও \${Object.keys(pendingImportState.notes || {}).length}টি নোট আছে।\`;
        }
        const dlg = document.getElementById("progress-import-dialog");
        if (dlg) dlg.showModal();
      } catch (err) {
        pendingImportState = null;
        snackbar(err && err.message ? err.message : "ব্যাকআপ ইমপোর্ট করা যায়নি", "alert");
      }
    });
  }

  document.addEventListener("click", handleAction);`
  ],
]);

/* ---------- ৪) CSS ---------- */
const cssPath = path.join(ROOT, "css/styles.css");
let css = fs.readFileSync(cssPath, "utf8");
if (!css.includes(".import-merge-rule")) {
  css += "\n.import-merge-rule { font-size: 12.5px; line-height: 1.6; color: var(--text-2); background: rgba(124, 92, 255, 0.08); border: 1px solid rgba(124, 92, 255, 0.22); border-radius: 12px; padding: 10px 12px; text-align: left; }\n";
  fs.writeFileSync(cssPath, css, "utf8");
  console.log("patched: css/styles.css");
}


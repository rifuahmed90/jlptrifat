/* Progressive kanji detail loader (step 9a).
   js/data-core.js loads synchronously so first paint is light; this file loads
   js/data-kanji-extra.js after first paint and merges the heavy per-kanji
   fields (examples, strokeOrder, storyBn, components, radicalInfo) into KANJI.
   If the chunk fails to load, the app keeps working with core data only. */
(function () {
  const src = (typeof document !== "undefined" && document.currentScript && document.currentScript.src) || "";
  const version = (src.match(/[?&]v=(\d+)/) || [])[1] || "";
  const EXTRA_URL = "./js/data-kanji-extra.js" + (version ? `?v=${version}` : "");

  let status = "idle"; // idle | loading | ready | error
  let pending = null;
  const listeners = new Set();

  function notify() {
    for (const fn of listeners) {
      try { fn(); } catch (_) {}
    }
  }

  function isReady() {
    return status === "ready";
  }

  function getStatus() {
    return status;
  }

  function mergeExtra(extra) {
    if (!extra || typeof extra !== "object" || isReady()) return false;
    if (typeof KANJI === "undefined" || !Array.isArray(KANJI)) return false;
    for (const k of KANJI) {
      const detail = extra[k.id];
      if (!detail) continue;
      for (const field of Object.keys(detail)) {
        k[field] = detail[field];
      }
      // Step-7 search caches a normalized blob on the kanji object; invalidate it.
      delete k._searchNorm;
    }
    status = "ready";
    notify();
    return true;
  }

  function loadExtra() {
    if (pending) return pending;
    if (status === "ready") return Promise.resolve(true);
    status = "loading";
    pending = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = EXTRA_URL;
      script.async = true;
      script.onload = () => {
        try {
          const extra = globalThis.KANJI_EXTRA;
          if (mergeExtra(extra)) {
            delete globalThis.KANJI_EXTRA; // release the 6 MB parsed chunk after merge
          } else {
            status = "error";
          }
        } catch (_) {
          status = "error";
        }
        resolve(status === "ready");
      };
      script.onerror = () => {
        status = "error";
        resolve(false);
      };
      (document.head || document.body || document.documentElement).appendChild(script);
    });
    return pending;
  }

  function ensureExtra() {
    if (status === "ready") return Promise.resolve(true);
    return loadExtra();
  }

  function retry() {
    pending = null;
    status = "idle";
    return loadExtra();
  }

  function onReady(fn) {
    if (isReady()) {
      try { fn(); } catch (_) {}
    } else {
      listeners.add(fn);
    }
  }

  function startBackgroundLoad() {
    if (status !== "idle") return;
    const run = () => loadExtra();
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(run, { timeout: 1500 });
    } else {
      setTimeout(run, 0);
    }
  }

  globalThis.KanjiDataLoader = {
    isReady,
    getStatus,
    loadExtra,
    ensureExtra,
    mergeExtra,
    retry,
    onReady,
    startBackgroundLoad,
  };
})();

/* Progressive data loaders (step 9a + 9b).
   js/data-core.js loads synchronously so first paint is light; this file loads
   js/data-kanji-extra.js after first paint and merges the heavy per-kanji
   fields (examples, strokeOrder, storyBn, components, radicalInfo) into KANJI.
   VOCAB (data-vocab.js) and GRAMMAR (data-grammar.js) are separate on-demand
   chunks loaded on first use. If any chunk fails, the app keeps working with
   whatever data is already loaded, and offers a retry. */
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

  /* Step 9b: on-demand VOCAB / GRAMMAR chunks. Never preloaded at startup. */
  function createOnDemandLoader(config) {
    let status = "idle"; // idle | loading | ready | error
    let pending = null;
    const listeners = new Set();

    function notify() {
      for (const fn of listeners) {
        try { fn(); } catch (_) {}
      }
    }
    function isReady() { return status === "ready"; }
    function getStatus() { return status; }
    function load() {
      if (pending) return pending;
      if (status === "ready") return Promise.resolve(true);
      status = "loading";
      pending = new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = config.url;
        script.async = true;
        script.onload = () => {
          try {
            if (mergeChunk(globalThis[config.globalKey])) resolve(true);
            else { status = "error"; resolve(false); }
          } catch (_) {
            status = "error";
            resolve(false);
          }
        };
        script.onerror = () => {
          status = "error";
          resolve(false);
        };
        (document.head || document.body || document.documentElement).appendChild(script);
      });
      return pending;
    }
    function ensure() {
      return status === "ready" ? Promise.resolve(true) : load();
    }
    function retry() {
      pending = null;
      status = "idle";
      return load();
    }
    function onReady(fn) {
      if (isReady()) {
        try { fn(); } catch (_) {}
      } else {
        listeners.add(fn);
      }
    }
    function mergeChunk(chunk) {
      if (status === "ready" || !config.merge(chunk)) return false;
      delete globalThis[config.globalKey];
      status = "ready";
      notify();
      return true;
    }
    return { isReady, getStatus, load, ensure, retry, onReady, mergeChunk };
  }

  globalThis.VocabDataLoader = createOnDemandLoader({
    url: "./js/data-vocab.js" + (version ? `?v=${version}` : ""),
    globalKey: "VOCAB_CHUNK",
    merge(chunk) {
      if (!chunk || typeof chunk !== "object") return false;
      if (typeof VOCAB === "undefined" || !VOCAB || typeof VOCAB !== "object") return false;
      Object.assign(globalThis.VOCAB, chunk);
      // Step-7 kanji search embeds vocab text in k._searchNorm; invalidate all caches.
      if (typeof KANJI !== "undefined" && Array.isArray(KANJI)) {
        for (const k of KANJI) delete k._searchNorm;
      }
      // Rebuild the sorted WORD_LIST derived from VOCAB in views.js.
      if (typeof rebuildWordList === "function") rebuildWordList();
      // Reset reader/quiz vocab lookup maps built from VOCAB in app.js.
      if (typeof invalidateVocabCaches === "function") invalidateVocabCaches();
      return true;
    },
  });

  globalThis.GrammarDataLoader = createOnDemandLoader({
    url: "./js/data-grammar.js" + (version ? `?v=${version}` : ""),
    globalKey: "GRAMMAR_CHUNK",
    merge(chunk) {
      if (!Array.isArray(chunk)) return false;
      globalThis.GRAMMAR = chunk;
      return true;
    },
  });
})();

/* Alkhidmat ERP: one rule for every call a page makes to the server (086, production-readiness batch 3).
   Loaded first on every signed-in page, before the page makes its database client.
   1. TIME LIMIT. A call that gets no answer is stopped: 45 seconds for data, 3 minutes for a file upload or a server
      function. The page then shows "took too long ... try again" and never waits for ever.
   2. FILE CHECK before an upload leaves the browser: a program file is refused, and a file that says it is a PDF or a
      picture must really start like one. window.AKF_FILE_SCAN, if a scanner is ever added, is asked too:
      async (blob) => "" when clean, or the reason to refuse.
   Only calls to the ERP's own server are touched. The database repeats the file check for files kept inside records. */
(function () {
  "use strict";
  var F = window.fetch, cfg = window.AKF_SUPABASE || {};
  if (!F || F.akfNet || !cfg.url) return;
  var base = String(cfg.url).replace(/\/+$/, "");
  var KNOWN = { "application/pdf": "%PDF-", "image/png": "\x89PNG", "image/jpeg": "\xff\xd8\xff", "image/webp": "RIFF", "image/gif": "GIF8" };
  async function fileProblem(blob) {
    var h = new Uint8Array(await blob.slice(0, 12).arrayBuffer()), s = "", t = String(blob.type || "").toLowerCase().split(";")[0];
    for (var i = 0; i < h.length; i++) s += String.fromCharCode(h[i]);
    if (s.indexOf("MZ") === 0 || s.indexOf("\x7fELF") === 0) return "program files cannot be uploaded";
    if (/html|svg|javascript|msdownload|x-sh/.test(t)) return "this kind of file cannot be uploaded";
    // a picture saved under another picture's name is common and harmless; a "picture" or "PDF" that is neither is refused
    var isPic = Object.keys(KNOWN).some(function (k) { return k !== "application/pdf" && s.indexOf(KNOWN[k]) === 0; });
    if (t === "application/pdf" ? s.indexOf(KNOWN[t]) !== 0 : KNOWN[t] && !isPic) return "its content does not match its type (" + t + "). Save it again as a real PDF or picture";
    if (typeof window.AKF_FILE_SCAN === "function") { var r = await window.AKF_FILE_SCAN(blob); if (r) return String(r); }
    return "";
  }
  window.AKF_FILE_PROBLEM = fileProblem;   // for the self-check and for pages that want to ask before reading a file
  var W = async function (input, init) {
    var url = String((input && input.url) || input || "");
    if (url.indexOf(base + "/") !== 0) return F.call(window, input, init);
    init = init || {};
    var up = /\/storage\/v1\/object\//.test(url) && /^(POST|PUT)$/i.test(init.method || "") && init.body;
    if (up) {
      var blobs = [];
      if (typeof FormData !== "undefined" && init.body instanceof FormData) init.body.forEach(function (v) { if (v instanceof Blob) blobs.push(v); });
      else if (init.body instanceof Blob) blobs.push(init.body);
      for (var i = 0; i < blobs.length; i++) { var why = await fileProblem(blobs[i]); if (why) throw new Error("This file was not uploaded: " + why + "."); }
    }
    var slow = /\/(storage|functions)\/v1\//.test(url), c = new AbortController(), own = init.signal, late = false;
    var timer = setTimeout(function () { late = true; c.abort(); }, slow ? 180000 : 45000);
    if (own) { if (own.aborted) c.abort(); else own.addEventListener("abort", function () { c.abort(); }, { once: true }); }
    try { return await F.call(window, input, Object.assign({}, init, { signal: c.signal })); }
    catch (e) { if (late) throw new Error("The server took too long to answer. Check the internet connection and try again."); throw e; }
    finally { clearTimeout(timer); }
  };
  W.akfNet = true;
  window.fetch = W;
})();

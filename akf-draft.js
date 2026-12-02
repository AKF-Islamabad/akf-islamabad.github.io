/* Typed but not yet saved = never lost (asked 2026-12-02: "when the screen of the mobile locks, the unsaved data is wiped").
   A phone may close a page in the background (screen lock, another app) and load it fresh when the person comes back.
   Every field a person types in is kept in THIS TAB only (sessionStorage: gone when the tab is closed, never sent anywhere,
   never in localStorage; SECURITY-PROTOCOL). When the page loads again, the same fields are filled back in.
   - Only fields with an id. Never passwords, codes, keys, files or anything inside [data-nodraft].
   - A form that was saved or closed (its fields gone or emptied by the page) is forgotten, so nothing is filled in twice.
   - Each draft belongs to the person who typed it (akf-desk.js tells who is signed in); another person never sees it.
   Loaded on every page by akf-desk.js. */
(function () {
  "use strict";
  if (window.AKF_DRAFT) return;
  let ss; try { ss = window.sessionStorage; ss.setItem("akf-t", "1"); ss.removeItem("akf-t"); } catch (_) { window.AKF_DRAFT = { owner() {}, clear() {} }; return; }
  const K = "akf-draft:" + location.pathname;
  const read = () => { try { const x = JSON.parse(ss.getItem(K) || "{}"); return x && typeof x.f === "object" && x.f ? x : { u: "", f: {} }; } catch (_) { return { u: "", f: {} }; } };
  let d = read(), who = "", pending = null, restoring = false;
  const write = () => { try { Object.keys(d.f).length ? ss.setItem(K, JSON.stringify(d)) : ss.removeItem(K); } catch (_) {} };
  const SKIP = /^(password|file|hidden|submit|button|reset|image|radio)$/i, SECRET = /pass|pin|otp|code|token|secret|key|cnic|card/i;
  const ok = (el) => el && el.id && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !SKIP.test(el.type || "") && !el.closest("[data-nodraft]")
    && !SECRET.test(el.id + " " + (el.name || "") + " " + (el.getAttribute("autocomplete") || ""));
  const val = (el) => (el.type === "checkbox" ? el.checked : el.value);
  const empty = (v) => v === "" || v === false || v == null;

  function keep(e) {
    const el = e.target; if (!ok(el)) return;
    if (pending && !restoring) delete pending[el.id];             // the person typed it again: their new value wins
    d.f[el.id] = val(el); if (who) d.u = who; write();
  }
  addEventListener("input", keep, true); addEventListener("change", keep, true);

  const done = new WeakSet(), t0 = Date.now(), WINDOW = 60000;
  function setV(el, v) {
    if (typeof v === "boolean") { if (el.type !== "checkbox" || el.checked === v) return; el.checked = v; }
    else { if (el.value === v) return; const P = el.tagName === "TEXTAREA" ? HTMLTextAreaElement : el.tagName === "SELECT" ? HTMLSelectElement : HTMLInputElement;
      Object.getOwnPropertyDescriptor(P.prototype, "value").set.call(el, String(v)); if (el.value !== String(v)) return; }   // a choice that no longer exists stays as it is
    restoring = true; try { el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); } finally { restoring = false; }
  }
  // right after a fresh load: fill the kept fields back in as soon as the page draws them (for up to a minute)
  function restore() {
    if (!pending) return;
    if (Date.now() - t0 > WINDOW || !Object.keys(pending).length) { pending = null; return; }
    Object.keys(pending).forEach((id) => { const el = document.getElementById(id); if (!el || done.has(el) || !ok(el)) return; done.add(el); setV(el, pending[id]); delete pending[id]; });
    if (!Object.keys(pending).length) pending = null;   // all filled back in: from now on a save or close is noticed (tidy)
  }
  // later: keep the copy in step with the page; a field the page removed or emptied (saved, closed) is forgotten
  function tidy() {
    if (!who || pending) return;   // not before we know who is signed in, and not while filling back in
    let ch = false;
    Object.keys(d.f).forEach((id) => { const el = document.getElementById(id); const v = el && ok(el) ? val(el) : "";
      if (empty(v)) { delete d.f[id]; ch = true; } else if (v !== d.f[id]) { d.f[id] = v; ch = true; } });
    if (ch) write();
  }
  let tm = 0;
  const mo = new MutationObserver(() => { restore(); clearTimeout(tm); tm = setTimeout(tidy, 800); });
  const start = () => mo.observe(document.body, { childList: true, subtree: true });
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);

  window.AKF_DRAFT = {
    // akf-desk.js: who is signed in. A draft of someone else is dropped; one of this person is filled back in.
    owner(id) {
      id = String(id || ""); if (!id || who === id) return; who = id;
      if (d.u && d.u !== id) { d = { u: id, f: {} }; write(); return; }
      d.u = id; if (Object.keys(d.f).length && Date.now() - t0 < WINDOW) { pending = Object.assign({}, d.f); restore();
        setTimeout(() => { pending = null; tidy(); }, WINDOW); }   // a field the page never drew again is forgotten after a minute
    },
    // sign-out: no draft stays behind in this tab
    clear() { d = { u: "", f: {} }; pending = null; try { Object.keys(ss).filter((k) => k.indexOf("akf-draft:") === 0).forEach((k) => ss.removeItem(k)); } catch (_) {} },
  };
  if (window.AKF_DRAFT_OWNER) window.AKF_DRAFT.owner(window.AKF_DRAFT_OWNER);   // akf-desk.js already knew who is signed in
})();

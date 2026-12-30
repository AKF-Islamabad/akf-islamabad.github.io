/* Alkhidmat Foundation Islamabad — "My desk": shown on the main page and in EVERY portal (existing and future).
   1. A sticky note that is on screen on every page: my plan for today (and anything overdue), my to-dos,
      and the tasks other people assigned to me — from Tasks & Events. It can be folded down; it opens again
      on the next page.
   2. System notifications (phone and desktop) with a bell sound:
      - push: the device saves its push address (core_push_save); the server sends new tasks, comments,
        reviews and Assistance notifications even when no portal is open (011_push.sql, function "push");
      - bell items: a portal hands its bell list to AKF_NOTIFY(items) — each NEW item rings the bell
        and, when the page is in the background, shows a system notification.
   Loaded after config.js and supabase-js:  <script src="../akf-desk.js"></script>  (main page: src="akf-desk.js")
   Uses the sign-in the page already made; it never changes data. Everything is built with textContent. */
/* Photos are made smaller before upload, so nobody needs a separate compressor and the 1 GB of file space lasts:
   longest side 1600 px, JPEG. With `limit` (bytes) it keeps going smaller until the photo fits.
   Other files (PDF, Word, Excel) pass through unchanged: a browser cannot make those smaller. Never throws. */
window.AKF_shrinkImage = async function (file, maxSide = 1600, quality = 0.75, limit = Infinity) {
  try {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 300 * 1024) return file;
    const img = await createImageBitmap(file), c = document.createElement("canvas"); let blob;
    for (let i = 0; i < 8; i++) {
      const k = Math.min(1, maxSide / Math.max(img.width, img.height));
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);   // white behind see-through PNGs
      blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", quality));
      if (!blob || blob.size <= limit) break;
      maxSide *= 0.8; quality = Math.max(0.4, quality - 0.07);
    }
    return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch (e) { return file; }
};
(function () {
  "use strict";
  if (window.AKF_NOTIFY) return;
  const SCRIPT = document.currentScript && document.currentScript.src;
  const BASE = new URL(".", SCRIPT || location.href).href;          // the main site folder (/ live, /portal-staging/ staging)
  // "+" on the main page opens a portal with ?form=1: only the form, no portal menu or note, and a way back (asked 2026-11-10)
  if (/[?&]form=1(&|$)/.test(location.search)) {
    const H = document.documentElement; H.classList.add("akf-form-only"); H.dataset.desk = "off";
    const st = document.createElement("style");
    st.textContent = "html.akf-form-only #sidebar,html.akf-form-only #side-overlay,html.akf-form-only #bnav,html.akf-form-only header.topbar,html.akf-form-only .crumb,html.akf-form-only aside.side,html.akf-form-only .jz-shell-rail,html.akf-form-only .jz-topstrip{display:none!important}"
      + "html.akf-form-only .main{margin-left:0!important}html.akf-form-only .hr-kinds{display:none!important}html.akf-form-only body{padding-top:0!important;padding-left:0!important}"
      + ".akf-fo-bar{position:sticky;top:0;z-index:60;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 16px;background:#fff;border-bottom:1px solid #E6EAF0;font:600 14px/1.3 Manrope,'Segoe UI',system-ui,sans-serif;color:#0B3D75}"
      + ".akf-fo-bar a{color:#0B51A7;text-decoration:none;border:1px solid #C9D6EA;border-radius:99px;padding:5px 12px}.akf-fo-bar span{flex:1}";
    document.head.append(st);
    const bar = () => {   // Procurement / Store / Tasks draw their own heading (data-form-own)
      if (H.dataset.formOwn || document.querySelector(".akf-fo-bar")) return;
      const b = document.createElement("div"); b.className = "akf-fo-bar";
      const back = document.createElement("a"); back.href = BASE + "home/"; back.textContent = "← Back to home";
      const full = document.createElement("a"); full.href = location.pathname; full.textContent = "Open the full portal";
      const gap = document.createElement("span"); gap.textContent = "New request";
      b.append(back, gap, full); document.body.prepend(b);
    };
    if (document.body) bar(); else document.addEventListener("DOMContentLoaded", bar);
  }
  // Jazba UI (the official design system) on every page, existing and future, even before sign-in
  if (!document.querySelector('link[href*="jazba.css"]')) { const jz = document.createElement("link"); jz.rel = "stylesheet"; jz.href = BASE + "jazba.css?v=8"; document.head.append(jz); }
  // Jazba charts (3D, animated, clickable) on every page, existing and future portals: akf-charts.js
  if (!window.AKF_CHARTS && !document.querySelector('script[src*="akf-charts.js"]')) { const ck = document.createElement("script"); ck.src = BASE + "akf-charts.js"; document.head.append(ck); }
  // programme impact in the foot line (flip card on hover, small window on click): akf-impact.js
  if (!window.AKF_IMPACT && !document.querySelector('script[src*="akf-impact.js"]')) { const ip = document.createElement("script"); ip.src = BASE + "akf-impact.js"; ip.defer = true; document.head.append(ip); }
  // one date style everywhere (03-Oct-2026): akf-dates.js rewrites dates as they appear on screen
  if (!window.AKF_DATES && !document.querySelector('script[src*="akf-dates.js"]')) { const dj = document.createElement("script"); dj.src = BASE + "akf-dates.js"; document.head.append(dj); }
  // the Jazba look on every portal: maps the portal's own colour/font settings (never on the main page)
  if (document.documentElement.dataset.jzPage !== "hub" && !document.querySelector('link[href*="jazba-portals.css"]')) { const jp = document.createElement("link"); jp.rel = "stylesheet"; jp.href = BASE + "jazba-portals.css?v=17"; document.head.append(jp); }
  // small motion on every page, the main page too: button morph, list cascade, bell swing (akf-motion.js)
  if (!window.AKF_MOTION) { const mo = document.createElement("script"); mo.src = BASE + "akf-motion.js?v=2"; mo.defer = true; document.head.append(mo); }
  // typed but not saved survives a phone screen lock or a reload (akf-draft.js, this tab only)
  if (!window.AKF_DRAFT) { const dr = document.createElement("script"); dr.src = BASE + "akf-draft.js?v=1"; document.head.append(dr); }
  // the same Jazba frame on every portal (Jazba Portal Standard): top strip + menu + Ctrl+K; the sticky note shows on every page
  if (document.documentElement.dataset.jzPage !== "hub" && !window.JAZBA_SHELL) {
    document.documentElement.dataset.jzShell = "on";
    const js = document.createElement("script"); js.src = BASE + "jazba-shell.js?v=15"; js.defer = true; document.head.append(js);
  }
  const cfg = window.AKF_SUPABASE;
  if (!cfg || !window.supabase || !cfg.url) { window.AKF_NOTIFY = function () {}; return; }
  // My signature on every page, main page included (draw, camera or gallery); every submit and approval needs it
  if (!window.AKF_SIGN) { const sg = document.createElement("script"); sg.src = BASE + "akf-signature.js"; sg.defer = true; document.head.append(sg); }
  // Remarks from the President and the General Secretary on any request (akf-remarks.js fills <div data-akf-remarks>)
  if (!window.AKF_REMARKS) { const rm = document.createElement("script"); rm.src = BASE + "akf-remarks.js"; rm.defer = true; document.head.append(rm); }
  // Super Admin: correct any entry (it shows nothing for anyone else; the database checks again)
  if (document.documentElement.dataset.jzPage !== "hub" && !window.AKF_SUPEREDIT) {
    const se = document.createElement("script"); se.src = BASE + "akf-superedit.js"; se.defer = true; document.head.append(se);
  }
  // the page's own client refreshes the sign-in; this one only reads it (same storage key as akf-gate.js)
  /* Training ERP: every page says so, once per tab (not again inside the Super Admin tools frame) */
  try { const as = JSON.parse(sessionStorage.getItem("akf-as") || "null");
    if (location.pathname.indexOf("/portal-staging/") === 0 && window.top === window) {
      const b = document.createElement("div"); b.id = "akf-as-strip"; b.setAttribute("role", "status");
      b.textContent = "TRAINING ERP: practice data only. Nothing here changes the real ERP." + (as && as.name ? " · " + as.name : "") + " · close this tab to leave";
      b.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:2147483000;padding:5px 12px;background:#b45309;color:#fff;font:700 12px/1.3 system-ui,sans-serif;text-align:center;pointer-events:none";
      (document.body || document.documentElement).append(b); } } catch (_) { }
  const sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storage: (() => { try { return location.pathname.indexOf("/portal-staging/") === 0 ? sessionStorage : undefined; } catch (e) { return undefined; } })(), storageKey: "akf-portals-auth", autoRefreshToken: false, detectSessionInUrl: false } });
  /* Training ERP only (067): the Super Admin switches to a ready-made role with one click, in this tab, with no sign-in or
     sign-out. Their own sign-in is kept aside in this tab ("akf-training-boss") and asks the account service for a one-time
     pass; the service makes the role's login on first use and refuses anyone who is not the Super Admin. */
  (async () => { try {
    if (location.pathname.indexOf("/portal-staging/") !== 0) return;
    const strip = document.getElementById("akf-as-strip"); if (!strip) return;
    const MAIN = "akf-portals-auth", BOSS = "akf-training-boss", HOME_T = "/portal-staging/";
    if (!sessionStorage.getItem(BOSS)) {   // not switched yet: only the Super Admin gets the switch
      const { data } = await sb.auth.getSession(); const u = data && data.session && data.session.user; if (!u) return;
      const { data: p } = await sb.from("core_profiles").select("is_super").eq("id", u.id).maybeSingle(); if (!p || !p.is_super) return;
    }
    const ROLES = [["super", "Super Admin (back to myself)"], ["hod", "HOD"], ["director", "Department Director"], ["finance", "Finance"], ["finance_hod", "Finance + HOD"], ["manager_hr", "Manager Admin & HR"],
      ["regional_manager", "Regional Manager"], ["president", "President"], ["gen_sec", "General Secretary"], ["auditor", "Auditor (view only)"], ["admin_officer", "Admin Officer"], ["store_officer", "Store Officer"],
      ["store_transport_officer", "Store & Transport Officer"], ["transport_officer", "Transport Officer"], ["driver", "Driver"], ["ambulance_driver", "Ambulance Driver"], ["front_desk", "Front Desk Officer"], ["staff", "Staff"]];
    const sel = document.createElement("select"); sel.setAttribute("aria-label", "Switch role");
    sel.style.cssText = "margin-left:10px;padding:2px 6px;border:0;border-radius:6px;font:700 12px system-ui,sans-serif;color:#7c2d12;background:#fff;max-width:60vw";
    const o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Switch role…"; sel.append(o0);
    ROLES.forEach(([k, t]) => { if (k === "super" && !sessionStorage.getItem(BOSS)) return; const o = document.createElement("option"); o.value = k; o.textContent = t; sel.append(o); });
    strip.style.pointerEvents = "auto"; strip.append(sel);
    const stop = m => { const e = new Error(m); e.say = m; return e; };
    /* Speed: a role opened earlier in this tab is kept aside ("akf-training-s:<role>") and reused while its pass is still
       good, so switching back needs no trip to the server; the account service is woken as soon as the list is touched. */
    const KEEP = r => "akf-training-s:" + r;
    const cur = () => { try { return (JSON.parse(sessionStorage.getItem("akf-as") || "{}") || {}).role || ""; } catch (_) { return ""; } };
    const fresh = s => { try { return JSON.parse(s).expires_at * 1000 > Date.now() + 120000; } catch (_) { return false; } };
    console.assert(fresh(JSON.stringify({ expires_at: Date.now() / 1000 + 600 })) && !fresh(JSON.stringify({ expires_at: Date.now() / 1000 + 60 })) && !fresh(null), "fresh");
    sel.addEventListener("focus", () => { fetch(cfg.url + "/functions/v1/admin-users", { method: "OPTIONS" }).catch(() => {}); }, { once: true });
    sel.onchange = async () => {
      const role = sel.value; if (!role) return; sel.disabled = true; let made = false;
      const label = (ROLES.find(x => x[0] === role) || [])[1] || role, opt = sel.options[sel.selectedIndex];
      opt.textContent = "Opening " + label + "…";
      try {
        const was = cur(); if (was && sessionStorage.getItem(BOSS) && sessionStorage.getItem(MAIN)) sessionStorage.setItem(KEEP(was), sessionStorage.getItem(MAIN));
        if (role === "super") { sessionStorage.setItem(MAIN, sessionStorage.getItem(BOSS)); sessionStorage.removeItem(BOSS); sessionStorage.removeItem("akf-as"); location.href = HOME_T; return; }
        if (!sessionStorage.getItem(BOSS)) { sessionStorage.setItem(BOSS, sessionStorage.getItem(MAIN)); made = true; }
        const as = JSON.stringify({ name: label, role });
        const kept = sessionStorage.getItem(KEEP(role));
        if (kept && fresh(kept)) { sessionStorage.setItem(MAIN, kept); sessionStorage.setItem("akf-as", as); location.href = HOME_T; return; }
        const bc = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storage: sessionStorage, storageKey: BOSS, detectSessionInUrl: false } });
        const { data } = await bc.auth.getSession();
        if (!data || !data.session) throw stop("Your Super Admin sign-in in this tab has ended. Close this tab and enter the Training ERP again.");
        const res = await fetch(cfg.url + "/functions/v1/admin-users", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + data.session.access_token, apikey: cfg.anonKey },
          body: JSON.stringify({ action: "training_switch", role, domain: cfg.emailDomain || "" }) });
        const j = await res.json().catch(() => ({}));
        if (!res.ok || !j.token_hash) throw stop(j.error || "The role could not be opened. Please try again.");
        const c = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storage: sessionStorage, storageKey: MAIN, autoRefreshToken: false, detectSessionInUrl: false } });
        let r = await c.auth.verifyOtp({ token_hash: j.token_hash, type: "magiclink" });
        if (r.error) r = await c.auth.verifyOtp({ token_hash: j.token_hash, type: "email" });
        if (r.error) throw stop("The role could not be opened. Please try again.");
        sessionStorage.setItem("akf-as", as);
        location.href = HOME_T;
      } catch (e) {
        if (made) sessionStorage.removeItem(BOSS);
        opt.textContent = label; sel.disabled = false; sel.value = ""; alert(e && e.say ? e.say : "The role could not be opened. Check the internet connection and try again.");
      }
    };
  } catch (_) { } })();
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (_) { return d; } },
                  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };
  let me = null;                                                    // { id (sign-in), pid (Tasks person id) }

  /* ---------- "Other" values (055_other_values.sql): what anyone types in an "Other" box is offered to everyone ----------
     A portal lists them with AKF_OTHER.get("fleet.purpose"); a text box with data-other="fleet.purpose" saves what is typed
     (when the box is left) and suggests the saved words (list="akf-oth-fleet.purpose"). List words only, never a person's name. */
  const others = {};
  const otherOk = v => v.length >= 2 && v.length <= 60 && !/\d{5,}|@/.test(v) && !/^other/i.test(v);
  console.assert(otherOk("Flood relief") && !otherOk("03001234567") && !otherOk("a@b.pk") && !otherOk("Other") && !otherOk("x"), "otherOk");
  function paintOther() {
    for (const l in others) { const id = "akf-oth-" + l; let d = document.getElementById(id);
      if (!d) { d = document.createElement("datalist"); d.id = id; document.body.append(d); }
      d.replaceChildren(...others[l].map(v => { const o = document.createElement("option"); o.value = v; return o; })); }
    otherPass();
  }
  /* ---------- auditor watermark (084) ----------
     Everything an auditor sees or prints carries their e-mail, the date and "View only", so a photo or a printed page
     can be traced to the account. It is drawn over the page, lets clicks through, and is put back if it is removed.
     A file opened in its own tab (a scanned bill) is the original file and cannot be marked from here. */
  let wmText = "";
  function wmDraw() {
    if (!wmText || document.getElementById("akf-wm") || !document.body) return;
    const w = document.createElement("div"); w.id = "akf-wm"; w.setAttribute("aria-hidden", "true");
    const imp = (e, o) => { for (const k in o) e.style.setProperty(k, o[k], "important"); };
    imp(w, { position: "fixed", inset: "0", "pointer-events": "none", "z-index": "2147483000", overflow: "hidden", display: "block", visibility: "visible", opacity: "1" });
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const t = document.createElement("span"); t.textContent = wmText;
      imp(t, { position: "absolute", top: (r * 13 - 4) + "%", left: (c * 30 - 12 + (r % 2) * 14) + "%", transform: "rotate(-28deg)", "white-space": "nowrap", font: "600 13px/1 Arial, sans-serif",
        color: "rgba(110,110,110,.17)", display: "block", visibility: "visible", "user-select": "none" }); w.append(t); }
    document.body.append(w);
  }
  async function auditorMark() {
    const { data: aud, error } = await sb.rpc("core_is_auditor"); if (error || !aud) { wmText = ""; const o = document.getElementById("akf-wm"); if (o) o.remove(); return; }
    const { data: until } = await sb.rpc("auditor_my_until").then(x => x, () => ({ data: null }));
    wmText = (me ? me.email : "auditor") + " · View only · " + new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) + (until ? " · access until " + until : "");
    wmDraw(); if (!auditorMark.on) { auditorMark.on = true; new MutationObserver(wmDraw).observe(document.documentElement, { childList: true, subtree: true }); }
  }
  async function loadOther() {
    const { data: r, error } = await sb.from("core_other_values").select("list,value").order("value").limit(5000);
    if (error) return;                                              // before 055 is applied: no saved words, the portals work as before
    Object.keys(others).forEach(k => delete others[k]); (r || []).forEach(x => (others[x.list] = others[x.list] || []).push(x.value)); paintOther();
  }
  window.AKF_OTHER = { get: l => (others[l] || []).slice(),
    add(l, v) { v = String(v || "").trim().replace(/\s+/g, " "); if (!otherOk(v) || (others[l] || []).some(x => x.toLowerCase() === v.toLowerCase())) return;
      (others[l] = others[l] || []).push(v); paintOther(); sb.rpc("core_other_add", { p_list: l, p_value: v }).then(() => {}, () => {}); } };
  document.addEventListener("change", e => { const t = e.target; if (t && t.tagName === "INPUT" && t.dataset.other) window.AKF_OTHER.add(t.dataset.other, t.value); });

  /* ---------- "Other…" on dropdowns (asked 2026-12-25) ----------
     A dropdown marked data-other="portal.list" gets the saved words of that list and a last choice "Other…".
     Choosing it opens a text box under the dropdown. What is typed becomes the chosen value, is saved (055) and is in
     that dropdown for everyone from then on. data-val="current value" makes a saved word that is not in the page's own
     list still show as chosen. Only dropdowns of words are marked: a dropdown that picks a record (a person, a vendor,
     an item), a filter, or a choice the rules depend on (role, status, urgency) cannot take typed text. */
  const isOther = s => !!(s.selectedOptions[0] && s.selectedOptions[0].dataset.akfOther);
  function otherFill(s) {
    if (s.multiple) return;
    let last = s.querySelector("option[data-akf-other]");
    if (!last) { last = new Option("Other… (type a new one)", ""); last.dataset.akfOther = "1"; s.append(last); }
    const have = new Set([...s.options].filter(o => o !== last).map(o => o.value.toLowerCase()));
    const add = v => { if (!v || have.has(v.toLowerCase())) return; have.add(v.toLowerCase()); s.insertBefore(new Option(v, v), last); };
    (others[s.dataset.other] || []).forEach(add);
    [...s.options].forEach(o => { if (o !== last && /^others?$/i.test(o.value.trim()) && !o.selected && !o.hidden) { o.hidden = true; o.disabled = true; } });   // the page's own plain "Other" gives way to "Other…"
    const cur = s.dataset.val;
    if (cur != null && cur !== s._akfVal) { s._akfVal = cur; if (cur !== "") { add(cur); if (s.value !== cur) s.value = cur; } }   // once per value: never undo the person's own choice
    if (last !== s.lastElementChild) s.append(last);
  }
  let otherQueued = false;
  function otherPass() { if (otherQueued) return; otherQueued = true;
    Promise.resolve().then(() => { otherQueued = false; document.querySelectorAll("select[data-other]").forEach(otherFill);
      document.querySelectorAll(".akf-other-box").forEach(b => { if (!b._sel || !b._sel.isConnected) b.remove(); }); }); }
  function otherClose(s) { const b = s._akfBox; if (b) { b.remove(); s._akfBox = null; } }
  function otherOpen(s) {
    if (s._akfBox && s._akfBox.isConnected) { s._akfBox.querySelector("input").focus(); return; }
    const box = document.createElement("div"), inp = document.createElement("input"), ok = document.createElement("button"), no = document.createElement("button"), msg = document.createElement("div");
    box.className = "akf-other-box"; box._sel = s; s._akfBox = box;
    Object.assign(box.style, { display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "6px", alignItems: "center" });
    inp.type = "text"; inp.maxLength = 60; inp.placeholder = "Type the new option"; inp.setAttribute("aria-label", "New option for this list"); inp.autocomplete = "off";
    Object.assign(inp.style, { flex: "1 1 160px", minWidth: "140px", padding: "8px 10px", border: "1px solid #9aa7b8", borderRadius: "8px", font: "inherit", background: "#fff", color: "#111" });
    ok.type = no.type = "button"; ok.textContent = "Add"; no.textContent = "Cancel";
    [ok, no].forEach(b => Object.assign(b.style, { padding: "8px 12px", border: "1px solid #9aa7b8", borderRadius: "8px", font: "inherit", cursor: "pointer", background: b === ok ? "#0b5fa5" : "#fff", color: b === ok ? "#fff" : "#111" }));
    Object.assign(msg.style, { flexBasis: "100%", fontSize: "12px", color: "#b42318" }); msg.setAttribute("role", "alert");
    box.append(inp, ok, no, msg); s.insertAdjacentElement("afterend", box);
    const back = () => { if (isOther(s)) s.value = s._akfPrev != null ? s._akfPrev : ""; };
    const cancel = () => { back(); otherClose(s); };
    const commit = () => {
      const v = inp.value.trim().replace(/\s+/g, " ");
      if (!v) { cancel(); return; }
      if (!otherOk(v)) { back(); msg.textContent = "Write 2 to 60 letters. Phone numbers, CNIC numbers and e-mail addresses are not kept in a list."; return; }
      const last = s.querySelector("option[data-akf-other]"), hit = [...s.options].find(o => o !== last && o.value.toLowerCase() === v.toLowerCase());
      const val = hit ? hit.value : v; if (!hit) s.insertBefore(new Option(v, v), last);
      window.AKF_OTHER.add(s.dataset.other, val); s.value = val; s._akfPrev = val;
      box.style.visibility = "hidden"; setTimeout(() => otherClose(s), 400);   // the layout stays still while a click on Save lands
      s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true }));
    };
    ok.addEventListener("click", commit); no.addEventListener("click", cancel);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); commit(); } else if (e.key === "Escape") { e.stopPropagation(); cancel(); } });
    box.addEventListener("focusout", e => { if (box.contains(e.relatedTarget) || box.style.visibility === "hidden") return; if (inp.value.trim()) commit(); else cancel(); });
    inp.focus();
  }
  ["focusin", "pointerdown"].forEach(t => document.addEventListener(t, e => { const s = e.target; if (s && s.tagName === "SELECT" && s.dataset.other && !isOther(s)) s._akfPrev = s.value; }, true));
  ["input", "change"].forEach(t => document.addEventListener(t, e => { const s = e.target; if (!s || s.tagName !== "SELECT" || !s.dataset.other) return;
    if (!isOther(s)) { if (t === "change") { s._akfPrev = s.value; if (s._akfBox && s._akfBox.style.visibility !== "hidden") otherClose(s); } return; }
    e.stopImmediatePropagation(); if (t === "change") otherOpen(s); }, true));   // the page never sees "Other…" itself, only the typed word
  new MutationObserver(otherPass).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-val", "data-other"] });
  otherPass();

  /* ---------- install as an app (needed for notifications on iPhone) ---------- */
  [["manifest", "manifest.webmanifest"], ["apple-touch-icon", "icon.jpg"]].forEach(([rel, f]) => {
    if (document.querySelector(`link[rel="${rel}"]`)) return;
    const l = document.createElement("link"); l.rel = rel; l.href = BASE + f; document.head.appendChild(l);
  });

  /* ---------- bell sound ---------- */
  let ac = null;
  const unlock = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (_) {} };
  addEventListener("pointerdown", unlock, { once: true, capture: true });
  addEventListener("keydown", unlock, { once: true, capture: true });
  function ding() {
    if (!ac || ac.state !== "running") return;                       // browsers allow sound only after the first click on the page
    const t = ac.currentTime;
    [[880, 0], [1320, 0.16]].forEach(([f, d]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.35, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.1);
      o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + 1.2);
    });
  }

  /* ---------- system notifications ---------- */
  const canPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const swReady = "serviceWorker" in navigator
    ? navigator.serviceWorker.register(BASE + "sw.js", { scope: BASE }).then(() => navigator.serviceWorker.ready).catch(() => null)
    : Promise.resolve(null);
  navigator.serviceWorker && navigator.serviceWorker.addEventListener("message", (e) => {
    const m = e.data || {};
    // a notification arrived from the server: the device already rang, so remember it and refresh the bell now
    if (m.type === "akf-push" && me) { const k = "akf-seen-" + me.id, s = store.get(k, null); if (s && m.tag) { s[m.tag] = Date.now(); store.set(k, s); } loadInbox().catch(() => {}); }
    // a click on a notification: take this window to the exact record (only pages of this website)
    if (m.type === "akf-open" && typeof m.url === "string" && m.url.startsWith(BASE) && new URL(m.url).origin === location.origin) {
      const same = m.url.split("#")[0] === location.href.split("#")[0];
      if (same) { location.hash = m.url.split("#")[1] || ""; if (!/#task=/.test(m.url)) location.reload(); } else location.href = m.url;
    }
  });
  const b64 = (s) => { const p = (s + "===".slice((s.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(p), (c) => c.charCodeAt(0)); };

  async function subscribe() {                                       // ask once (from a click), then keep this device saved
    const reg = await swReady; if (!reg) throw new Error("This browser cannot show notifications.");
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const { data, error } = await sb.functions.invoke("push", { body: { action: "key" } });
      if (error || !data || !data.key) throw new Error("The notification service is not ready yet. Try again in a minute.");
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(data.key) });
    }
    const j = sub.toJSON();
    const { error } = await sb.rpc("core_push_save", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    if (error) throw new Error(error.message);
  }
  async function turnOn() {
    if (isIOS && !standalone) { alert("On iPhone and iPad: tap Share → \"Add to Home Screen\", open the portals from that icon, then turn notifications on there."); return; }
    if (!canPush) { alert("This browser cannot show notifications. Use Chrome, Edge, Firefox or Safari."); return; }
    unlock();
    if (Notification.permission === "denied") { allowHelp(); return; }   // the browser no longer asks: only the person can allow it again
    const p = await Notification.requestPermission();
    if (p !== "granted") { if (p === "denied") allowHelp(); paint(); enforce(true); return; }   // "default" = the question was closed: ask again next time
    enforce();   // the reminder bar goes away as soon as they are on
    try { await subscribe(); await sb.functions.invoke("push", { body: { action: "test" } }); ding(); }
    catch (e) { alert("Notifications could not be switched on: " + e.message); }
    paint();
  }
  // a site can't undo a "Block" in the browser, so show the person how to allow it, step by step
  let cssIn = false;
  function addCss() { if (cssIn) return; cssIn = true; const st = el("style"); st.textContent = CSS; document.head.appendChild(st); }
  // where to allow notifications again, for the device in hand (a site cannot undo a "Block" itself)
  function deviceSteps() {
    const ua = navigator.userAgent, host = location.host;
    if (isIOS) return ["Tap the Share button (square with an arrow) at the bottom of Safari.", "Choose \"Add to Home Screen\", then Add.", "Open the portals from that new icon and tap \"Turn on\" there."];
    if (/Android/i.test(ua) && /SamsungBrowser/i.test(ua)) return ["Tap the menu (three lines) at the bottom right → Settings.", "Sites and downloads → Notifications.", "Find " + host + " and switch it on, then come back and tap \"Check again\"."];
    if (/Android/i.test(ua)) return ["Tap the three dots ⋮ at the top right of Chrome → Settings.", "Site settings → Notifications.", "Find " + host + " under \"Blocked\" and set it to Allow, then come back and tap \"Check again\"."];
    return ["Click the icon just left of the web address (a lock or two small sliders).", "Set \"Notifications\" to \"Allow\".", "Click \"Check again\"."];
  }
  function allowHelp() {
    addCss();   // also on pages that hide the note (data-desk="off")
    const d = el("dialog", "akd-help"); d.setAttribute("aria-labelledby", "akd-help-t");
    const t = el("h2", "", isIOS && !standalone ? "Notifications on iPhone and iPad" : "How to allow notifications"); t.id = "akd-help-t";
    const steps = el("ol"); deviceSteps().forEach((x) => steps.append(el("li", "", x)));
    const again = el("button", "", "Check again"); again.type = "button"; again.onclick = () => { d.close(); enforce(true); if ("Notification" in window && Notification.permission === "default") turnOn(); };
    const ok = el("button", "akd-help-2", "Close"); ok.type = "button"; ok.onclick = () => d.close();
    d.addEventListener("close", () => d.remove());
    d.append(t, el("p", "", "It takes a few taps. Until then you still see new items in the bell and on this page."), steps, el("div", "akd-help-row"));
    d.lastChild.append(ok, again);
    document.body.appendChild(d); d.showModal(); again.focus();
  }
  /* RULE (every page, every person): notifications with sound stay ON, so no task, approval or message is missed.
     While they are off, a slim bar at the top says so, with "Turn on", "How?" (steps for this device) and "Later" (8 hours).
     It never blocks the page: the bell and the on-page alerts keep working meanwhile. It goes away by itself once they are on. */
  let gate = null, bar = null;
  function enforce(force) {
    addCss();
    const off = (x) => { if (x) x.remove(); return null; };
    if (!me) { gate = off(gate); bar = off(bar); return; }
    const iosTab = isIOS && !standalone, st = "Notification" in window ? Notification.permission : "default";
    if (!iosTab && canPush && st === "granted") { gate = off(gate); bar = off(bar); return; }
    const k = "akf-notif-later-" + me.id;
    if (!force && Date.now() < +store.get(k, 0)) { gate = off(gate); return; }   // "Later" was tapped
    const want = !canPush && !iosTab ? "none" : iosTab ? "ios" : st;
    if (gate && gate.dataset.want === want) return;
    gate = off(gate);
    const b = el("div", "akd-nb"); b.dataset.want = want; b.setAttribute("role", "status");
    const msg = want === "none" ? "This browser cannot show notifications. Open the portals in Chrome, Edge or Firefox so you never miss an approval."
      : want === "ios" ? "To get notifications on iPhone, add the portals to your Home Screen."
      : want === "denied" ? "Notifications are blocked on this device, so you may miss approvals and tasks."
      : "Turn on notifications so you never miss an approval, task or message.";
    b.append(el("span", "akd-nb-t", "🔔 " + msg));
    const btn = (txt, cls, fn) => { const x = el("button", cls, txt); x.type = "button"; x.onclick = fn; b.append(x); return x; };
    if (want === "default") btn("Turn on", "akd-nb-on", () => turnOn());
    if (want === "denied" || want === "ios") btn("How?", "akd-nb-on", () => allowHelp());
    btn("Later", "akd-nb-x", () => { store.set(k, Date.now() + 8 * 36e5); gate = off(gate); });
    document.body.prepend(b); gate = b;
  }
  // the person may allow it in the browser's settings without reloading
  try { navigator.permissions && navigator.permissions.query({ name: "notifications" }).then((p) => { p.onchange = () => enforce(); }).catch(() => {}); } catch (_) {}
  // a new bell item: system notification when the page is in the background, the bell sound always
  /* the page is open: the alert also shows ON the page (bottom right) and stays until the person closes it */
  let pops = null;
  function popUp(list) {
    addCss();
    if (!pops || !pops.isConnected) { pops = el("div", "akd-pops"); pops.setAttribute("role", "status"); pops.setAttribute("aria-live", "polite"); document.body.appendChild(pops); }
    list.slice(0, 3).forEach((n) => {
      const box = el("div", "akd-pop"), x = el("button", "akd-pop-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close this alert");
      const shut = () => box.remove();
      x.onclick = (e) => { e.stopPropagation(); shut(); };
      // a click opens the exact record and closes the alert; it also closes by itself (it stays in the bell list)
      if (n.url) { const go = () => { shut(); location.href = n.url; }; box.classList.add("go"); box.tabIndex = 0; box.setAttribute("role", "link"); box.title = "Open";
        box.onclick = go; box.onkeydown = (e) => { if (e.key === "Enter" && e.target === box) go(); }; }
      setTimeout(shut, 15000);
      box.append(el("b", "", "🔔 " + n.title), n.body ? el("span", "", n.body) : "", x);
      pops.prepend(box);
    });
    while (pops.children.length > 4) pops.lastChild.remove();
  }
  async function notifyNow(list) {
    ding();
    if (document.visibilityState === "visible") popUp(list);
    if (!("Notification" in window) || Notification.permission !== "granted" || document.visibilityState === "visible") return;
    const reg = await swReady; if (!reg || !reg.active) return;
    const shown = list.length > 3 ? [{ key: "akf-many", title: `${list.length} new notifications`, body: list.slice(0, 3).map((n) => n.title).join(" · "), url: location.href }] : list;
    shown.forEach((n) => reg.active.postMessage({ type: "akf-notify", title: n.title, body: n.body || "", tag: String(n.key).slice(0, 120), url: n.url || location.href }));
  }

  // portals call this with their bell list: [{ key, title, body?, url?, pushed? }] — pushed: the server already sends it
  // for the main page's bell button (My desk's note is hidden there)
  window.AKF_DESK = { turnOn: () => turnOn(), isOn: () => "Notification" in window && Notification.permission === "granted",
    portals: () => portalsOnce().then(d => d || []),   // for the Jazba rail on portals
    /* Sign out from the top strip, for a portal with no sign-out button of its own: this device only, then the main page */
    signOut: async () => { if (window.AKF_DRAFT) AKF_DRAFT.clear(); try { sessionStorage.removeItem("akf-sigs"); } catch (e) {} try { await sb.rpc("auditor_log", { p_action: "LOGOUT" }); } catch (e) {} await sb.auth.signOut({ scope: "local" }).catch(() => {}); location.href = BASE; },
    /* one signature per person for every portal (027_one_signature.sql): e-mail → picture, read once per page */
    /* 078: the pictures (about 1 MB) are kept for this browser session and fetched again only when the stamp says one changed */
    signatures: () => sigP || (sigP = (async () => {
      const K = "akf-sigs"; let stamp = null, had = null;
      try { const r = await sb.rpc("core_signatures_stamp"); if (!r.error && typeof r.data === "string") stamp = r.data; } catch (e) {}   // a database without 078: fetch as before
      if (stamp !== null) { try { had = JSON.parse(sessionStorage.getItem(K) || "null"); } catch (e) {} if (had && had.stamp === stamp && had.map) return had.map; }   // the stamp is given only to a person who may read them, and matches only the same pictures
      const r = await sb.rpc("core_signatures_all"); if (r.error) throw r.error;
      const m = {}; (r.data || []).forEach(x => { m[String(x.email).toLowerCase()] = x.image; });
      if (stamp !== null) { try { sessionStorage.setItem(K, JSON.stringify({ stamp, map: m })); } catch (e) { try { sessionStorage.removeItem(K); } catch (x) {} } }   // no room: just not kept
      return m; })().catch(() => { sigP = null; return {}; })),
    saveSignature: img => sb.rpc("core_signature_save", { p_image: img || "" }).then(r => { sigP = null; if (r.error) throw r.error; }) };
  let sigP = null;
  // a portal hands over its whole bell list: keep a copy for the bell on every page (036), then ring the new ones
  window.AKF_NOTIFY = function (items) {
    if (!me || !Array.isArray(items)) return;
    saveBell(items); ring(items);
  };
  function ring(items) {
    const k = "akf-seen-" + me.id; const seen = store.get(k, null); const first = seen === null; const s = seen || {};
    const fresh = items.filter((n) => n && n.key && !s[n.key]);
    if (!fresh.length) return;
    const now = Date.now(); fresh.forEach((n) => { s[n.key] = now; });
    const keep = Object.entries(s).sort((a, b) => b[1] - a[1]).slice(0, 400); store.set(k, Object.fromEntries(keep));
    if (first) return;                                               // the first visit on this device: no flood of old items
    const ring = fresh.filter((n) => !(n.pushed && document.visibilityState !== "visible"));
    if (ring.length) notifyNow(ring.map((n) => ({ key: n.key, title: String(n.title || "New notification").slice(0, 120), body: String(n.body || "").slice(0, 240),
      url: n.url || (/^#[\w=:%.\-]+$/.test(n.open || "") ? location.href.split("#")[0] + n.open : undefined) })));   // the portal's own item: its page link
  }
  let bellSig = "", bellT = 0;
  function saveBell(items) {
    const cur = here(); if (!cur) return;                              // the main page has no bell list of its own
    const list = items.filter(n => n && n.key).slice(0, 150).map(n => ({ key: String(n.key), title: n.title || "", body: n.body || "", open: n.open || "", at: n.at ? String(n.at) : "", read: !!n.read }));
    const sig = JSON.stringify(list); if (sig === bellSig) return; bellSig = sig;
    clearTimeout(bellT); bellT = setTimeout(() => { sb.rpc("core_bell_save", { p_portal: cur, p_items: list }).then(() => loadInbox()).catch(() => { bellSig = ""; }); }, 1500);
  }

  /* ---------- one bell for every portal (035_all_notifications.sql: core_my_inbox) ----------
     The list is the same on the main page and in every portal; a click opens the portal and the record it is about.
     Items of the portal on screen ring through that portal's own AKF_NOTIFY (same keys), so nothing rings twice. */
  let inbox = [], inboxP = null, myPortals = null, panel = null, inboxLoaded = false;
  // the unread count on the app icon too (installed app on phones and computers)
  document.addEventListener("akf-inbox", (e) => { try { const c = e.detail.count || 0; c ? navigator.setAppBadge && navigator.setAppBadge(c) : navigator.clearAppBadge && navigator.clearAppBadge(); } catch (_) {} });
  const here = () => { const p = location.href.startsWith(BASE) ? location.href.slice(BASE.length).split(/[/?#]/)[0] : ""; return p; };
  // the person's portals, asked once per page (the rail, the bell and the assistant all need them)
  let portalsP = null;
  function portalsOnce() { return portalsP || (portalsP = sb.rpc("core_my_portals").then(r => { if (r.error) throw r.error; return r.data || null; }).catch(() => { portalsP = null; return null; })); }
  async function loadInbox() {
    if (!me) return;
    if (!myPortals) myPortals = await portalsOnce();
    // each portal's own bell list (saved by that portal, 036) plus the live list of steps waiting for me (035)
    const [live, saved, hr, hub, reads, nm] = await Promise.all([sb.rpc("core_my_inbox"), sb.rpc("core_bell_all"), sb.rpc("hr_inbox"), sb.rpc("hub_inbox"), sb.rpc("core_inbox_reads"), sb.rpc("core_notif_mine", { p_seen: !!(panel && panel.isConnected) })]);   // HR keeps its own list (portals/hr.sql)
    if (live.error && saved.error) return;
    inboxLoaded = true;
    if (!hr.error && Array.isArray(hr.data)) live.data = (Array.isArray(live.data) ? live.data : []).concat(hr.data);
    if (!hub.error && Array.isArray(hub.data)) live.data = (Array.isArray(live.data) ? live.data : []).concat(hub.data);   // the Request Hub keeps its own list too (portals/reqhub.sql)
    const has = k => !myPortals || myPortals.some(p => p.key === k), keys = new Set(), all = [];
    (Array.isArray(saved.data) ? saved.data : []).forEach(b => (b.items || []).forEach(n => { if (n && n.key && !keys.has(n.key)) { keys.add(n.key); all.push({ ...n, portal: b.portal, at: n.at || b.at, own: !!n.at }); } }));   // own: the row has its own time (b.at is only when the list was saved)
    (Array.isArray(live.data) ? live.data : []).forEach(n => { if (n && n.key && !keys.has(n.key)) { keys.add(n.key); all.push(n); } });
    const rd = store.get("akf-inread-" + me.id, {}), seen = new Map(), lowLive = all.some(n => /^low\|/.test(n.key));
    if (!reads.error && Array.isArray(reads.data)) reads.data.forEach(k => { rd[k] = rd[k] || 1; });   // read on another device (071)
    inbox = [];
    all.filter(n => has(n.portal)).forEach(n => {
      if (lowLive && /below minimum stock/.test(n.title || "")) return;          // the live "need restocking" item replaces the portal's copy
      const rec = /^#(track|task|req)=/.test(n.open || "") ? n.portal + n.open + "|" + kindOf(n) : "";
      const x = { ...n, read: !!(n.read || rd[n.key]) };
      if (rec && seen.has(rec)) { const y = seen.get(rec); y.read = y.read && x.read; y.keys.push(n.key); return; }
      x.keys = [n.key]; if (rec) seen.set(rec, x); inbox.push(x);
    });
    // newest first, whatever portal or kind it is (asked 2026-11-11); items without a time go last
    const ts = n => Date.parse(n.at) || 0; inbox.sort((x, y) => ts(y) - ts(x));
    // the database's record (072): due time and escalation of my steps, and the steps escalated to me. Bell open = seen.
    srv = new Map(); const rec = !nm.error && nm.data || {};
    (rec.mine || []).forEach(x => srv.set(x.k, x));
    (rec.up || []).forEach(u => { if (has(u.portal)) inbox.push({ key: u.k, keys: [u.k], up: true, read: !!rd[u.k], portal: u.portal, owner: u.owner, due: u.due, at: u.at, title: "Escalated: follow up · " + u.ref, body: "Waiting for " + u.owner, open: "#track=" + u.ref }); });
    inbox.forEach(n => { n.f = facts(n); });
    const cur = here();
    // pushed: the server sends these to this device itself (071), so a page in the background does not ring them twice
    ring(inbox.filter(n => n.portal !== cur && !n.read && !n.up).map(n => ({ key: n.key, title: n.title, body: n.body, url: linkOf(n), pushed: saved && /^(td|hub|my\|hub)\|/.test(n.key) })));
    tell();
    if (panel && panel.isConnected) drawPanel();
  }

  /* ---------- Smart Notification Standard, phase 1 (docs/superpowers/specs/2026-12-09-smart-notification-standard.md) ----------
     Every row gets a tab, a type, a due time and a state, so the bell can sort by due time and group the same work.
     shortcut: type, time limit and due time are worked out here from the row's key, in clock hours; phase 2 moves them
     into the database (SLA table, working hours, escalation). */
  const pkDay = t => new Date(t + 5 * 36e5).toISOString().slice(0, 10), pkAt = (d, h) => Date.parse(d + "T" + h + ":00:00+05:00");   // Pakistan time, no summer time
  // [key pattern, type, hours allowed, name of one, button]
  const KINDS = [[/^fc\|/, "checklist", 0, "daily checklist", "Open to check"], [/^(fr\||td\|fleet\|)/, "fleet", 24, "vehicle request", "Open to approve"],
    [/^hr\|/, "hr", 24, "HR approval", "Open to approve"], [/^(tov|tdt|tnew)\|/, "task", 72, "task", "Open task"], [/^(trv|tap)\|/, "review", 72, "task review", "Open to review"],
    [/^td\|/, "", 48, "approval", "Open to approve"]];
  function facts(n) {
    const now = Date.now(), k = String(n.key || ""), K = KINDS.find(x => x[0].test(k)) || [0, "", 48, "item", "Open"];
    const t = n.own === false ? 0 : Date.parse(n.at) || 0, pn = (myPortals && (myPortals.find(p => p.key === n.portal) || {}).name) || n.portal || "";
    const esc = /^(\d+)h escalation/.exec(n.title || ""), w = esc && /^Waiting for (.+?) for (\d+)h/.exec(n.body || "");
    const f = { tab: n.mine || esc ? "wait" : kindOf(n) === "act" ? "act" : "info", type: (K[1] || "p") + "|" + (n.portal || ""), one: K[1] ? K[3] : (pn + " " + K[3]).trim(), btn: K[4],
      esc: !!esc, since: /^(tov|tdt)\|/.test(k) ? 0 : t, owner: n.mine ? String(n.body || "").replace(/^(Pending |Waiting for: )/, "") : w ? w[1] : "" };
    if (w) { f.since = now - w[2] * 36e5; f.due = f.since + esc[1] * 36e5; }
    else if (f.tab === "act") f.due = K[1] === "checklist" ? pkAt(/^\d{4}-\d\d-\d\d$/.test(n.body || "") ? n.body : pkDay(t || now), 18)
      : /^tov\|/.test(k) && t ? t : t && !/^tdt\|/.test(k) ? t + K[2] * 36e5 : (f.allDay = true, pkAt(pkDay(now), 23) + 3599e3);   // no time of its own, or a task due today: by the end of today
    const sv = srv.get(k) || srv.get(k.replace(/\|$/, ""));
    if (n.up) Object.assign(f, { owner: n.owner, type: "up|" + n.portal, one: ("escalated " + pn + " step").replace("  ", " "), btn: "View", esc: true, since: t, due: Date.parse(n.due) || now });
    else if (sv && f.tab === "act") { f.due = Date.parse(sv.due) || f.due; f.allDay = false; f.esc = sv.esc > 0; }
    // a daily checklist nobody checked for more than 7 days is "missed": it is news, not work that keeps the bell red for ever
    if (K[1] === "checklist" && f.due && f.due < now - 7 * 864e5) { f.tab = "info"; f.missed = true; }
    f.state = f.tab === "info" ? "info" : !f.due ? "ok" : f.due < now ? "late" : pkDay(f.due) === pkDay(now) ? "today" : "ok";
    return f;
  }
  const span = ms => { const h = Math.floor(ms / 36e5), d = Math.floor(h / 24); return d ? d + (d > 1 ? " days" : " day") + (h % 24 ? " " + h % 24 + " h" : "") : h ? h + " h" : Math.max(1, Math.round(ms / 6e4)) + " min"; };
  const dueText = f => !f.due ? "" : f.state === "late" ? "Overdue by " + span(Date.now() - f.due)
    : f.state === "today" ? "Due today" + (f.allDay ? "" : " " + new Date(f.due).toLocaleTimeString("en-US", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit" }))
    : "Due " + new Date(f.due).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", weekday: "short", day: "numeric", month: "short" });
  // the bell number is "my action" only; overdue and escalated ride along for the strip
  function counts() { const a = inbox.filter(n => n.f && n.f.tab === "act"), late = a.filter(n => n.f.state === "late").length;
    // count: not opened yet (the bell's red number, it drops when an item is opened); pending: everything still to do
    return { count: a.filter(n => !n.read).length, pending: a.length, overdue: late, today: late + a.filter(n => n.f.state === "today").length, escalated: inbox.filter(n => n.f && n.f.esc).length }; }
  let strip = null, srv = new Map();
  function tell() {
    const c = counts(); document.dispatchEvent(new CustomEvent("akf-inbox", { detail: c }));
    // "My pending today 3 · Overdue 1 · Escalated 0" beside the bell, on the main page and in every portal; red while anything is overdue
    const bell = document.querySelector(".jz-ts-bell, .jz-bell, #bell-btn"); if (!bell || !me) { if (strip) strip.remove(); return; }
    addCss(); if (!strip) { strip = el("button", "akd-strip"); strip.type = "button"; strip.onclick = () => openInbox(document.querySelector(".jz-ts-bell, .jz-bell, #bell-btn")); }
    strip.className = "akd-strip" + (c.overdue ? " late" : ""); strip.replaceChildren(el("span", "", "My pending today "), el("b", "", String(c.today)), el("span", "", " · Overdue "), el("b", "", String(c.overdue)), el("span", "", " · Escalated "), el("b", "", String(c.escalated)));
    strip.setAttribute("aria-label", `My pending today ${c.today}, overdue ${c.overdue}, escalated ${c.escalated}. Open notifications`);
    if (strip.nextElementSibling !== bell) bell.before(strip);
  }
  // "Waiting for others": the requests I raised that are still on their way (013 core_my_today "mine"), asked when the bell opens
  let mine = [], mineFor = "", mineAt = 0;
  function loadMine() {
    const id = me && me.id; if (!id) return;
    if (mineFor === id && Date.now() - mineAt < 12e4) return; mineAt = Date.now();   // a heavy question: at most once in 2 minutes
    sb.rpc("core_my_today").then(r => { if (r.error || !me || me.id !== id) return; mineFor = id;
      mine = ((r.data && r.data.mine) || []).filter(m => m && m.ref && !m.back).map(m => { const n = { key: "mine|" + m.portal + "|" + m.ref, mine: true, portal: m.portal, title: String(m.title || "").includes(m.ref) ? m.title : [m.ref, m.title].filter(Boolean).join(" · "), body: m.sub || "", at: m.since, open: "#track=" + m.ref, read: true }; n.f = facts(n); return n; });
      if (panel && panel.isConnected) drawPanel(); }).catch(() => {});
  }
  // only links inside this site: the portal's own address from core_my_portals, plus the record's page link
  function linkOf(n) {
    const p = myPortals && myPortals.find(x => x.key === n.portal);
    try { const u = new URL(p ? p.url : n.portal + "/", BASE); if (u.origin !== location.origin) return BASE;
      const h = String(n.open || ""); return u.href.split("#")[0] + (/^#[\w=:%.\-]*$/.test(h) ? h : ""); } catch (_) { return BASE; }
  }
  // news about my own work vs things only I can move forward
  function kindOf(n) { if (/^Sent back/i.test(n.title || "")) return "act";   // back with me to correct
    return /^(my|tout|tcm|trq|tdn|x|tev|thd|tself|tevco)\||^hr\|(done|grant|notice|off|slip)\|/.test(n.key || "") ? "news" : "act"; }   // reminders and "for your information" items are news, not work waiting for you
  function markRead(list) {
    const rd = store.get("akf-inread-" + me.id, {}), t = Date.now(); list.forEach(n => (n.keys || [n.key]).forEach(k => { rd[k] = t; }));
    store.set("akf-inread-" + me.id, Object.fromEntries(Object.entries(rd).sort((a, b) => b[1] - a[1]).slice(0, 600)));
    const keys = list.flatMap(n => n.keys || [n.key]).filter(Boolean).slice(0, 300);   // the same on every device of this person (071)
    if (keys.length) sb.rpc("core_inbox_mark", { p_keys: keys }).then(() => {}, () => {});
  }
  function go(n) {
    markRead([n]); n.read = true; tell();   // opened: the bell number drops now; the item stays until it is done
    const url = linkOf(n), same = url.split("#")[0] === location.href.split("#")[0];
    closePanel();
    // Tasks opens #task= on the spot; the other portals read the link when the page loads
    if (same) { location.hash = url.split("#")[1] || ""; if (!/#task=/.test(url)) location.reload(); } else location.href = url;
  }
  function closePanel() { if (panel) { panel.remove(); panel = null; } removeEventListener("keydown", panelKeys, true); document.removeEventListener("pointerdown", panelOut, true); }
  function panelKeys(e) { if (e.key === "Escape") { e.preventDefault(); const b = panel && panel._back; closePanel(); if (b && b.focus) b.focus(); } }
  function panelOut(e) { if (panel && !panel.contains(e.target) && !(panel._back && panel._back.contains(e.target))) closePanel(); }
  const ago = s => { const m = Math.round((Date.now() - Date.parse(s)) / 6e4); if (!isFinite(m)) return ""; if (m < 1) return "now"; if (m < 60) return m + " min"; const h = Math.round(m / 60); return h < 24 ? h + " h" : Math.round(h / 24) + " d"; };
  let tab = "act"; const openG = new Set();
  function card(n, small) {
    const f = n.f, c = el("div", (small ? "akd-s " : "akd-c ") + f.state + (n.read && f.tab !== "wait" ? " read" : "")), now = Date.now();
    const when = n.at && ago(n.at) ? (ago(n.at) === "now" ? "Just now" : ago(n.at) + " ago") : "";
    const meta = f.tab === "info" ? [f.missed ? "Missed · not checked" : "", when] : [n.read && f.tab === "act" && !n.up ? "Opened · still pending" : "", small ? "" : "Owner: " + (f.owner || "You"), dueText(f), f.since ? "Pending for " + span(now - f.since) : "", f.esc && f.tab === "act" && !n.up ? "Escalated" : ""];
    const b = el("button", "akd-btn" + (f.tab === "act" && !small ? "" : " ghost"), f.tab === "act" && !small ? f.btn : "View"); b.type = "button"; b.onclick = () => go(n);
    const t = el("div", "akd-t"); t.append(el("b", "", small ? String(n.title || "").split(" · ").pop() : n.title || "Notification"), n.body ? el("span", "akd-in-b", n.body) : "", el("span", "akd-m", meta.filter(Boolean).join(" · ")));
    c.append(t, b); return c;
  }
  function drawPanel() {
    const list = el("div", "akd-in-list"), all = inbox.concat(mineFor === (me && me.id) ? mine : []), of = t => all.filter(n => n.f && n.f.tab === t), c = counts();
    const rows = of(tab), unread = tab === "info" ? rows.filter(n => !n.read) : [];
    if (tab !== "info") rows.sort((x, y) => (tab === "act" ? !!x.read - !!y.read : 0) || (x.f.due || 9e15) - (y.f.due || 9e15) || (x.f.since || 9e15) - (y.f.since || 9e15));   // by due time, overdue on top
    if (!rows.length) list.append(el("p", "akd-in-empty", !inboxLoaded ? "Loading your notifications…" : tab === "act" ? "All clear. Nothing is waiting for you." : tab === "wait" ? "Nothing you raised is waiting for someone else." : "No news."));
    // same type + same due day = one card with a count (My action only)
    const groups = new Map(); if (tab === "act") rows.forEach(n => { const k = n.f.type + "|" + pkDay(n.f.due) + (n.read ? "|r" : ""); groups.set(k, (groups.get(k) || []).concat(n)); });
    const done = new Set(); let shown = 0;
    rows.forEach(n => {
      if (shown >= 50) return;
      const k = n.f.type + "|" + pkDay(n.f.due || 0) + (n.read ? "|r" : ""), g = groups.get(k);
      if (!g || g.length < 2) { list.append(card(n)); shown++; return; }
      if (done.has(k)) return; done.add(k); shown++;
      const late = g.filter(x => x.f.state === "late").length, open = openG.has(k), box = el("div", "akd-c akd-g " + g[0].f.state + (n.read ? " read" : "")), t = el("div", "akd-t");
      t.append(el("b", "", g.length + " " + n.f.one + "s pending"), el("span", "akd-m", [n.read ? "Opened · still pending" : "", "Owner: You", dueText(g[0].f), late && late < g.length ? late + " overdue" : ""].filter(Boolean).join(" · ")));
      const x = el("button", "akd-btn", open ? "Collapse" : "Expand"); x.type = "button"; x.setAttribute("aria-expanded", String(open)); x.onclick = () => { open ? openG.delete(k) : openG.add(k); drawPanel(); };
      box.append(t, x); if (open) { const sub = el("div", "akd-sub"); g.forEach(i => sub.append(card(i, true))); box.append(sub); }
      list.append(box);
    });
    if (rows.length > 50) list.append(el("p", "akd-in-more", "More are waiting. Open the portal to see them all."));
    const head = el("div", "akd-in-h"); head.append(el("b", "", c.overdue + " overdue · " + (c.today - c.overdue) + " due today · " + of("wait").length + " waiting for others"));
    if (unread.length) { const m = el("button", "akd-in-on", "Mark all as read"); m.type = "button"; m.onclick = () => { markRead(unread); unread.forEach(n => { n.read = true; }); drawPanel(); }; head.append(m); }
    if (!("Notification" in window) || Notification.permission !== "granted") { const t = el("button", "akd-in-on", "🔕 Turn on alerts"); t.type = "button"; t.onclick = () => turnOn(); head.append(t); }
    const tabs = el("div", "akd-tabs"); tabs.setAttribute("role", "tablist");
    [["act", "My action"], ["wait", "Waiting for others"], ["info", "Info"]].forEach(([k, name]) => {
      const b = el("button", "akd-tab" + (tab === k ? " on" : ""), name), n = k === "wait" ? of(k).length : of(k).filter(x => !x.read).length || (k === "act" ? of(k).length : 0), red = k === "act" && of(k).some(x => !x.read); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(tab === k));
      if (n) b.append(el("span", red ? "akd-in-n" : "akd-in-n0", String(n)));   // only "My action" carries the red number
      b.onclick = () => { tab = k; drawPanel(); }; tabs.append(b);
    });
    panel.replaceChildren(head, tabs, list);
  }
  function openInbox(anchor) {
    if (panel) { closePanel(); return; }
    addCss(); panel = el("div", "akd-in"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "All notifications from every portal"); panel._back = anchor;
    const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
    const nb = document.querySelector(".akd-nb");   // the "notifications are blocked" bar must not cover the summary line
    panel.style.top = Math.round(Math.max(r ? r.bottom : 62, nb ? nb.getBoundingClientRect().bottom : 0) + 8) + "px";
    panel.tabIndex = -1; document.body.append(panel); drawPanel(); panel.focus({ preventScroll: true });   // keyboard and screen readers land inside the list
    addEventListener("keydown", panelKeys, true); document.addEventListener("pointerdown", panelOut, true);
    loadInbox().catch(() => {}); loadMine();
  }
  window.AKF_DESK.inbox = () => inbox;
  window.AKF_DESK.counts = counts;   // { count: my action, overdue, today, escalated }
  window.AKF_DESK.strip = () => { if (me) tell(); };   // a page that redraws its top bar asks for the strip again
  window.AKF_DESK.openInbox = openInbox;

  /* ---------- the sticky note ---------- */
  const CSS = `
.akd-in{position:fixed;right:16px;z-index:2147482500;width:min(420px,calc(100vw - 32px));max-height:min(70vh,640px);display:flex;flex-direction:column;background:#fff;color:#1d2433;border-radius:14px;box-shadow:0 20px 50px -16px rgba(15,23,42,.45);font:14px/1.4 Manrope,"Segoe UI",system-ui,sans-serif;overflow:hidden}
.akd-in:focus{outline:none}.akd-in-h{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #E6EAF0}.akd-in-h b{flex:1}
.akd-in-on{border:1px solid #D9C35A;background:#FFF8D6;border-radius:99px;padding:4px 10px;cursor:pointer;font:inherit;font-size:12px;font-weight:600}
.akd-in-list{overflow:auto;padding:6px}
.akd-in-row{display:grid;gap:2px;width:100%;text-align:left;border:0;background:none;padding:10px;border-radius:10px;cursor:pointer;font:inherit;color:inherit}
.akd-in-row:hover,.akd-in-row:focus-visible{background:#EEF4FC;outline:none}.akd-in-row:focus-visible{box-shadow:inset 0 0 0 2px #0B51A7}
.akd-in-p{font-size:11.5px;font-weight:700;color:#0B51A7}
.akd-in-b{color:#4a5568;font-size:13px}.akd-in-row small{color:#5b6475;font-size:11.5px}
.akd-in-empty{padding:18px;color:#4a5568;text-align:center}
.akd-in-g{display:flex;align-items:center;gap:8px;width:100%;border:0;background:#F1F5FA;border-radius:8px;padding:8px 10px;margin:8px 0 2px;font:inherit;color:#0B3D75;text-align:left}.akd-in-g b{flex:1}
.akd-in-n{background:#D23B3B;color:#fff;border-radius:99px;padding:1px 8px;font-size:12px;font-weight:700}.akd-in-n0{color:#5b6475;font-size:12px}
.akd-in-row.read b{font-weight:600;color:#5b6475}
.akd-tabs{display:flex;border-bottom:1px solid rgba(128,128,128,.25)}.akd-tab{flex:1;border:0;border-bottom:3px solid transparent;background:none;padding:9px 4px;font:inherit;font-size:13px;font-weight:700;color:inherit;opacity:.75;cursor:pointer}
.akd-tab.on{opacity:1;border-bottom-color:#F59323}.akd-tab:focus-visible,.akd-btn:focus-visible,.akd-strip:focus-visible{outline:2px solid #F59323;outline-offset:1px}.akd-tab span{margin-left:5px}
.akd-c,.akd-s{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 4px;padding:10px 10px 10px 12px;border:1px solid rgba(128,128,128,.25);border-left:5px solid #9AA5B5;border-radius:10px}
.akd-s{margin:4px 0;padding:7px 8px 7px 10px}.akd-sub{flex-basis:100%}.akd-t{flex:1;min-width:0;display:grid;gap:2px}.akd-t b{overflow-wrap:anywhere}.akd-m{font-size:12.5px;font-weight:600;opacity:.85}
.akd-c.late,.akd-s.late{border-left-color:#D23B3B}.akd-c.today,.akd-s.today{border-left-color:#E0A800}.akd-c.ok,.akd-s.ok{border-left-color:#1E9E61}.late>.akd-t>.akd-m{color:#D23B3B;opacity:1}
.akd-c.read b,.akd-s.read b{font-weight:600;opacity:.75}.akd-c.read,.akd-s.read{background:rgba(128,128,128,.08)}
.akd-btn{flex:none;border:1px solid #0060AE;background:#0060AE;color:#fff;border-radius:8px;padding:7px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.akd-btn.ghost{background:none;color:inherit;border-color:rgba(128,128,128,.5)}
.akd-strip{flex:none;border:1px solid rgba(128,128,128,.4);background:rgba(255,255,255,.12);color:inherit;border-radius:99px;padding:5px 12px;margin:0 6px;font:600 12.5px/1.3 Manrope,"Segoe UI",system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.akd-strip.late{background:#D23B3B;border-color:#D23B3B;color:#fff}
@media (max-width:820px){.akd-strip span{display:none}.akd-strip b+span+b::before,.akd-strip b+span+b+span+b::before{content:" · "}}.akd-in-more{margin:2px 10px 6px;font-size:12px;color:#5b6475}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .akd-in{background:#162033;color:#E8EDF5}:root:not([data-theme="light"]) .akd-in-h{border-color:#2A3650}:root:not([data-theme="light"]) .akd-in-row:hover{background:#20304A}:root:not([data-theme="light"]) .akd-in-b,:root:not([data-theme="light"]) .akd-in-row small,:root:not([data-theme="light"]) .akd-in-empty{color:#B7C2D3}:root:not([data-theme="light"]) .akd-in-p{color:#7FB2F0}:root:not([data-theme="light"]) .akd-in-g{background:#20304A;color:#CFE0F7}}
:root[data-theme="dark"] .akd-in{background:#162033;color:#E8EDF5}:root[data-theme="dark"] .akd-in-h{border-color:#2A3650}:root[data-theme="dark"] .akd-in-row:hover{background:#20304A}:root[data-theme="dark"] .akd-in-b,:root[data-theme="dark"] .akd-in-row small,:root[data-theme="dark"] .akd-in-empty{color:#B7C2D3}:root[data-theme="dark"] .akd-in-p{color:#7FB2F0}:root[data-theme="dark"] .akd-in-g{background:#20304A;color:#CFE0F7}
.akd-help{max-width:min(440px,calc(100vw - 32px));border:0;border-radius:14px;padding:20px 22px;font:14px/1.5 Manrope,"Segoe UI",system-ui,sans-serif;color:#1d2433;background:#fff;box-shadow:0 20px 50px -20px rgba(0,0,0,.5)}
.akd-help::backdrop{background:rgba(15,23,42,.45)}
.akd-pops{position:fixed;right:16px;bottom:96px;z-index:2147482000;display:grid;gap:8px;width:min(340px,calc(100vw - 32px))}
.akd-pop{position:relative;display:grid;gap:3px;padding:12px 34px 12px 14px;border-radius:12px;background:#fff;color:#1d2433;border-left:4px solid #0b5cad;box-shadow:0 12px 32px rgba(15,23,42,.22);font:14px/1.4 Manrope,"Segoe UI",system-ui,sans-serif}
.akd-pop span{color:#4a5568;font-size:13px}
.akd-pop.go{cursor:pointer}.akd-pop.go:focus-visible{outline:2px solid #0b5cad}
@media (max-width:640px){.akd-pops{top:10px;bottom:auto;left:12px;right:12px;width:auto}.akd-pop-x{font-size:26px;padding:4px 8px}}
.akd-pop-x{position:absolute;top:6px;right:8px;border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:#5b6475}
.akd-gate::backdrop{background:rgba(4,20,40,.82);backdrop-filter:blur(3px)}
.akd-gate h2{color:#B42318}
.akd-nb{position:sticky;top:0;z-index:2147483000;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:8px 12px;background:#FFF4E5;color:#7A3E00;border-bottom:1px solid #F5C98A;font:600 13.5px/1.35 Manrope,"Segoe UI",system-ui,sans-serif}
.akd-nb-t{flex:1 1 220px;text-align:center}.akd-nb button{border:0;border-radius:99px;padding:6px 14px;font:inherit;cursor:pointer;min-height:32px}
.akd-nb-on{background:#0B51A7;color:#fff}.akd-nb-x{background:transparent;color:#7A3E00;text-decoration:underline}
.akd-help-row{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}.akd-help .akd-help-2{background:transparent;color:#0B51A7;border:1px solid #C9D6EA}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .akd-nb{background:#3A2A12;color:#FFD9A3;border-color:#6B4A1C}:root:not([data-theme="light"]) .akd-nb-x{color:#FFD9A3}}
:root[data-theme="dark"] .akd-nb{background:#3A2A12;color:#FFD9A3;border-color:#6B4A1C}:root[data-theme="dark"] .akd-nb-x{color:#FFD9A3}
.akd-bar{position:sticky;top:0;z-index:2147483000;background:#B42318;color:#fff;padding:8px 14px;font:600 14px/1.4 Manrope,"Segoe UI",system-ui,sans-serif;text-align:center}
.akd-help h2{margin:0 0 8px;font-size:17px}.akd-help ol{margin:8px 0;padding-left:20px}.akd-help li{margin:4px 0}.akd-help .akd-help-n{color:#5b6475;font-size:13px}
.akd-help button{float:right;margin-top:6px;border:0;border-radius:8px;background:#0b5cad;color:#fff;font:600 14px Manrope,"Segoe UI",system-ui,sans-serif;padding:9px 22px;cursor:pointer}
.akd{position:fixed;left:16px;bottom:16px;z-index:7990;width:min(320px,calc(100vw - 32px));font:13px/1.4 Manrope,"Segoe UI",system-ui,sans-serif;color:#3B3208}
.akd-card{background:var(--n1);border:1px solid var(--n3);border-radius:14px;box-shadow:0 14px 34px -14px rgba(60,50,0,.45);overflow:hidden;transform:rotate(-.6deg)}
.akd-head{display:flex;align-items:center;gap:6px;padding:9px 10px 7px 12px;background:var(--n2);cursor:grab;user-select:none;touch-action:none}
.akd.drag .akd-head{cursor:grabbing} .akd.drag .akd-card{transform:none;box-shadow:0 22px 44px -14px rgba(0,0,0,.45)}
.akd-head b{flex:1;font-size:13.5px} .akd-head{gap:8px} .akd-head button{border:0;background:rgba(255,255,255,.55);border-radius:8px;min-width:32px;height:32px;cursor:pointer;font-size:14px;color:#5B4B00}
.akd-head button:focus-visible,.akd a:focus-visible,.akd-bell:focus-visible{outline:2px solid #0B51A7;outline-offset:1px}
.akd-body{max-height:min(46vh,380px);overflow:auto;padding:4px 12px 10px}
.akd h4{margin:10px 0 4px;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;color:#7A6400;display:flex;justify-content:space-between}
.akd ul{list-style:none;margin:0;padding:0} .akd li{padding:4px 0;border-bottom:1px dashed var(--n3)}
.akd li a{color:inherit;text-decoration:none;display:block} .akd li a:hover{text-decoration:underline}
.akd .akd-due{font-size:11px;color:#8A7A2A} .akd .akd-late{color:#C0392B;font-weight:700}
.akd .akd-none{color:#8A7A2A;font-size:12px;padding:2px 0}
.akd-foot{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:8px 12px;border-top:1px solid var(--n3);background:var(--n2)}
.akd-week{margin:8px 0 2px} .akd-wh{display:flex;justify-content:space-between;align-items:baseline;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;color:#7A6400;font-weight:700}
.akd-wv{text-transform:none;letter-spacing:0;color:#3B3208;font-weight:800;font-variant-numeric:tabular-nums;transition:opacity .2s}
.akd-wbars{display:flex;align-items:flex-end;gap:6px;height:58px;margin-top:6px}
.akd-wc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.akd-wc i{display:block;width:min(14px,70%);min-height:3px;border-radius:99px;background:rgba(59,50,8,.22);transition:background .3s ease-out,transform .3s ease-out;transform-origin:50% 100%}
.akd-wc span{font-size:10px;color:#8A7A2A;margin-top:3px} .akd-wc.today span{font-weight:800;color:#3B3208}
.akd-wbars.hov .akd-wc i{background:rgba(59,50,8,.1)} .akd-wbars.hov .akd-wc.nb i{background:rgba(59,50,8,.3)}
.akd-wbars.hov .akd-wc.on i{background:#3B3208;transform:scaleX(1.15)} .akd-wbars.hov .akd-wc.on span{color:#3B3208;font-weight:800}
.akd-cols{display:flex;gap:6px;align-items:center;padding:8px 0 2px;font-size:11.5px;color:#7A6400}
.akd-cols button{width:20px;height:20px;border-radius:50%;border:1px solid rgba(0,0,0,.18);cursor:pointer;padding:0}
.akd-cols button.on{outline:2px solid #3B3208;outline-offset:1px}
.akd-foot a{color:#0B51A7;font-weight:700;text-decoration:none}
.akd-bell{border:1px solid #D9C35A;background:#fff;border-radius:99px;padding:4px 10px;cursor:pointer;font-family:inherit;font-weight:600;font-size:12px;color:#3B3208}
.akd-bell.on{background:#DDF5E3;border-color:#8CCB9E}
.akd.min .akd-body,.akd.min .akd-foot{display:none} .akd.min{width:auto} .akd.min .akd-card{transform:none}
@media (max-width:720px){.akd{bottom:78px;left:10px}}
@media (min-width:821px){html[data-jz-page="hub"] .akd{left:96px}}   /* main page: clear of the left rail */
@media print{.akd{display:none}}`;
  let root = null, data = null, folded = true;   // hidden as a small pinned button until the person opens it
  // note colours [paper, header, lines]; the choice and the place on screen are remembered on this device
  const PAL = { yellow: ["#FFF6BF", "#FCEB8C", "#EAD97A"], green: ["#E3F6E8", "#C2EACF", "#9FD8B1"], blue: ["#E3EEFF", "#C9DDFF", "#9DBDF0"],
                pink: ["#FDE6EE", "#F9C9DA", "#EBA1BB"], purple: ["#EFE8FF", "#DCCEFF", "#BBA6F0"], white: ["#FFFFFF", "#EEF1F6", "#D5DBE6"] };
  let color = PAL[store.get("akf-note-color", "yellow")] ? store.get("akf-note-color", "yellow") : "yellow";
  let pos = store.get("akf-note-pos", null), moved = false;                // { x, y } from the top-left corner, or null = the corner
  function place() {                                                       // keep the whole header on screen, also after the window shrinks
    if (!root) return;
    if (!pos) { root.style.left = root.style.top = root.style.bottom = ""; return; }
    const w = root.offsetWidth, h = root.querySelector(".akd-head") ? root.querySelector(".akd-head").offsetHeight : 40;
    const x = Math.max(4, Math.min(pos.x, innerWidth - w - 4)), y = Math.max(4, Math.min(pos.y, innerHeight - h - 4));
    root.style.left = x + "px"; root.style.top = y + "px"; root.style.bottom = "auto";
  }
  addEventListener("resize", place);
  function drag(head) {
    head.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("button")) return;
      const r = root.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, x0 = e.clientX, y0 = e.clientY;
      moved = false; head.setPointerCapture(e.pointerId);
      const mv = (ev) => {
        if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;   // a short tap still opens / folds the note
        moved = true; root.classList.add("drag"); pos = { x: ev.clientX - dx, y: ev.clientY - dy }; place();
      };
      const up = () => { head.removeEventListener("pointermove", mv); root.classList.remove("drag"); if (moved) store.set("akf-note-pos", pos); };
      head.addEventListener("pointermove", mv); head.addEventListener("pointerup", up, { once: true }); head.addEventListener("pointercancel", up, { once: true });
    });
    head.addEventListener("dblclick", () => { pos = null; store.set("akf-note-pos", null); place(); });   // back to the corner
  }
  const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const fmt = (d) => { if (!d) return ""; const t = new Date(d + "T12:00:00"); return isNaN(t) ? d : t.toLocaleDateString(undefined, { day: "numeric", month: "short" }); };

  function section(title, rows, empty) {
    const box = document.createDocumentFragment();
    const h = el("h4"); h.append(el("span", "", title), el("span", "", String(rows.length))); box.append(h);
    if (!rows.length) { box.append(el("div", "akd-none", empty)); return box; }
    const ul = el("ul");
    rows.slice(0, 6).forEach((r) => {
      const li = el("li"); const a = el("a"); a.href = BASE + "tasks/#task=" + encodeURIComponent(r.open);
      a.append(el("span", "", r.text));
      // handed in for review: it waits on the reviewer, so it is not overdue for the person who did it
      if (r.due) { const late = !r.wait && r.due < today(); a.append(el("div", "akd-due" + (late ? " akd-late" : ""), (r.wait ? "Handed in · due " : late ? "Overdue · " : "Due ") + fmt(r.due))); }
      li.append(a); ul.append(li);
    });
    if (rows.length > 6) { const li = el("li"); const a = el("a", "", `+ ${rows.length - 6} more in Tasks`); a.href = BASE + "tasks/"; li.append(a); ul.append(li); }
    box.append(ul); return box;
  }
  // "My week": tasks I finished on each of the last 7 days; point at a day to see its number
  function week(days) {
    const box = el("div", "akd-week"), total = days.reduce((s, d) => s + d.n, 0), max = Math.max(1, ...days.map((d) => d.n));
    const sum = `${total} done this week`, wv = el("span", "akd-wv", sum);
    const hd = el("div", "akd-wh"); hd.append(el("span", "", "My week"), wv);
    const bars = el("div", "akd-wbars"); bars.setAttribute("role", "img");
    bars.setAttribute("aria-label", "Tasks done: " + days.map((d) => `${d.name} ${d.n}`).join(", "));
    const cols = days.map((d, i) => {
      const c = el("div", "akd-wc" + (i === days.length - 1 ? " today" : "")); const b = el("i"); b.style.height = Math.max(3, Math.round(d.n / max * 40)) + "px";
      c.append(b, el("span", "", d.name.charAt(0)));
      c.addEventListener("pointerenter", () => { bars.classList.add("hov"); cols.forEach((x, j) => { x.classList.toggle("on", j === i); x.classList.toggle("nb", Math.abs(j - i) === 1); });
        wv.textContent = `${d.n} done · ${d.name}`; });
      return c;
    });
    bars.addEventListener("pointerleave", () => { bars.classList.remove("hov"); cols.forEach((x) => x.classList.remove("on", "nb")); wv.textContent = sum; });
    bars.append(...cols); box.append(hd, bars); return box;
  }
  function bellLabel() {
    if (!("Notification" in window) && !isIOS) return null;
    if ("Notification" in window && Notification.permission === "denied") return ["🔕 Notifications blocked: how to allow", false];
    return ("Notification" in window && Notification.permission === "granted") ? ["🔔 Notifications on", true] : ["🔕 Turn on notifications", false];
  }
  function paint() {
    if (!me) { if (root) root.remove(); root = null; return; }
    if (document.documentElement.dataset.desk === "off") return;   // a page may opt out with data-desk="off"; bell and push keep running
    if (!root) {
      addCss();
      root = el("aside", "akd"); root.setAttribute("aria-label", "My sticky note"); document.body.appendChild(root);
    }
    root.classList.toggle("min", folded);
    PAL[color].forEach((c, i) => root.style.setProperty("--n" + (i + 1), c));
    const card = el("div", "akd-card");
    const head = el("div", "akd-head"); head.title = (folded ? "Open my note" : "Fold the note") + " · drag to move · double-click to put it back in the corner";
    const open = data ? data.plan.length + data.todo.length + data.notes.length + data.assigned.length : 0;
    head.append(el("b", "", folded ? `📌 My note · ${open}` : "📌 My note"));
    const tog = el("button", "", folded ? "▴" : "▾"); tog.type = "button"; tog.setAttribute("aria-label", folded ? "Open my note" : "Fold my note");
    // keyboard: arrow keys on the fold button move the note
    tog.onkeydown = (e) => { const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (!d) return; e.preventDefault();
      const r = root.getBoundingClientRect(); pos = { x: r.left + d[0], y: r.top + d[1] }; place(); store.set("akf-note-pos", pos); };
    const off = bellLabel();   // folded note: still show "turn on" until this device has notifications
    if (folded && off && !off[1]) { const b = el("button", "akd-bell", "Notification" in window && Notification.permission === "denied" ? "🔕 Blocked" : "🔕 Turn on"); b.type = "button"; b.title = "Get notifications with sound on this device"; b.onclick = (e) => { e.stopPropagation(); turnOn(); }; head.append(b); }
    head.append(tog); head.onclick = () => { if (moved) { moved = false; return; } folded = !folded; paint(); };
    drag(head);
    const body = el("div", "akd-body");
    if (!data) body.append(el("div", "akd-none", "Loading…"));
    else if (!data.pid) body.append(el("div", "akd-none", "Your tasks appear here once you are added to Tasks & Events."));
    else {
      body.append(week(data.week));
      body.append(section("Today's plan", data.plan, "Nothing planned for today."));
      body.append(section("My to-do", data.todo, "No to-dos. Add them in Tasks → To-Do & Notes."));
      if (data.notes.length) body.append(section("My sticky notes", data.notes, ""));
      body.append(section("Assigned to me", data.assigned, "No open tasks from others."));
    }
    const cols = el("div", "akd-cols"); cols.append(el("span", "", "Colour"));
    Object.keys(PAL).forEach((k) => { const b = el("button", color === k ? "on" : ""); b.type = "button"; b.style.background = PAL[k][1];
      b.setAttribute("aria-label", k + " note"); b.setAttribute("aria-pressed", String(color === k));
      b.onclick = () => { color = k; store.set("akf-note-color", k); paint(); }; cols.append(b); });
    body.append(cols);
    const foot = el("div", "akd-foot"); const go = el("a", "", "Open Tasks →"); go.href = BASE + "tasks/"; foot.append(go);
    const bl = bellLabel();
    if (bl) { const b = el("button", "akd-bell" + (bl[1] ? " on" : ""), bl[0]); b.type = "button"; b.onclick = (e) => { e.stopPropagation(); bl[1] ? sb.functions.invoke("push", { body: { action: "test" } }).then(ding) : turnOn(); }; b.title = bl[1] ? "Send a test notification" : "Get notifications on this device"; foot.append(b); }
    card.append(head, body, foot); root.replaceChildren(card); place();
  }

  async function load() {
    const t = today();
    const { data: who } = await sb.from("portal_rows").select("id,data").eq("collection", "users").eq("data->>email", me.email).limit(1);
    let pid = who && who[0] && who[0].id;
    if (!pid) { const r = await sb.from("portal_rows").select("id").eq("collection", "users").eq("data->>username", me.email.split("@")[0]).limit(1); pid = r.data && r.data[0] && r.data[0].id; }
    if (!pid) { data = { pid: null, plan: [], todo: [], notes: [], assigned: [] }; paint(); return; }
    const day0 = new Date(); day0.setHours(0, 0, 0, 0); day0.setDate(day0.getDate() - 6);   // the last 7 days, today included
    const [tk, nt, dn] = await Promise.all([
      sb.from("portal_rows").select("data").eq("collection", "tasks").eq("data->>assigneeId", pid).not("data->>stage", "in", '("06","07")').limit(300),
      sb.from("portal_rows").select("data").eq("collection", "notes").eq("data->>ownerId", pid).in("data->>kind", ["todo", "sticky"]).limit(300),
      sb.from("portal_rows").select("data").eq("collection", "tasks").eq("data->>assigneeId", pid).eq("data->>stage", "06").gte("data->>completedAt", day0.toISOString()).limit(500),
    ]);
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(day0); d.setDate(d.getDate() + i); return { t: d.toDateString(), name: d.toLocaleDateString(undefined, { weekday: "short" }), n: 0 }; });
    (dn.data || []).forEach((r) => { const c = r.data && new Date(r.data.completedAt); const d = c && days.find((x) => x.t === c.toDateString()); if (d) d.n++; });
    const tasks = (tk.data || []).map((r) => r.data).filter((x) => x && x.v === 2);
    // open: the task itself, or the To-Do & Notes section for a to-do (portal-app reads #task=)
    const row = (x) => ({ text: (x.id ? x.id + " · " : "") + String(x.title || x.text || "").slice(0, 120), due: x.plannedDate || x.due || "", wait: /^0[345]$/.test(x.stage || ""), open: x.title ? String(x.key || "") : "view:myspace" });
    const byDue = (a, b) => (a.due || "9999").localeCompare(b.due || "9999");
    data = {
      pid, week: days,
      plan: tasks.filter((x) => x.plannedDate && x.plannedDate <= t).map(row).sort(byDue),
      todo: (nt.data || []).map((r) => r.data).filter((x) => x && x.kind === "todo" && !x.done).map(row).sort(byDue),
      notes: (nt.data || []).map((r) => r.data).filter((x) => x && x.kind === "sticky").map(row),   // sticky notes from Tasks → To-Do & Notes
      assigned: tasks.filter((x) => x.creatorId && x.creatorId !== pid).map(row).sort(byDue),
    };
    paint();
  }

  /* sign-out rules for every page: a sign-in lasts at most 10 hours, and at 6 PM (Pakistan time) every sign-in made
     before 6 PM ends. Signing in again after 6 PM is allowed (10 hours from then). */
  const HOUR = 36e5;
  function signedInAt(s) {
    let t = 0;   // when THIS session signed in: the newest amr timestamp in the token (per device), else the account's last sign-in
    try { const c = JSON.parse(atob(s.access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); t = Math.max(0, ...(c.amr || []).map((a) => +a.timestamp || 0)) * 1000; } catch (_) {}
    return t || Date.parse(s.user && s.user.last_sign_in_at) || 0;
  }
  /* 085: also after 8 hours (asked 2026-12-30; it was 30 minutes) without a click, a key or a scroll in any ERP tab of this browser (IDLE_MIN). The time of the
     last use is shared between tabs; the Training ERP keeps its own. A hidden tab counts as "not used". */
  const IDLE_MIN = 480, ACT_KEY = "akf-last-use" + (location.pathname.indexOf("/portal-staging/") === 0 ? "-staging" : "");
  let actAt = 0;
  const used = () => { const n = Date.now(); if (n - actAt < 20000) return; actAt = n; try { localStorage.setItem(ACT_KEY, String(n)); } catch (e) {} };
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => window.addEventListener(ev, used, { capture: true, passive: true }));
  const lastUse = () => { let v = 0; try { v = +localStorage.getItem(ACT_KEY) || 0; } catch (e) {} return Math.max(v, actAt); };
  if (!lastUse()) used();   // first page load with this rule: someone already signed in is not thrown out at once
  function expired(s, now) {
    const t = signedInAt(s); if (!t) return false;
    if (now - Math.max(t, lastUse()) > IDLE_MIN * 60000) return true;
    const pk = new Date(now + 5 * HOUR), six = Date.UTC(pk.getUTCFullYear(), pk.getUTCMonth(), pk.getUTCDate(), 13);   // 18:00 PKT = 13:00 UTC
    return now - t > 10 * HOUR || (now >= six && t < six);
  }
  let leaving = false;
  async function signOutNow(old) {
    if (leaving) return; leaving = true;
    // a new sign-in may be landing right now (reset link, sign-in in another tab): look again, and never sign that one out
    await new Promise((r) => setTimeout(r, 2500));
    const { data: s } = await sb.auth.getSession().catch(() => ({ data: {} }));
    const cur = s && s.session;
    if (!cur || signedInAt(cur) !== signedInAt(old) || !expired(cur, Date.now())) { leaving = false; return; }
    if (window.AKF_DRAFT) AKF_DRAFT.clear();
    await sb.auth.signOut({ scope: "local" }).catch(() => {}); try { ((() => { try { return location.pathname.indexOf("/portal-staging/") === 0 ? sessionStorage : undefined; } catch (e) { return undefined; } })() || localStorage).removeItem("akf-portals-auth"); } catch (_) {}
    if (document.visibilityState === "visible") alert("You have been signed out (sign-ins end at 6 PM, after 10 hours, and after 8 hours without use). Please sign in again.");
    location.href = BASE;
  }
  async function checkExpiry() {
    const { data: s } = await sb.auth.getSession().catch(() => ({ data: {} }));
    if (s && s.session && expired(s.session, Date.now())) { signOutNow(s.session); return true; }
    return false;
  }
  setInterval(checkExpiry, 60000);   // also in background tabs, so 6 PM is on time

  let saved = false;
  async function tick() {
    const { data: s } = await sb.auth.getSession().catch(() => ({ data: {} }));
    const u = s && s.session && s.session.user;
    if (!u) { if (me && window.AKF_DRAFT) AKF_DRAFT.clear(); window.AKF_DRAFT_OWNER = ""; me = null; inbox = []; paint(); enforce(); return; }
    if (expired(s.session, Date.now())) { signOutNow(s.session); return; }
    if (!me || me.id !== u.id) { me = { id: u.id, email: String(u.email || "").toLowerCase() }; data = null; inbox = []; inboxLoaded = false; paint(); }
    enforce();
    window.AKF_DRAFT_OWNER = u.id; if (window.AKF_DRAFT) AKF_DRAFT.owner(u.id);   // akf-draft.js reads it when it loads later
    load().catch(() => {});
    loadInbox().catch(() => {});
    loadOther().catch(() => {});
    auditorMark().catch(() => {});
    if (!saved && canPush && Notification.permission === "granted") { saved = true; subscribe().catch(() => { saved = false; }); }
  }
  // every 5 s until someone signs in, then every 2 minutes (only while the page is on screen)
  const start = () => (document.visibilityState === "visible" ? tick() : Promise.resolve()).catch(() => {}).finally(() => setTimeout(start, me ? 120000 : 5000));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") tick(); });
  addEventListener("pageshow", e => { if (e.persisted) tick().catch(() => {}); });   // back from a portal with the Back button: what was done there leaves the bell at once
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* Skeleton while a page first loads: grey blocks in the shape of a page behind the loading card of every portal.
   First load only: a later "Saving…" keeps the real page visible (html.akf-loaded switches the blocks off).
   shortcut: a sign-in form shown before the data load also counts as the first load; then there is only the card, as before. */
(function () {
  const st = document.createElement("style"), k = "linear-gradient(rgba(120,135,160,.22),rgba(120,135,160,.22)) ";
  st.textContent = 'html:not(.akf-loaded) #ak-loader.on::before,.ak-loader.boot::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:' +
    [k + "0 0/100% 56px", k + "24px 84px/min(40%,300px) 26px", k + "left 24px top 134px/30% 104px", k + "center top 134px/30% 104px", k + "right 24px top 134px/30% 104px"]
      .concat([262, 318, 374, 430, 486, 542].map(y => k + "24px " + y + "px/calc(100% - 48px) 42px")).map(x => x + " no-repeat").join(",") +
    ';animation:akf-skel 1.2s ease-in-out infinite alternate}@keyframes akf-skel{from{opacity:.5}to{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){#ak-loader::before,.ak-loader::before{animation:none!important}}';
  document.head.appendChild(st);
  let seen = false;
  const done = () => { document.documentElement.classList.add("akf-loaded"); mo.disconnect(); };
  const mo = new MutationObserver(() => { const l = document.getElementById("ak-loader"), on = !!(l && l.classList.contains("on")); if (on) seen = true; else if (seen) done(); });
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  setTimeout(done, 60000);
})();

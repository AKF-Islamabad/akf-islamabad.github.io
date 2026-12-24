/* Alkhidmat Foundation Islamabad — portal gate (shared by every portal).
   Served once from the main site (https://akf-islamabad.github.io/akf-gate.js). Every portal loads it with
   <script src="../akf-gate.js"></script> (relative, so the same files work on staging) after
   config.js and supabase-js, then calls:

     const ctx = await AKF_GATE("fleet");        // the portal's key
     ctx.tabs                                     // [{ tab_key, name, description, actions:[…] }] — only tabs this person was given
     ctx.can("trips", "approve")                  // true / false — use to show or hide buttons
     ctx.sb, ctx.profile, ctx.role                // database client, the person, preset label
     ctx.portalName                               // the portal's name as set on the main page (Settings → Portal names)

   No sign-in → sent to the main page. No access → a "no access" screen.
   This only decides what the page SHOWS; the database rules (core_can) are what protect the data. */
(function () {
  "use strict";
  const HOME = new URL("../", location.href).href;   // the main page is one folder up: / on live, /portal-staging/ on staging
  /* Opened by the main page in its panel (?embed=task, same site only: the page's own frame guard checks it): show only the
     record, without the portal's menu and top bar, with a Close button; tell the main page when it is ready, closed, or
     cannot be shown (no sign-in or no access: the main page then opens the portal itself). Asked 2026-12-22. */
  const EMBED = window.self !== window.top && /[?&]embed=task(&|$)/.test(location.search);
  const tell = m => { try { window.parent.postMessage({ akfTask: m }, location.origin); } catch (e) {} };
  const leave = () => { if (EMBED) tell("fail"); else location.replace(HOME); };
  if (EMBED) {
    const H = document.documentElement; H.classList.add("akf-embed-rec"); H.dataset.desk = "off";
    const th = /[?&]theme=(light|dark)(&|$)/.exec(location.search); if (th) H.dataset.theme = th[1];
    const st = document.createElement("style");
    st.textContent = "html.akf-embed-rec .sidebar,html.akf-embed-rec .side-overlay,html.akf-embed-rec .topbar,html.akf-embed-rec .bnav,html.akf-embed-rec .jz-topstrip{display:none!important}html.akf-embed-rec .main{margin-left:0!important;padding-left:0!important}html.akf-embed-rec .content{padding-top:56px!important}";
    document.head.append(st);
    addEventListener("keydown", e => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) tell("closed"); });
  }
  function closeButton() {
    if (document.getElementById("akf-embed-close")) return;
    const b = document.createElement("button"); b.id = "akf-embed-close"; b.type = "button"; b.textContent = "✕ Close"; b.className = "noprint"; b.setAttribute("aria-label", "Close and go back to the main page");
    b.style.cssText = "position:fixed;top:10px;right:14px;z-index:5000;background:#0B51A7;color:#fff;border:0;border-radius:10px;padding:9px 16px;font:700 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)";
    b.onclick = () => tell("closed"); document.body.append(b);
  }
  function screen(title, text) {
    if (EMBED) tell("fail");
    document.body.replaceChildren();
    const box = document.createElement("div");
    box.style.cssText = "min-height:100vh;display:grid;place-items:center;padding:24px;font:15px/1.5 system-ui,sans-serif;background:#F3F5FA;color:#0F1B3D";
    const card = document.createElement("div");
    card.style.cssText = "max-width:420px;background:#fff;border:1px solid #E2E7F1;border-radius:14px;padding:28px;text-align:center;display:grid;gap:12px";
    const h = document.createElement("h2"); h.textContent = title; h.style.margin = "0";
    const p = document.createElement("p"); p.textContent = text; p.style.cssText = "margin:0;color:#5A6684";
    const a = document.createElement("a"); a.href = HOME; a.textContent = "Back to all portals";
    a.style.cssText = "display:inline-block;margin-top:6px;background:#0B51A7;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:700";
    card.append(h, p, a); box.append(card); document.body.append(box);
  }
  window.AKF_GATE = async function (moduleKey) {
    const cfg = window.AKF_SUPABASE;
    if (!cfg || !cfg.url || !cfg.anonKey || typeof supabase === "undefined") { screen("Setup needed", "This portal's config.js is missing."); throw new Error("config"); }
    const sb = supabase.createClient(cfg.url, cfg.anonKey, { auth: { storage: (() => { try { return location.pathname.indexOf("/portal-staging/") === 0 ? sessionStorage : undefined; } catch (e) { return undefined; } })(), storageKey: "akf-portals-auth" } });   // the main page's sign-in slot, so it is reused here
    const { data } = await sb.auth.getSession();
    if (!data.session) { leave(); throw new Error("signed out"); }
    sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") leave(); });
    const [{ data: profile }, { data: role }, { data: tabs }, { data: mod }] = await Promise.all([
      sb.from("core_profiles").select("id,email,full_name,designation,dept,is_super,must_change_password").eq("id", data.session.user.id).maybeSingle(),
      sb.rpc("core_module_role", { p_module: moduleKey }),
      sb.rpc("core_my_tabs", { p_module: moduleKey }),
      sb.from("core_modules").select("name").eq("key", moduleKey).maybeSingle(),   // the name the Super Admin gave this portal (Settings → Portal names)
    ]);
    if (!profile) { screen("No access", "Your account is not active. Ask the Super Admin."); throw new Error("no profile"); }
    if (profile.must_change_password) { leave(); throw new Error("password"); }
    if (!role) { screen("No access to this portal", "Ask the Super Admin to give you access on the main page."); throw new Error("no access"); }
    if (EMBED) { closeButton(); tell("open"); }
    const rights = {}; (tabs || []).forEach(t => { rights[t.tab_key] = t.actions || []; });
    return { sb, profile, role, tabs: tabs || [], portalName: (mod && mod.name) || "", can: (tab, action) => (rights[tab] || []).includes(action || "view") };
  };

  /* AKF_shrinkImage (photos made smaller before upload) lives in akf-desk.js, which every portal loads. */
})();

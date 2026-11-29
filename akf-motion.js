/* Small motion for the whole ERP (asked 2026-11-28). Loaded on every page by akf-desk.js. Three touches, no library:
   1. BUTTON LOADING a button that the page switches off right after its click (= it is saving) shows a spinner INSIDE
                     the same button for as long as the real save takes. Its width does not change, so nothing on the page
                     jumps. A second click within 0.6s on a main button is ignored. A green tick shows only when the page
                     says the save worked: AKF_MOTION.done(button). Nothing is guessed, so a failed save never shows a tick.
   4. WHY DISABLED   pointing at or tapping a switched-off button shows a small note with the reason (its title or
                     data-why), or a general one when the page gives none.
   2. LIST CASCADE   when a screen is opened, the first 10 rows of its table or list come in one after another (70ms apart).
                     Later refreshes of the same screen (typing in a search box, live updates) do not replay it.
   3. BELL           the notification bell in the top strip swings and its count pops when the count goes up.
   Movement and fade only. Timings come from the shared values (--jz-dur-*). Nothing moves for people whose device asks
   for reduced motion. No personal data is read or stored here. */
(function () {
  "use strict";
  if (window.AKF_MOTION) return;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const st = document.createElement("style"); st.id = "akf-motion-css";
  st.textContent = ":root{--jz-dur-morph:270ms;--jz-dur-row:300ms;--jz-dur-stagger:70ms;--jz-dur-bell:760ms}"
    + ".jz-morph{position:relative}"
    + ".jz-busy{color:transparent!important;pointer-events:none}"
    + ".jz-why{position:fixed;z-index:2147483600;max-width:260px;padding:6px 10px;border-radius:8px;background:var(--jz-ink,#0F1B2D);color:var(--jz-card,#fff);font:500 12px/1.4 Manrope,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none}"
    + ".jz-busy>*{opacity:0}"
    // a neutral two-tone ring: reads on a filled button and on an outline one
    + ".jz-busy:not(.jz-done)::after{content:'';position:absolute;inset:0;margin:auto;width:18px;height:18px;border-radius:50%;border:2px solid rgba(140,150,165,.5);border-top-color:#fff;animation:jz-spin .7s linear infinite}"
    + ".jz-done{background:var(--jz-green,#15803D)!important;border-color:transparent!important}"
    + ".jz-done::after{content:'\\2713';position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:800 16px/1 system-ui,sans-serif;animation:jz-pop .3s cubic-bezier(.2,.8,.3,1.4) both}"
    + "@keyframes jz-spin{to{transform:rotate(360deg)}}"
    + ".jz-row-in{animation:jz-row-in var(--jz-dur-row) ease-out both;animation-delay:calc(var(--jz-i,0)*var(--jz-dur-stagger))}"
    + "@keyframes jz-row-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}"
    + ".jz-swing{transform-origin:50% 12%;animation:jz-swing var(--jz-dur-bell) ease-out both}"
    + "@keyframes jz-swing{0%{transform:rotate(0)}18%{transform:rotate(24deg)}38%{transform:rotate(-18deg)}58%{transform:rotate(12deg)}78%{transform:rotate(-6deg)}100%{transform:rotate(0)}}"
    + ".jz-pop{animation:jz-pop .32s cubic-bezier(.2,.8,.3,1.4) both}"
    + "@keyframes jz-pop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}"
    + "@media (prefers-reduced-motion:reduce){.jz-row-in,.jz-swing,.jz-pop{animation:none}}";
  document.head.append(st);

  /* ---------- 1. button morph ---------- */
  let clicked = null, clickedAt = 0;
  const MAIN = ".btn-primary, .btn-ok, .btn-success, [type=submit]";   // the main action of a form or window
  document.addEventListener("click", e => {
    const b = e.target && e.target.closest ? e.target.closest("button") : null; if (!b) return;
    // a real second click on the same main button within 0.6s is ignored (double click = one save)
    if (e.isTrusted && b === clicked && performance.now() - clickedAt < 600 && b.matches(MAIN)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    clicked = b; clickedAt = performance.now();
  }, true);
  function busy(b) {
    if (still() || !b || b.classList.contains("jz-morph")) return;
    const r = b.getBoundingClientRect(); if (r.width < 24 || r.height < 20) return;
    b.style.minWidth = r.width + "px";          // the same width while loading: nothing on the page jumps
    b.classList.add("jz-morph", "jz-busy");     // set at once: a save that ends very fast can never leave the button in its loading state
  }
  function open(b) {
    b.classList.remove("jz-busy", "jz-done", "jz-morph"); b.style.minWidth = "";
  }
  function idle(b) {
    if (!b.classList.contains("jz-morph")) return;
    if (b.dataset.jzOk === "1") { delete b.dataset.jzOk; b.classList.add("jz-busy", "jz-done"); setTimeout(() => open(b), 650); } else open(b);
  }
  // the page calls this on a save that WORKED, before it switches the button on again
  function done(b) { if (b && b.dataset) b.dataset.jzOk = "1"; }

  /* ---------- 2. list cascade ---------- */
  let nav = performance.now();   // opening the page counts as opening a screen
  ["hashchange", "popstate"].forEach(ev => addEventListener(ev, () => { nav = performance.now(); }));
  document.addEventListener("click", e => { if (e.target && e.target.closest && e.target.closest("nav, aside, .tabs, .seg, [role=tab], .jz-topstrip, .jz-shell-rail")) nav = performance.now(); }, true);
  function cascade(root) {
    if (still() || performance.now() - nav > 900 || !root.querySelectorAll) return;
    const rows = (root.matches && root.matches("tr, .item") ? [root] : [...root.querySelectorAll("tbody > tr, .list > .item")]).filter(r => !r.dataset.jzIn).slice(0, 10);
    rows.forEach((r, i) => { r.dataset.jzIn = "1"; r.style.setProperty("--jz-i", i); r.classList.add("jz-row-in"); r.addEventListener("animationend", () => r.classList.remove("jz-row-in"), { once: true }); });
  }

  /* ---------- 3. bell ---------- */
  let lastCount = 0;
  function ring(bell) {
    if (still() || !bell) return;
    const again = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    again(bell.querySelector("svg") || bell, "jz-swing"); again(bell.querySelector(".jz-ts-badge"), "jz-pop");
  }
  function bellCheck(node) {
    const badge = node && (node.nodeType === 3 ? node.parentElement : node); if (!badge || !badge.closest) return;
    const b = badge.closest(".jz-ts-badge"); if (!b) return;
    const n = parseInt(b.textContent, 10) || 0; if (n > lastCount) ring(b.closest(".jz-ts-bell")); lastCount = n;
  }

  /* ---------- 4. why is this button switched off? ---------- */
  let tip = null, tipFor = null, tipT = 0;
  function hideTip() { if (tip) tip.remove(); tip = null; tipFor = null; clearTimeout(tipT); }
  function showTip(b) {
    if (tipFor === b) return; hideTip();
    const text = b.getAttribute("data-why") || b.title || "Fill what is still missing above to use this button.";
    tip = document.createElement("div"); tip.className = "jz-why"; tip.setAttribute("role", "tooltip"); tip.textContent = text; document.body.append(tip); tipFor = b;
    const r = b.getBoundingClientRect(), t = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2)) + "px";
    tip.style.top = (r.bottom + t.height + 14 > innerHeight ? r.top - t.height - 6 : r.bottom + 6) + "px";
    tipT = setTimeout(hideTip, 4000);
  }
  // a switched-off button gets no events of its own, so the page asks what is under the pointer or the finger
  function probe(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest ? el.closest("button:disabled") : null;
    if (b && !b.classList.contains("jz-morph")) showTip(b); else if (tip) hideTip();
  }
  let probing = 0;
  addEventListener("pointermove", e => { if (probing) return; probing = requestAnimationFrame(() => { probing = 0; probe(e); }); }, true);
  addEventListener("pointerdown", probe, true);
  addEventListener("scroll", hideTip, true);

  /* one watcher for all three */
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === "attributes") {
        const b = m.target; if (!(b instanceof HTMLButtonElement)) continue;
        if (b.disabled) { if (b === clicked && performance.now() - clickedAt < 600) busy(b); } else idle(b);
      } else if (m.type === "characterData") bellCheck(m.target);
      else { bellCheck(m.target); m.addedNodes.forEach(n => { if (n.nodeType === 1) cascade(n); }); }
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["disabled"] });
  if (document.body) cascade(document.body);

  window.AKF_MOTION = { busy, done, ring };
})();

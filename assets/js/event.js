/* FRECKS — event page: details, tiers, quantity, checkout, ticket pass. */
(() => {
  "use strict";
  const F = window.FRECKS, U = window.FrecksUI;
  if (!F || !U || !document.querySelector("[data-event-page]")) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const id = new URLSearchParams(location.search).get("e");
  const ev = F.events.find(e => e.id === id) || F.events[0];
  const dt = new Date(ev.date);

  /* ---------- fill details ---------- */
  document.title = `${ev.title} — Frecks`;
  const hero = $("[data-ev-img]");
  hero.src = U.img(ev.img, "lg"); hero.alt = "";
  $("[data-ev-cat]").textContent = `${U.catName(ev.cat)} · ${ev.campus}`;
  $("[data-ev-title]").textContent = ev.title;
  $("[data-ev-date]").textContent = dt.toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "long", timeZone: "Africa/Lagos" });
  $("[data-ev-time]").textContent = "Doors " + U.timeStr(dt);
  $("[data-ev-venue]").textContent = `${ev.venue}, ${ev.campus}`;
  $("[data-ev-status]").textContent = ev.status;
  $("[data-ev-blurb]").textContent = ev.blurb;
  $("[data-ev-lineup]").innerHTML = (ev.lineup || []).map(l => `<span>${U.esc(l)}</span>`).join("");

  /* ---------- countdown ---------- */
  const cd = $("[data-countdown]");
  const tick = () => {
    let s = Math.max(0, Math.floor((dt - Date.now()) / 1000));
    const parts = [["Days", Math.floor(s / 86400)], ["Hrs", Math.floor(s % 86400 / 3600)], ["Min", Math.floor(s % 3600 / 60)], ["Sec", s % 60]];
    cd.innerHTML = parts.map(([l, v]) => `<div><b>${String(v).padStart(2, "0")}</b><span>${l}</span></div>`).join("");
  };
  tick(); setInterval(tick, 1000);

  /* ---------- tiers + qty ---------- */
  const tiersBox = $("[data-tiers]");
  const firstOpen = ev.tiers.findIndex(t => !t.soldOut);
  tiersBox.insertAdjacentHTML("beforeend", ev.tiers.map((t, i) => `
    <label class="tier"><input type="radio" name="tier" value="${t.id}" ${i === firstOpen ? "checked" : ""} ${t.soldOut ? "disabled" : ""}>
      <span><b>${U.esc(t.name)}</b><small>${t.soldOut ? "Sold out" : U.esc(t.note || "")}</small></span>
      <span class="tier__price">${U.naira(t.price)}</span></label>`).join(""));
  let qty = 1;
  const tier = () => ev.tiers.find(t => t.id === ($("input[name=tier]:checked", tiersBox) || {}).value);
  const total = () => (tier()?.price || 0) * qty;
  const sync = () => {
    $("[data-qty-out]").textContent = qty;
    $$("[data-total]").forEach(el => el.textContent = tier() ? U.naira(total()) : "Sold out");
    $("[data-bar-tier]").textContent = tier() ? `${qty} × ${tier().name}` : "";
    $$("[data-checkout-open]").forEach(b => b.disabled = !tier());
  };
  tiersBox.addEventListener("change", sync);
  $$("[data-qty]").forEach(b => b.addEventListener("click", () => { qty = Math.min(10, Math.max(1, qty + +b.dataset.qty)); sync(); }));
  sync();

  /* ---------- more events ---------- */
  $("[data-more]").innerHTML = F.events.filter(e => e.id !== ev.id).sort((a, b) => (a.cat === ev.cat ? -1 : 0) - (b.cat === ev.cat ? -1 : 0)).slice(0, 3).map(e => U.ticketHTML(e)).join("");

  /* ---------- checkout sheet ---------- */
  const sheet = $("[data-sheet]"), form = $("[data-co]"), err = $("[data-co-err]");
  const stepForm = $('[data-sheet-step="form"]'), stepDone = $('[data-sheet-step="done"]');
  const campusSel = $("[data-co-campus]");
  campusSel.innerHTML = F.campuses.map(c => `<option${c === ev.campus ? " selected" : ""}>${U.esc(c)}</option>`).join("") + "<option>Other</option>";
  const open = () => {
    if (!tier()) return;
    stepForm.hidden = false; stepDone.hidden = true; err.hidden = true;
    $("[data-sum-img]").src = U.img(ev.img);
    $("[data-sum-title]").textContent = ev.title;
    $("[data-sum-line]").textContent = `${qty} × ${tier().name} · ${U.naira(total())}`;
    $("[data-co-pay]").textContent = total() === 0 ? "Get free pass" : `Pay ${U.naira(total())}`;
    sheet.showModal ? sheet.showModal() : sheet.setAttribute("open", "");
  };
  $$("[data-checkout-open]").forEach(b => b.addEventListener("click", open));
  $("[data-sheet-close]").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });

  const orderCode = () => {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = new Uint32Array(6); crypto.getRandomValues(b);
    return "FRK-" + Array.from(b, n => A[n % A.length]).join("");
  };
  const showPass = (code, preview) => {
    $("[data-preview-flag]").hidden = !preview;
    stepDone.classList.toggle("is-preview", preview);
    $("[data-done-qr]").innerHTML = U.qrSVG(code);
    $("[data-done-title]").textContent = ev.title;
    $("[data-done-tier]").textContent = tier().name;
    $("[data-done-qty]").textContent = qty;
    $("[data-done-code]").textContent = code;
    $("[data-done-text]").textContent = preview
      ? "This is how your ticket will look. Payments open when Frecks launches."
      : "Your ticket is on its way to your email. Show this QR code at the gate.";
    stepForm.hidden = true; stepDone.hidden = false;
    $("[data-sheet-close]").focus();
  };

  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("input[required]", form).forEach(i => {
      const bad = !i.value.trim() || (i.type === "email" && !/^\S+@\S+\.\S+$/.test(i.value));
      i.setAttribute("aria-invalid", String(bad)); if (bad) ok = false;
    });
    err.hidden = ok;
    if (!ok) { $('[aria-invalid="true"]', form)?.focus(); return; }
    const code = orderCode();
    // Preview mode: no Paystack key, or sample events. Real payments need the backend to verify.
    if (F.sample || !F.paystackPublicKey) { showPass(code, true); return; }
    const pay = () => window.PaystackPop.setup({
      key: F.paystackPublicKey, email: form.email.value.trim(), amount: total() * 100, currency: F.currency || "NGN", ref: code,
      metadata: { event: ev.id, tier: tier().id, qty, custom_fields: [
        { display_name: "Event", variable_name: "event", value: ev.title },
        { display_name: "Ticket", variable_name: "tier", value: `${qty} × ${tier().name}` },
        { display_name: "Name", variable_name: "name", value: form.name.value.trim() },
        { display_name: "Phone", variable_name: "phone", value: form.phone.value.trim() } ] },
      callback: r => showPass(r.reference || code, false),
      onClose: () => {}
    }).openIframe();
    if (window.PaystackPop) return pay();
    const s = Object.assign(document.createElement("script"), { src: "https://js.paystack.co/v1/inline.js", onload: pay });
    s.onerror = () => { err.textContent = "Couldn't reach Paystack. Check your connection and try again."; err.hidden = false; };
    document.head.append(s);
  });

  U.revealAll?.();
})();

/* FRECKS — shared site behaviour. No dependencies (QR via vendored qrcode-generator). */
(() => {
  "use strict";
  const F = window.FRECKS || { events: [], categories: [], campuses: [] };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;

  /* ---------- helpers (exported for event page) ---------- */
  const img = (key, size = "sm") => `assets/img/${key}${size === "sm" ? "-sm" : ""}.webp`;
  const naira = n => n === 0 ? "Free" : "₦" + Number(n).toLocaleString("en-NG");
  const fromPrice = e => {
    const p = e.tiers.filter(t => !t.soldOut).map(t => t.price);
    return p.length ? Math.min(...p) : null;
  };
  const d = e => new Date(e.date);
  const MON = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const DAY = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
  const timeStr = dt => dt.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });
  const catName = id => (F.categories.find(c => c.id === id) || {}).name || id;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const upcoming = () => F.events.slice().sort((a, b) => d(a) - d(b));

  const ticketHTML = (e, { tag = "a", lazy = true } = {}) => {
    const dt = d(e), price = fromPrice(e);
    const hot = /fast|few/i.test(e.status);
    const attrs = tag === "a" ? `href="event.html?e=${encodeURIComponent(e.id)}"` : "";
    return `<${tag} class="ticket" ${attrs} data-id="${esc(e.id)}">
      <div class="ticket__img"><img src="${img(e.img)}" alt="" ${lazy ? 'loading="lazy"' : ""} width="720" height="540" draggable="false">
        <span class="ticket__tag">${esc(catName(e.cat))}</span>
        ${e.status && e.status !== "On sale" ? `<span class="ticket__status ${hot ? "" : "ticket__status--muted"}">${esc(e.status)}</span>` : ""}
      </div>
      <span class="ticket__perf" aria-hidden="true"></span>
      <div class="ticket__stub">
        <div class="ticket__date" aria-label="${dt.toDateString()}"><b>${String(dt.getDate()).padStart(2, "0")}</b><small>${MON[dt.getMonth()]}</small></div>
        <div class="ticket__info"><h3 class="ticket__title">${esc(e.title)}</h3><p class="ticket__meta">${esc(e.campus)} · ${esc(e.venue)}</p></div>
        <div class="ticket__price">${price === null ? "Sold out" : (price === 0 ? "Free" : `<small>From</small>${naira(price)}`)}</div>
      </div>
    </${tag}>`;
  };
  const qrSVG = (text, dark = "#0B0B0C") => {
    if (typeof qrcode !== "function") return "";
    const q = qrcode(0, "M"); q.addData(text); q.make();
    const n = q.getModuleCount(); let p = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
    return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${p}" fill="${dark}"/></svg>`;
  };
  window.FrecksUI = { img, naira, fromPrice, ticketHTML, qrSVG, catName, esc, MON, DAY, timeStr };

  /* ---------- sample banner ---------- */
  if (!F.sample) $$("[data-sample]").forEach(el => el.remove());

  /* ---------- theme ---------- */
  const themeBtn = $("[data-theme-toggle]");
  const themeMeta = $('meta[name="theme-color"]');
  const applyTheme = (t, save) => {
    root.dataset.theme = t;
    if (themeMeta) themeMeta.content = t === "dark" ? "#000000" : "#ffffff";
    themeBtn?.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    if (save) try { localStorage.setItem("frecks-theme", t); } catch (_) {}
  };
  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
  themeBtn?.addEventListener("click", () => applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true));
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", e => {
    let s = null; try { s = localStorage.getItem("frecks-theme"); } catch (_) {}
    if (!s) applyTheme(e.matches ? "dark" : "light");
  });

  /* ---------- nav + year ---------- */
  const nav = $(".nav");
  const onScroll = () => nav?.classList.toggle("is-scrolled", scrollY > 8);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- reveal ---------- */
  const revealAll = () => {
    const els = $$(".reveal:not(.is-in)");
    if (reduce || !("IntersectionObserver" in window)) return els.forEach(e => e.classList.add("is-in"));
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .06 });
    els.forEach(e => io.observe(e));
  };
  window.FrecksUI.revealAll = revealAll;

  /* =========================================================
     HOME PAGE
     ========================================================= */
  /* knockout video: subtle parallax scale on scroll */
  const knockMedia = $("[data-knock-media]");
  if (knockMedia) {
    if (reduce) { knockMedia.removeAttribute("autoplay"); knockMedia.pause(); }
    else addEventListener("scroll", () => {
      const y = Math.min(scrollY, 600);
      knockMedia.style.transform = `scale(${1.08 + y / 3000}) translateY(${y * 0.08}px)`;
    }, { passive: true });
  }

  /* ---------- deck: swipeable ticket stack ---------- */
  const deck = $("[data-deck]");
  if (deck) {
    const picks = upcoming().slice(0, 5);
    let order = picks.map((_, i) => i);
    deck.insertAdjacentHTML("afterbegin", picks.map(e => ticketHTML(e, { lazy: false }).replace('class="ticket"', 'class="ticket deck__card"')).join(""));
    const cards = $$(".deck__card", deck);
    cards.forEach(c => { c.style.height = "400px"; });
    const layout = () => order.forEach((ci, pos) => {
      const c = cards[ci];
      c.style.zIndex = 10 - pos;
      c.style.opacity = pos > 3 ? 0 : 1;
      c.style.transform = `translateY(${pos * 14}px) scale(${1 - pos * 0.05}) rotate(${pos === 0 ? 0 : (pos % 2 ? 3 : -3) * pos * 0.7}deg)`;
      c.tabIndex = pos === 0 ? 0 : -1;
      c.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
    });
    layout();
    let start = null, dx = 0, dy = 0, moved = false;
    const top = () => cards[order[0]];
    deck.addEventListener("pointerdown", e => {
      if (!top().contains(e.target)) return;
      start = { x: e.clientX, y: e.clientY }; dx = dy = 0; moved = false;
      top().style.transition = "none";
      top().setPointerCapture?.(e.pointerId);
    });
    deck.addEventListener("pointermove", e => {
      if (!start) return;
      dx = e.clientX - start.x; dy = e.clientY - start.y;
      if (Math.abs(dx) > 6) moved = true;
      top().style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 14}deg)`;
    });
    const release = () => {
      if (!start) return;
      const c = top(); c.style.transition = "";
      if (Math.abs(dx) > 90) {
        c.style.transform = `translate(${dx > 0 ? 520 : -520}px, ${dy}px) rotate(${dx > 0 ? 30 : -30}deg)`;
        c.style.opacity = 0;
        setTimeout(() => { order.push(order.shift()); layout(); }, 260);
      } else layout();
      start = null;
    };
    deck.addEventListener("pointerup", release);
    deck.addEventListener("pointercancel", release);
    deck.addEventListener("click", e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    deck.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { order.push(order.shift()); layout(); top().focus(); e.preventDefault(); }
    });
    // mouse parallax on the stack (desktop)
    if (fine && !reduce) deck.addEventListener("mousemove", e => {
      if (start) return;
      const r = deck.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      deck.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    deck.addEventListener("mouseleave", () => deck.style.transform = "");
  }

  /* ---------- split-flap board ---------- */
  const rowsEl = $("[data-board-rows]");
  if (rowsEl) {
    const CH = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'&:.-";
    const W = { date: 6, title: 18, campus: 8, status: 12 };
    const pad = (s, n) => (s.toUpperCase().replace(/[^A-Z0-9'&:. -]/g, "") + " ".repeat(n)).slice(0, n);
    const flapGroup = (cls, n) => `<span class="flaps ${cls}">${"<span class='flap'> </span>".repeat(n)}</span>`;
    const list = upcoming();
    const ROWS = 5;
    rowsEl.innerHTML = Array.from({ length: ROWS }, () => `<a class="board__row" role="row" href="#">
      <span role="cell">${flapGroup("flaps--time", W.date)}</span>
      <span role="cell">${flapGroup("flaps--title", W.title)}</span>
      <span class="c-campus" role="cell">${flapGroup("flaps--campus", W.campus)}</span>
      <span class="c-status" role="cell">${flapGroup("flaps--status", W.status)}</span></a>`).join("");
    const flipTo = (group, text) => {
      const flaps = $$(".flap", group);
      flaps.forEach((f, i) => {
        const target = text[i] || " ";
        if (reduce) { f.textContent = target; return; }
        let cur = CH.indexOf(f.textContent); if (cur < 0) cur = 0;
        const goal = Math.max(0, CH.indexOf(target));
        let steps = (goal - cur + CH.length) % CH.length;
        if (steps > 14) { cur = (goal - 14 + CH.length) % CH.length; }
        steps = Math.min(steps, 14);
        let k = 0;
        const tick = () => {
          if (k >= steps) { f.textContent = target; return; }
          cur = (cur + 1) % CH.length; f.textContent = CH[cur];
          f.classList.remove("is-flipping"); void f.offsetWidth; f.classList.add("is-flipping");
          k++; setTimeout(tick, 55 + i * 4);
        };
        setTimeout(tick, i * 22);
      });
    };
    let offset = 0;
    const paint = () => {
      $$(".board__row", rowsEl).forEach((row, r) => {
        const e = list[(offset + r) % list.length]; const dt = d(e);
        row.href = `event.html?e=${encodeURIComponent(e.id)}`;
        row.setAttribute("aria-label", `${e.title}, ${e.campus}, ${dt.toDateString()}, ${e.status}`);
        const [t, ti, ca, st] = $$(".flaps", row);
        flipTo(t, pad(`${String(dt.getDate()).padStart(2, "0")} ${MON[dt.getMonth()]}`, W.date));
        flipTo(ti, pad(e.title, W.title));
        flipTo(ca, pad(e.campus, W.campus));
        st.classList.toggle("is-ok", e.status === "On sale");
        flipTo(st, pad(e.status, W.status));
      });
    };
    const clock = $("[data-clock]");
    const tickClock = () => { if (clock) clock.textContent = new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Lagos" }) + " WAT"; };
    tickClock(); setInterval(tickClock, 1000);
    let started = false;
    const go = () => { if (started) return; started = true; paint(); if (!reduce) setInterval(() => { offset = (offset + ROWS) % list.length; paint(); }, 7000); };
    if ("IntersectionObserver" in window) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { go(); o.disconnect(); } }, { threshold: .25 }).observe(rowsEl);
    else go();
  }

  /* ---------- chips + campus + grid ---------- */
  const grid = $("[data-grid]");
  if (grid) {
    const chips = $("[data-chips]"), campusSel = $("[data-campus]");
    const state = { cat: "", campus: "", q: "" };
    const count = c => F.events.filter(e => !c || e.cat === c).length;
    chips.innerHTML = [`<button class="chip" type="button" data-cat="" aria-pressed="true">All <b>${count("")}</b></button>`]
      .concat(F.categories.map(c => `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="false">${esc(c.name)} <b>${count(c.id)}</b></button>`)).join("");
    F.campuses.forEach(c => campusSel.insertAdjacentHTML("beforeend", `<option value="${esc(c)}">${esc(c)}</option>`));
    const render = () => {
      const q = state.q.toLowerCase();
      const list = upcoming().filter(e => (!state.cat || e.cat === state.cat) && (!state.campus || e.campus === state.campus)
        && (!q || [e.title, e.campus, e.venue, catName(e.cat), ...(e.lineup || [])].join(" ").toLowerCase().includes(q)));
      grid.innerHTML = list.length ? list.map(e => ticketHTML(e)).join("")
        : `<p class="empty">Nothing matches yet. Try another campus or category, or <button class="chip" type="button" data-reset>clear filters</button></p>`;
      $$(".ticket", grid).forEach((t, i) => { t.classList.add("reveal"); t.style.transitionDelay = `${Math.min(i, 5) * 60}ms`; });
      revealAll();
    };
    const setCat = c => { state.cat = c; $$(".chip", chips).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cat === c))); render(); };
    chips.addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) setCat(b.dataset.cat); });
    campusSel.addEventListener("change", () => { state.campus = campusSel.value; render(); });
    grid.addEventListener("click", e => { if (e.target.closest("[data-reset]")) { state.q = ""; state.campus = ""; campusSel.value = ""; const q = $("#q"); if (q) q.value = ""; setCat(""); } });
    $("[data-search]")?.addEventListener("submit", e => {
      e.preventDefault(); state.q = $("#q").value.trim(); render();
      $("#events").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
    window.FrecksUI.setCat = c => { setCat(c); $("#events").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
    render();
  }

  /* ---------- categories list with cursor-follow image ---------- */
  const cats = $("[data-cats]");
  if (cats) {
    cats.innerHTML = F.categories.map(c => {
      const n = F.events.filter(e => e.cat === c.id).length;
      return `<li class="cats__item reveal"><button class="cats__link" type="button" data-go="${c.id}" data-img="${img(c.img)}">
        <span class="cats__name">${esc(c.name)}</span>
        <img class="cats__thumb" src="${img(c.img)}" alt="" loading="lazy" width="168" height="128">
        <span class="cats__count">${String(n).padStart(2, "0")}</span></button></li>`;
    }).join("");
    cats.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) window.FrecksUI.setCat?.(b.dataset.go); });
    const follow = $("[data-follow]");
    if (fine && follow && !reduce) {
      let x = 0, y = 0, fx = 0, fy = 0, raf = 0;
      const loop = () => { fx += (x - fx) * .18; fy += (y - fy) * .18; follow.style.left = fx + "px"; follow.style.top = fy + "px"; raf = requestAnimationFrame(loop); };
      cats.addEventListener("mouseover", e => { const b = e.target.closest("[data-img]"); if (b) { follow.src = b.dataset.img; follow.classList.add("is-on"); if (!raf) loop(); } });
      cats.addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });
      cats.addEventListener("mouseleave", () => { follow.classList.remove("is-on"); cancelAnimationFrame(raf); raf = 0; });
    }
  }

  /* ---------- life of a ticket ---------- */
  const stage = $("[data-stage]");
  if (stage) {
    const qrBox = $("[data-life-qr]");
    if (qrBox) qrBox.innerHTML = qrSVG("FRECKS-SAMPLE-TICKET");
    const steps = $$("[data-step-i]");
    const set = i => { stage.dataset.step = i; steps.forEach(s => s.classList.toggle("is-on", +s.dataset.stepI === i)); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) set(+en.target.dataset.stepI); }), { rootMargin: "-45% 0px -45% 0px" });
      steps.forEach(s => io.observe(s));
    }
    steps.forEach(s => s.addEventListener("click", () => set(+s.dataset.stepI)));
    // on phones steps are short: also cycle when the stage is on screen
    let cyc = 0, timer = 0;
    if (!reduce && "IntersectionObserver" in window && !matchMedia("(min-width: 960px)").matches) {
      new IntersectionObserver(([e]) => {
        clearInterval(timer);
        if (e.isIntersecting) timer = setInterval(() => { cyc = (cyc + 1) % 3; set(cyc); }, 2200);
      }, { threshold: .5 }).observe(stage);
    }
  }

  /* ---------- marquee ---------- */
  const mq = $("[data-marquee]");
  if (mq) {
    const items = F.campuses.map((c, i) => `<span class="${i % 4 === 1 ? "r" : ""}">${esc(c)}</span>`).join("");
    mq.innerHTML = items + items;
  }

  /* ---------- count up ---------- */
  $$("[data-count]").forEach(el => {
    const n = +el.dataset.count;
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = n.toLocaleString(); return; }
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      const t0 = performance.now();
      const step = t => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .5 }).observe(el);
  });

  /* ---------- the drop ---------- */
  const drop = $("[data-drop]");
  drop?.addEventListener("submit", e => {
    e.preventDefault();
    const inp = $("input", drop), msg = $("[data-drop-msg]");
    if (!/^\S+@\S+\.\S+$/.test(inp.value)) { msg.textContent = "That email doesn't look right."; inp.focus(); return; }
    msg.textContent = "Sign-ups open with our launch. Check back soon.";
  });

  revealAll();
})();

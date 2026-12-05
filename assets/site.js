(() => {
  const d = document, R = window.KJ_ROOT || "", P = window.KJ_P || [], WA = "18684913075";
  const BY = Object.fromEntries(P.map(p => [p.id, p]));
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const money = n => "$" + n.toLocaleString("en-US");
  const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = { get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
  d.documentElement.classList.add("js");

  /* theme */
  $$("[data-theme-toggle]").forEach(b => b.addEventListener("click", () => {
    const t = d.documentElement.dataset.theme === "dark" ? "light" : "dark";
    d.documentElement.dataset.theme = t; try { localStorage.setItem("kj-theme", t) } catch {}
  }));

  /* header state via sentinel, not a scroll listener */
  const hdr = $("#hdr"), sent = d.createElement("div");
  sent.style.cssText = "position:absolute;top:120px;height:1px;width:1px";
  d.body.prepend(sent);
  new IntersectionObserver(([en]) => hdr.classList.toggle("scrolled", !en.isIntersecting)).observe(sent);

  /* menu */
  const menu = $("#menu"), burger = $("[data-menu]");
  const setMenu = open => {
    burger.setAttribute("aria-expanded", open);
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("open")); d.body.style.overflow = "hidden"; }
    else { menu.classList.remove("open"); d.body.style.overflow = ""; setTimeout(() => { if (!menu.classList.contains("open")) menu.hidden = true }, 350); }
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  d.addEventListener("keydown", e => { if (e.key === "Escape") { setMenu(false); closeSlip(); } });

  /* reveal + lazy autoplay */
  const io = new IntersectionObserver(ens => ens.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv").forEach(el => io.observe(el));
  const vio = new IntersectionObserver(ens => ens.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && !reduce) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .25 });
  $$("video[data-autoplay]").forEach(v => vio.observe(v));
  if (reduce) $$("video[autoplay]").forEach(v => { v.removeAttribute("autoplay"); v.pause(); });

  /* card clip on hover (desktop) */
  if (matchMedia("(hover:hover)").matches && !reduce) $$(".card-media[data-clip]").forEach(a => {
    let v;
    a.addEventListener("mouseenter", () => {
      if (!v) { v = d.createElement("video"); Object.assign(v, { src: a.dataset.clip, muted: true, loop: true, playsInline: true }); v.setAttribute("aria-hidden", "true"); a.append(v); }
      v.play().then(() => a.classList.add("playing")).catch(() => {});
    });
    a.addEventListener("mouseleave", () => { a.classList.remove("playing"); v && v.pause(); });
  });

  /* ---------- slip ---------- */
  let slip = store.get("kj-slip", []).filter(x => BY[x.id]);
  const slipEl = $("#slip");
  const priceOf = x => { const p = BY[x.id]; if (!p.v.length) return 0; const v = p.v.find(v => v[0] === x.v) || p.v[0]; return v[1]; };
  function renderSlip(bump) {
    store.set("kj-slip", slip);
    $$("[data-slip-count]").forEach(c => { c.textContent = slip.length; if (bump) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); } });
    d.body.classList.toggle("has-items", slip.length > 0);
    $$("[data-heart]").forEach(b => {
      const on = slip.some(x => x.id === b.dataset.heart);
      b.setAttribute("aria-pressed", on);
      const l = $("[data-heart-label]", b); if (l) l.textContent = on ? "In your slip" : "Add to slip";
    });
    const list = $("[data-slip-list]"); if (!list) return;
    list.innerHTML = slip.map((x, i) => {
      const p = BY[x.id];
      const sel = p.v.length > 1 ? `<select data-i="${i}" aria-label="Option for ${p.name}">${p.v.map(v => `<option${v[0] === x.v ? " selected" : ""}>${v[0]}</option>`).join("")}</select>` : `<span class="lp">${p.v.length ? money(p.v[0][1]) : "Price on WhatsApp"}</span>`;
      return `<li><img src="${R + p.img}" alt=""><div><b>${p.name}</b>${sel}</div><button class="icon-btn" data-rm="${i}" aria-label="Remove ${p.name}"><i class="ph-light ph-x"></i></button></li>`;
    }).join("");
    $("[data-slip-empty]").hidden = slip.length > 0;
    $("[data-slip-foot]").hidden = slip.length === 0;
    const tot = slip.reduce((a, x) => a + priceOf(x), 0);
    $("[data-slip-total]").textContent = money(tot) + (slip.some(x => !BY[x.id].v.length) ? " +" : "");
  }
  function slipMsg() {
    const name = ($("[data-slip-name]") || {}).value?.trim();
    const lines = slip.map((x, i) => { const p = BY[x.id]; const pr = priceOf(x); return `${i + 1}. ${p.name}${x.v && p.v.length > 1 ? ` (${x.v})` : ""}${pr ? ` - ${money(pr)}` : ""}`; });
    return `Hi Ketan Jewellers${name ? `, this is ${name}` : ""}. I'd like to ask about these pieces from your website:\n${lines.join("\n")}\nAre they in stock?`;
  }
  function openSlip() { slipEl.hidden = false; requestAnimationFrame(() => slipEl.classList.add("open")); d.body.style.overflow = "hidden"; setTimeout(() => $("[data-slip-close]").focus(), 50); }
  function closeSlip() { if (!slipEl || slipEl.hidden) return; slipEl.classList.remove("open"); d.body.style.overflow = ""; setTimeout(() => { slipEl.hidden = true }, 450); }
  $$("[data-slip-open]").forEach(b => b.addEventListener("click", openSlip));
  $("[data-slip-close]").addEventListener("click", closeSlip);
  slipEl.addEventListener("click", e => { if (e.target === slipEl) closeSlip(); });
  slipEl.addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (b) { slip.splice(+b.dataset.rm, 1); renderSlip(); } });
  slipEl.addEventListener("change", e => { if (e.target.dataset.i) { slip[+e.target.dataset.i].v = e.target.value; renderSlip(); } });
  $("[data-slip-send]").addEventListener("click", e => { e.currentTarget.href = wa(slipMsg()); });
  d.addEventListener("click", e => {
    const b = e.target.closest("[data-heart]"); if (!b) return;
    e.preventDefault();
    const id = b.dataset.heart, i = slip.findIndex(x => x.id === id);
    if (i > -1) slip.splice(i, 1);
    else { const chosen = $("[data-pd] input[name=v]:checked"); slip.push({ id, v: chosen && $("[data-pd]").dataset.pd === id ? chosen.value : (BY[id].v[0] || [""])[0] }); }
    renderSlip(i === -1);
  });
  renderSlip();

  /* ---------- karat dial ---------- */
  const K = [
    { k: "10K", pct: 41.7, c1: "#E9D6A0", c2: "#C9A64F", str: "Hardest", col: "Pale yellow", best: "Everyday rings, kids' studs" },
    { k: "14K", pct: 58.3, c1: "#F0D58C", c2: "#D4A63A", str: "Very strong", col: "Warm yellow", best: "Chains, bands, daily wear" },
    { k: "18K", pct: 75.0, c1: "#F6D477", c2: "#DDA22A", str: "Strong", col: "Rich yellow", best: "Engagement and fine pieces" },
    { k: "22K", pct: 91.6, c1: "#FAD15E", c2: "#E39A14", str: "Softer", col: "Deep gold", best: "Bridal sets, bangles, heirlooms" },
  ];
  $$("[data-kdial]").forEach(el => {
    el.innerHTML = `<div class="kd-top"><div class="kd-coin" aria-hidden="true"></div><div class="kd-pct" aria-live="polite"></div></div>
      <div class="kd-parts" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<span style="--i:${i}"></span>`).join("")}</div>
      <p class="kd-parts-l"></p>
      <div class="kd-stops" role="radiogroup" aria-label="Choose a karat">${K.map((x, i) => `<button role="radio" aria-checked="${i === 0}" data-k="${i}">${x.k}</button>`).join("")}</div>
      <div class="kd-facts"><div>Strength<b data-f="str"></b></div><div>Colour<b data-f="col"></b></div><div>Best for<b data-f="best"></b></div></div>`;
    const set = i => {
      const x = K[i], parts = parseInt(x.k);
      el.style.setProperty("--c1", x.c1); el.style.setProperty("--c2", x.c2);
      $(".kd-coin", el).textContent = x.k;
      $(".kd-pct", el).innerHTML = `${x.pct}%<small>pure gold in ${x.k}</small>`;
      $$(".kd-parts span", el).forEach((s, j) => s.classList.toggle("on", j < parts));
      $(".kd-parts-l", el).textContent = `${parts} of 24 parts are gold`;
      $$("[data-f]", el).forEach(f => f.textContent = x[f.dataset.f]);
      $$("[data-k]", el).forEach(b => b.setAttribute("aria-checked", +b.dataset.k === i));
    };
    el.addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) set(+b.dataset.k); });
    el.addEventListener("keydown", e => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      const n = +b.dataset.k + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0);
      if (n !== +b.dataset.k && K[n]) { e.preventDefault(); set(n); $(`[data-k="${n}"]`, el).focus(); }
    });
    set(0);
  });

  /* ---------- segmented radios ---------- */
  $$(".seg").forEach(seg => seg.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", seg).forEach(x => x.setAttribute("aria-checked", x === b));
    seg.dispatchEvent(new Event("segchange", { bubbles: true }));
  }));

  /* ---------- gift finder ---------- */
  const fo = $("[data-finder-out]");
  if (fo) {
    const run = () => {
      const who = $('[data-seg=for] [aria-checked=true]').dataset.v;
      const [lo, hi] = $('[data-seg=budget] [aria-checked=true]').dataset.v.split("-").map(Number);
      const hits = P.filter(p => p.tags.includes(who) && p.v.length && p.v.some(v => v[1] >= lo && v[1] <= hi)).slice(0, 4);
      fo.innerHTML = hits.length ? `<div class="fo-grid">${hits.map((p, i) => {
        const v = p.v.filter(v => v[1] >= lo && v[1] <= hi)[0];
        return `<a class="fo-item" style="--i:${i}" href="${R}product/${p.id}.html"><img src="${R + p.img}" alt="" loading="lazy"><div><b>${p.name}</b><span>${p.v.length > 1 ? v[0] + ", " : ""}${money(v[1])}</span></div></a>`;
      }).join("")}</div>`
        : `<div class="fo-empty"><span>Nothing posted online in that range yet. There's more in the cases than on the website.</span><a class="btn btn-red btn-sm" target="_blank" rel="noopener" href="${wa(`Hi Ketan Jewellers, I'm looking for a gift ${who === "bride" ? "for a bride to be" : who === "kids" ? "for a little one" : "for " + who} between ${money(lo)} and ${hi > 9000 ? "up" : money(hi)}. What do you have?`)}"><i class="ph-light ph-whatsapp-logo"></i><span>Ask us</span></a></div>`;
    };
    $("#finder").addEventListener("segchange", run); run();
  }

  /* ---------- shop filters ---------- */
  const grid = $("[data-grid]");
  if (grid) {
    const cards = $$(".card", grid), cnt = $("[data-count]"), empty = $("[data-empty]");
    cards.forEach((c, i) => c.dataset.i = i);
    const apply = (f, push) => {
      if (!$(`.fchip[data-f="${f}"]`)) f = "all";
      $$(".fchip").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
      let n = 0;
      cards.forEach(c => { const show = f === "all" || c.dataset.cat === f; c.classList.toggle("hide", !show); if (show) { n++; c.classList.add("in"); } });
      cnt.textContent = `${n} piece${n === 1 ? "" : "s"}`;
      empty.hidden = n > 0;
      if (push) history.replaceState(null, "", f === "all" ? location.pathname : "#" + f);
    };
    $$(".fchip").forEach(b => b.addEventListener("click", () => apply(b.dataset.f, true)));
    $("[data-sort]").addEventListener("change", e => {
      const m = e.target.value;
      const sorted = [...cards].sort((a, b) => {
        if (m === "feat") return a.dataset.i - b.dataset.i;
        const pa = +a.dataset.price, pb = +b.dataset.price;
        if (!pa) return 1; if (!pb) return -1;
        return m === "lo" ? pa - pb : pb - pa;
      });
      sorted.forEach(c => grid.append(c));
    });
    apply(decodeURIComponent(location.hash.slice(1)) || "all");
    addEventListener("hashchange", () => apply(location.hash.slice(1) || "all"));
  }

  /* ---------- product variant ---------- */
  const pd = $("[data-pd]");
  if (pd) {
    const price = $("[data-pd-price]"), link = $("[data-pd-wa]");
    const upd = () => {
      const c = $("input[name=v]:checked", pd);
      if (c && price) price.textContent = money(+c.dataset.price);
      link.href = wa(pd.dataset.msg + (c && BY[pd.dataset.pd].v.length > 1 ? ` (${c.value}, ${money(+c.dataset.price)})` : "") + ". Is it in stock?");
      const s = slip.find(x => x.id === pd.dataset.pd); if (s && c) { s.v = c.value; renderSlip(); }
    };
    pd.addEventListener("change", upd); upd();
  }

  /* ---------- WhatsApp forms ---------- */
  $$("[data-wa-form]").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("[required]", f).forEach(i => { const bad = !i.value.trim(); i.closest(".fld").classList.toggle("bad", bad); if (bad && ok) { i.focus(); ok = false; } });
    if (!ok) return;
    const v = n => (f.elements[n] && f.elements[n].value || "").trim();
    let t;
    if (f.dataset.waForm === "bridal") {
      const want = $$("input[name=want]:checked", f).map(i => i.value).join(", ");
      t = `Hi Ketan Jewellers, I'd like to book a bridal visit.\nNames: ${v("name")}${v("date") ? `\nWedding: ${v("date")}` : ""}${want ? `\nLooking for: ${want}` : ""}\nPreferred day: ${v("day")}${v("budget") ? `\nBudget: ${v("budget")}` : ""}`;
    } else {
      t = `Hi Ketan Jewellers, this is ${v("name")}${v("phone") ? ` (${v("phone")})` : ""}.\nTopic: ${$("input[name=topic]:checked", f).value}\n${v("msg")}`;
    }
    window.open(wa(t), "_blank", "noopener");
  }));
  $$("[data-wa-form] [required]").forEach(i => i.addEventListener("input", () => i.closest(".fld").classList.remove("bad")));

  /* ---------- ring sizer ---------- */
  const sz = $("[data-sizer]");
  if (sz) {
    const range = $("[data-sizer-range]", sz), card = $("[data-card]", sz), ring = $("[data-ring]", sz), lab = $("[data-sizer-label]", sz), out = $("[data-sizer-out]", sz), next = $("[data-sizer-next]", sz);
    let step = 1, pxmm = store.get("kj-pxmm", 0);
    const CARD = 85.6;
    const sizeFor = mm => Math.max(0, (mm - 11.63) / 0.8128);
    const show = s => {
      step = s;
      $$("[data-step]", sz).forEach(b => b.setAttribute("aria-selected", +b.dataset.step === s));
      card.hidden = s !== 1; ring.hidden = s !== 2; out.hidden = s !== 2; next.hidden = s !== 1;
      if (s === 1) { range.min = 160; range.max = 560; range.value = pxmm ? Math.round(pxmm * CARD) : 320; lab.textContent = "Drag until the box is exactly as wide as your card"; }
      else { if (!pxmm) pxmm = range.value / CARD; range.min = Math.round(pxmm * 13); range.max = Math.round(pxmm * 24); range.value = Math.round(pxmm * 17.3); lab.textContent = "Drag until the circle sits on the inside edge of your ring"; }
      draw();
    };
    const draw = () => {
      const v = +range.value;
      if (step === 1) { card.style.width = Math.min(v, sz.clientWidth - 40) + "px"; pxmm = v / CARD; store.set("kj-pxmm", pxmm); }
      else {
        ring.style.width = v + "px";
        const mm = v / pxmm, s = Math.round(sizeFor(mm) * 2) / 2;
        $("[data-size]", sz).textContent = s; $("[data-mm]", sz).textContent = mm.toFixed(1);
      }
    };
    range.addEventListener("input", draw);
    next.addEventListener("click", () => show(2));
    $$("[data-step]", sz).forEach(b => b.addEventListener("click", () => show(+b.dataset.step)));
    show(1);
  }
})();

/* الأقسام: كاروسيل 3D (coverflow) — منقول من depth.js في Bellissimo.
   ديسكتوب: الكروت بتتحرك مع الماوس، ولما الماوس يسيبها بتتمايل هادي.
   فون: الكروت ماشية ورا الصباع 1:1، والسحبة السريعة بتكمل لوحدها وتقف عند أقرب كارت.
   اضغط على كارت جانبي (باللمس) يجيبه للنص، واضغط على اللي في النص يفتح القسم في المنيو. */
(() => {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const cats = document.getElementById("tiles"), cards = cats ? [...cats.querySelectorAll(".cc")] : [], N = cards.length;
  if (!N) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rtl = () => document.documentElement.dir === "rtl";
  let f = (N - 1) / 2, tf = f, sp = 0, tsp = 0, cin = -1e9, cv = false, tl = 0, touching = false, base = (N - 1) / 2;

  cats.classList.add("cf");
  new IntersectionObserver(([e]) => { cv = e.isIntersecting; if (cv) tsp = 1; }, { threshold: .25 }).observe(cats);

  cats.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = cats.getBoundingClientRect();
    tf = clamp((e.clientX - r.left) / r.width, 0, 1) * (N - 1); cin = performance.now();
  });
  cats.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") cin = -1e9; });

  let dg = null, moved = false;
  const unit = () => cards[0].offsetWidth * .62;
  cats.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    dg = { x: e.clientX, f, id: e.pointerId, px: e.clientX, pt: performance.now(), v: 0 };
    moved = false; touching = true; tf = f; cin = performance.now() + 1e6;
  });
  cats.addEventListener("pointermove", (e) => {
    if (!dg || e.pointerId !== dg.id) return;
    const dx = e.clientX - dg.x;
    if (!moved && Math.abs(dx) > 6) { moved = true; try { cats.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!moved) return;
    const now = performance.now(), dt = now - dg.pt;
    if (dt > 0) { dg.v = .7 * dg.v + .3 * ((e.clientX - dg.px) / dt); dg.px = e.clientX; dg.pt = now; }
    /* الكروت ماشية ورا الصباع في مكانها على الشاشة (من غير قلب للـ RTL) */
    const raw = dg.f - dx / unit(), o = raw < 0 ? raw : raw > N - 1 ? raw - (N - 1) : 0;
    tf = o ? clamp(raw - o * .65, -.35, N - 1 + .35) : raw; f = tf; cin = now + 1e6;
  });
  const end = () => {
    if (!dg) return;
    const g = dg; dg = null; touching = false;
    if (moved) { const k = clamp(-g.v * 1000 / unit() * .18, -2, 2); tf = clamp(Math.round(tf + k), 0, N - 1); base = tf; }
    cin = performance.now();
  };
  cats.addEventListener("pointerup", end);
  cats.addEventListener("pointercancel", end);

  /* الكليك: لو لسه بيتسحب منفتحش حاجة، ولو كارت جانبي (باللمس) بنجيبه للنص بس */
  cats.addEventListener("click", (e) => {
    const c = e.target.closest(".cc"); if (!c) return;
    if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; return; }
    const i = cards.indexOf(c), v = rtl() ? N - 1 - i : i;
    if (e.detail !== 0 && matchMedia("(pointer:coarse)").matches && Math.abs(v - f) > .6) {
      e.preventDefault(); e.stopImmediatePropagation(); tf = v; base = v; cin = performance.now();
    }
  }, true);
  cards.forEach((c, i) => c.addEventListener("focus", () => { tf = rtl() ? N - 1 - i : i; cin = performance.now() + 3000; }));

  const lay = (t) => {
    if (!cv && sp > .99) return;
    const dt = Math.min(.05, Math.max(.001, (t - tl) / 1000 || .016)); tl = t;
    const idleT = t - cin, idle = idleT > 2200;
    if (!touching) {
      if (idle) tf = base + Math.sin(t / 2600) * .45 * Math.min(1, (idleT - 2200) / 1500);
      f += (tf - f) * (1 - Math.pow(1 - .09, dt * 60));
    }
    sp += (tsp - sp) * (1 - Math.pow(1 - .06, dt * 60));
    const W = cards[0].offsetWidth, step = W * .8, r = rtl();
    cards.forEach((c, i) => {
      const v = r ? N - 1 - i : i, d = v - f, ad = Math.abs(d), sg = Math.sign(d),
        x = sg * (Math.min(ad, 1) * step + Math.max(ad - 1, 0) * step * .5) * sp,
        ry = -clamp(d, -1.6, 1.6) * 36 * sp, z = (-Math.min(ad, 2.5) * 120 + Math.max(0, 1 - ad) * 70) * sp,
        y = touching ? 0 : Math.sin(t / 900 + i * 1.3) * 4, s = 1 - Math.min(ad, 2) * .05;
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      c.style.zIndex = 50 - Math.round(ad * 10);
      c.style.setProperty("--dk", (Math.min(ad, 2) * .2).toFixed(2));
      c.style.setProperty("--gl", Math.max(0, 1 - ad).toFixed(2));
    });
  };
  const loop = (t) => { lay(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();

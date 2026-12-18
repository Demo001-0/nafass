/* الهيرو (السلايدر الكبير) — منقول من هيرو Bellissimo
   كلمة كبيرة ورا المنتج + قطع طايرة + مسح بالـ parallax بين السلايدات + سحب بالصباع/الماوس + ميلان 3D.
   البيانات في data.js (HERO). الأنماط في css/hero.css */
(async () => {
const H = document.getElementById("home"), st = H.querySelector(".stage");
const N = HERO.length, FAC = [.4, .3, .15, .55, .75];
const U = (n) => `calc(var(--u)*${n})`;
const ab = (x, y, w, h) => `left:${U(x)};top:${U(y)};width:${U(w)};height:${U(h)}`;
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ديسكتوب: 5 قطع واضحة [x, y, عرض, دوران, مرآة] */
const DESK = [[245,170,130,-10,0],[1040,185,125,10,0],[185,470,125,-6,0],[1140,455,150,15,1],[1055,640,115,-10,0]];
/* القطع المغبّشة على الديسكتوب [x, y, عرض, دوران, مرآة, تغبيش بوحدات --u] — نفس تغبيش الفون بالظبط:
   الفون بيغبّش القطعة المتوسطة 4.6% من عرضها والكبيرة 5.6% (4px و8px على شاشة 360 لقطع عرضها .24 و .40 من الشاشة)
   فهنا نفس النسبة على عرض القطعة. دايماً موجودة في كل السلايدات (حتى اللي ليها layout)، ولو سلايد عايز أماكن تانية: layout.c */
const CORN = [[1250,30,230,10,0,10.6],[-40,585,300,0,0,16.7]];

/* التليفون (نفس منطق هيرو Bellissimo): المنتج كبير في نص الشاشة، والكلمة الكبيرة أعرض من الشاشة (بتتقص من الجنبين)
   والمنتج واقف قدامها، والقطع لازقة في حواف المنتج. كل الأرقام بوحدات إطار التصميم (ظاهر منه x من 440 لـ 1000).
   MP = عرض المنتج، MCY = مركزه الرأسي، WK = نسبة نزول مركز الكلمة من أعلى المنتج */
const MP = 325, MCY = 470, WK = 0.02, CYF = .56;
/* قطع التليفون — نفس توزيع هيرو Bellissimo بالظبط (قياسات من الصورة): 7 قطع بتتكرر من المكونات
   [x مركز القطعة بنسبة عرض الهيرو، y بنسبة طوله، عرضها بنسبة عرض الهيرو، دوران، مرآة، تغبيش بالبكسل (0 = واضحة)]
   5 واضحة (3 فوق/جنب الكلمة + 2 تحت) + قطعة مغبّشة على الحافة اليمين فوق + قطعة كبيرة مغبّشة في ركن الشمال تحت */
const MOBS = [[.153,.325,.205,-8,0,0],[.903,.325,.19,6,1,0],[.144,.579,.2,-5,0,0],[.823,.865,.17,8,0,0],[.206,.912,.18,-6,1,0],[.95,.277,.24,10,0,4],[.10,.97,.40,-10,0,8]];
/* ظل القطع اللي تحت (واقع تحت القطعة بمسافة ثابتة زي بيليسيمو) */
const SHD = [3, 4], SHY = .093;
/* الكلمة الكبيرة على التليفون: كام مرة عرض الشاشة (الكلمة الطويلة أقل عشان تفضل مقروءة) */
const bleed = () => .96;
/* الكلمة المكتوبة: [class, x, y, حجم, دوران] (مكان التليفون بيتحسب في fit) */
const SC = [["dm",375,452,168,-9],["mb",575,430,84,-9]];
/* منحنى المسح (إيقاع الانتقال) */
const T = [0,.031,.134,.206,.278,.34,.412,.485,.546,.583,.62,.69,.79,.85,.93,1];
const C = [0,.006,.012,.023,.047,.07,.105,.158,.246,.55,.825,.9,.94,.956,.975,1];
const cover = (t) => { if (t >= 1) return 1; let i = 0; while (T[i + 1] < t) i++; const k = (t - T[i]) / (T[i + 1] - T[i]); return C[i] + (C[i + 1] - C[i]) * k * k * (3 - 2 * k); };

/* نشوف أنهي صور موجودة فعلاً — اللي ناقص بيتبدّل بسنبلة نفس */
const have = {};
const probe = (url) => have[url] ??= new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = url; });
const urls = [...new Set(HERO.flatMap((h) => [h.img, ...h.pieces]))];
await Promise.race([Promise.all(urls.map(probe)), new Promise((r) => setTimeout(r, 1500))]);
const ok = {}; for (const u of urls) ok[u] = await Promise.race([probe(u), Promise.resolve(false)]);

/* ---------- بناء السلايدات ---------- */
const START = 0;
let dg = null, cur = START, busy = 0, last = Date.now(), vis = 1, u = 1, fw = 1440, mob = 0;

const piece = (s, k, x, y, w, r, m, cls, i, bl) => {
  const src = s.pieces.length ? s.pieces[k % s.pieces.length] : "";
  const img = src && ok[src] ? src : "";
  const d = (3.2 + Math.random() * 1.8).toFixed(2), l = (-Math.random() * 4).toFixed(2), dx = ((Math.random() - .5) * 16).toFixed(1);
  return `<div class="pc ${img ? "" : "gl"} ${cls}" style="${ab(x, y, w, w)};--i:${(i * .08).toFixed(2)}s${m ? ";transform:scaleX(-1)" : ""}${bl ? `;filter:blur(${U(bl)})` : ""}">
    <div style="--r:${r}deg;--d:${d}s;--l:${l}s;--dx:${dx}${img ? `;background-image:url(${img})` : ""}"></div></div>`;
};

const sl = HERO.map((s, i) => {
  const [bx, by, bw, bh] = s.box;
  const sharp = [], corner = [], msharp = [], mcorner = [];
  const mH = Math.round(MP * bh / bw), pTop = MCY - mH / 2;
  /* layout: لو السلايد ليه ترتيب خاص (قطعة واحدة من كل مكون): d = ديسكتوب [x,y,عرض,دوران,مرآة] */
  const LY = s.layout;
  if (s.pieces.length) {
    (LY ? LY.d : DESK).forEach(([x, y, w, r, m], n) => { if (ok[s.pieces[n % s.pieces.length]]) sharp.push(piece(s, n, x, y, w, r, m, "dm", n)); });
    /* المغبّشة: نفس قطع الفون (القطعة 5 و 6 من المكونات) */
    (LY && LY.c || CORN).forEach(([x, y, w, r, m, bl], j) => { const n = 5 + j; if (ok[s.pieces[n % s.pieces.length]]) corner.push(piece(s, n, x, y, w, r, m, "dm", n, bl)); });
  }
  /* قطع التليفون */
  const shd = [];
  if (s.pieces.some((p) => ok[p])) {
    MOBS.forEach(([fx, fy, fw, r, m, bl], n) => {
      const h = piece(s, n, 0, 0, 1, r, m, "mb", n).replace('<div class="pc', `<div data-fx="${fx}" data-fy="${fy}" data-fw="${fw}" data-bl="${bl}" class="pc`);
      (bl ? mcorner : msharp).push(h);
      if (SHD.includes(n)) shd.push(`<i class="sd ps mb" data-fx="${fx}" data-fy="${fy + SHY}" data-fw="${fw * .8}"></i>`);
    });
  }
  const el = document.createElement("section");
  el.className = "sl" + (i === START && !RM ? " on pcin" : i === START ? " on" : "");
  el.style.background = s.bg; el.style.setProperty("--fbf", s.ink === "#fff3dc" ? "brightness(0) invert(1) opacity(.9)" : "brightness(0) opacity(.55)");
  const scLen = [...(s.sc || "x")].length, scF = Math.max(96, Math.min(168, 168 * 9 / scLen));
  const scHtml = (c, x, y, f, r) => { const o = (c === "dm" ? s.scp : s.scm) || null; return `<em class="sc ${c}" style="left:${U(o ? o[0] : x)};top:${U(o ? o[1] : y)};font-size:${U(o ? o[2] : Math.round(f * scF / 168))};--r:${r}deg">${s.sc}</em>`; };
  /* ديسكتوب: الكلمة المكتوبة ورا المنتج (جوه طبقة الكلمة الكبيرة) — تليفون: قدّام المنتج والقطع عشان تبان */
  const scripts = s.sc ? SC.filter(([c]) => c === "dm").map((a) => scHtml(...a)).join("") : "";
  const scMob = s.sc ? SC.filter(([c]) => c === "mb").map((a) => scHtml(...a)).join("") : "";
  const prod = ok[s.img]
    ? `<div class="bt${s.clean ? " clean" : ""}" role="img" aria-label="${s.ar}" style="${ab(bx, by, bw, bh)};--mx:${720 - MP / 2};--my:${pTop};--mw:${MP};--mh:${mH};background-image:url(${s.img})"></div>`
    : `<div class="bt fb" role="img" aria-label="${s.ar}" style="${ab(bx, by, bw, bh)};--mx:${720 - MP / 2};--my:${pTop};--mw:${MP};--mh:${mH}"><i></i></div>`;
  el.innerHTML = `<div class="fr">
    <div class="w"><span>${s.w}</span>${scripts}</div>
    <div><i class="sd mb" style="${ab(720 - MP * .46, pTop + mH - 26, MP * .92, 52)}"></i>${shd.join("")}</div>
    <div>${prod}</div>
    <div>${sharp.join("")}${msharp.join("")}${scMob}</div>
    <div class="cn">${corner.join("")}${mcorner.join("")}</div></div>`;
  st.append(el);
  return { el, fr: el.firstChild, ly: [...el.firstChild.children], w: el.querySelector(".w span"), mH, sc: el.querySelector(".sc.mb") };
});
if (HERO.length) H.style.background = HERO[START].bg;

/* ---------- قياس الكلمة الكبيرة (بنقيس الحبر الفعلي عشان تتوسّط صح بالعربي) ---------- */
const cv = document.createElement("canvas").getContext("2d");
const FONT = '800 100px Cairo';
const ink = (t) => { cv.font = FONT; const m = cv.measureText(t); return { w: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100, a: m.actualBoundingBoxAscent / 100, d: m.actualBoundingBoxDescent / 100 }; };
const base = () => { cv.font = FONT; const m = cv.measureText("H"), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; return ((100 - (a + d)) / 2 + a) / 100; };
const hb = () => { const on = scrollY < H.offsetHeight - 90; document.documentElement.style.setProperty("--hbg", on ? HERO[cur].bg : ""); };
addEventListener("scroll", hb, { passive: true });

function fit() {
  const w = H.clientWidth, h = H.clientHeight;
  mob = w <= 820 || h > w;
  u = mob ? Math.min(w / 560, (h - 170) / 620) : Math.min(w / 1440, h / 900); fw = 1440 * u;
  H.style.setProperty("--u", u + "px");
  H.style.setProperty("--n", (mob ? 1 : Math.max(.5, Math.min(1.3, Math.min(w / 1440, h / 900)))) + "px");
  const b = base();
  sl.forEach((s, i) => {
    s.fr.classList.toggle("mob", mob);
    s.fr.style.cssText = `left:${w / 2 - 720 * u}px;top:${mob ? h * CYF - MCY * u : h / 2 - 450 * u}px;width:${fw}px;height:${900 * u}px`;
    const m = ink(HERO[i].w);
    let F = 430; const lim = mob ? (w / u) * bleed() : 1330, cy = mob ? MCY - s.mH / 2 + WK * s.mH : 350;
    if (mob) F = lim / m.w; else if (m.w * F > lim) F = lim / m.w;
    s.w.style.cssText = `font-size:${U(F)};top:${U(cy + (m.a - m.d) * F / 2 - b * F)}`;
    /* الكلمة المكتوبة على التليفون: بتبدأ من الحافة الشمال، نازلة شوية عن نص الكلمة الكبيرة، ومقصوصة ورا المنتج */
    if (mob && s.sc) { const L = [...(HERO[i].sc || "x")].length, fW = Math.max(.1, Math.min(.15, 1.65 / L)); s.sc.style.cssText = `left:${U(720 - w / (2 * u))};top:${U(cy + .2 * F)};font-size:${U(fW * w / u)};--r:-9deg`; }
    /* قطع التليفون + ظلالها: أماكنها بنسبة من الهيرو */
    if (mob) {
      const fl = w / 2 - 720 * u, ft = h * CYF - MCY * u;
      s.el.querySelectorAll(".pc.mb").forEach((e) => { const pw = +e.dataset.fw * w, bl = +e.dataset.bl; e.style.left = +e.dataset.fx * w - fl - pw / 2 + "px"; e.style.top = +e.dataset.fy * h - ft - pw / 2 + "px"; e.style.width = e.style.height = pw + "px"; e.style.filter = bl ? `blur(${(bl * w / 360).toFixed(1)}px)` : ""; });
      s.el.querySelectorAll(".ps").forEach((e) => { const sw = +e.dataset.fw * w, sh = 16 * w / 360; e.style.left = +e.dataset.fx * w - fl - sw / 2 + "px"; e.style.top = +e.dataset.fy * h - ft - sh / 2 + "px"; e.style.width = sw + "px"; e.style.height = sh + "px"; });
    }
  });
  mode(); hb();
}

/* ---------- الانتقال ---------- */
const burst = (s) => { if (RM) return; sl.forEach((x) => x.el.classList.remove("pcin")); void s.el.offsetWidth; s.el.classList.add("pcin"); };
const reset = (s) => { s.el.style.clipPath = ""; s.ly.forEach((l) => (l.style.transform = "")); };
const done = (A, B) => { reset(A); reset(B); A.el.style.visibility = "hidden"; A.el.classList.remove("on"); A.el.style.zIndex = ""; B.el.classList.add("on"); B.el.style.zIndex = ""; B.el.style.visibility = ""; busy = 0; };
const undo = (A, B) => { reset(A); reset(B); B.el.style.visibility = "hidden"; B.el.style.zIndex = ""; A.el.style.zIndex = ""; busy = 0; };
/* لقطة من المسح: A (الخارج) بيتقص، B (الداخل) بيدخل بـ parallax لكل طبقة. d: +1 التالي / -1 السابق */
const paint = (A, B, d, c, q) => {
  A.el.style.clipPath = d > 0 ? `inset(0 ${c * 100}% 0 0)` : `inset(0 0 0 ${c * 100}%)`;
  A.ly.forEach((l) => (l.style.transform = `translateX(${-d * c * .14 * fw}px)`));
  const k = q * (2 - q);
  B.ly.forEach((l, j) => (l.style.transform = `translateX(${d * (1 - k) * FAC[j] * fw}px)`));
};
/* التليفون: السلايدات جنب بعض على شريط واحد */
const rel = (i) => { const r = ((i - cur) % N + N) % N; return r > N / 2 ? r - N : r; };
const sync = () => sl.forEach((s, i) => s.el.classList.toggle("on", i === cur));
const place = (off = 0, tg = -1, td = 0) => {
  const W = H.clientWidth;
  sl.forEach((s, i) => { const r = i === tg ? td : rel(i), x = r * W + off; s.el.style.transform = `translate3d(${x}px,0,0)`; s.ly.forEach((l, j) => (l.style.transform = `translateX(${x * (FAC[j] - .3) * .6}px)`)); });
};
const anim = (from, to, dur, cb, tg, td) => { const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3); place(from + (to - from) * e, tg, td); t < 1 ? requestAnimationFrame(f) : cb(); })(t0); };
const goM = (to, d) => { const W = H.clientWidth; burst(sl[to]); const end = () => { cur = to; sync(); hb(); place(0); busy = 0; }; busy = 1; if (RM) return end(); anim(0, -d * W, 430, end, to, d); };
function mode() {
  if (busy || (dg && dg.on)) return;
  if (mob) { sl.forEach((s) => { s.el.style.clipPath = ""; s.el.style.zIndex = ""; s.el.style.visibility = "visible"; }); sync(); place(0); }
  else sl.forEach((s, i) => { s.el.style.transform = ""; s.el.style.visibility = i === cur ? "" : "hidden"; s.el.classList.toggle("on", i === cur); s.ly.forEach((l) => (l.style.transform = "")); });
}
function go(to, d) {
  if (busy || to === cur) return;
  d = d || 1; if (mob) return goM(to, d);
  const A = sl[cur], B = sl[to]; cur = to; hb(); burst(B);
  if (RM) { busy = 1; return done(A, B); }
  busy = 1; B.el.style.visibility = "visible"; B.el.style.zIndex = 1; A.el.style.zIndex = 2;
  const t0 = performance.now();
  (function f(now) { const t = (now - t0) / 970, c = cover(t); paint(A, B, d, c, Math.min(1, Math.max(0, (t - .5) / .42))); t < 1 ? requestAnimationFrame(f) : done(A, B); })(t0);
}

/* ---------- السحب بالصباع / الماوس ---------- */
const prep = (d) => { const A = sl[cur], B = sl[(cur + d + N) % N]; dg.d = d; dg.A = A; dg.B = B; B.el.style.visibility = "visible"; B.el.style.zIndex = 1; A.el.style.zIndex = 2; };
const unprep = () => { if (dg.B) undo(dg.A, dg.B); busy = 1; dg.B = null; };
const drag = (e) => {
  if (!dg || e.pointerId !== dg.id) return;
  const dx = e.clientX - dg.x, dy = e.clientY - dg.y;
  if (!dg.on) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    if (Math.abs(dy) > Math.abs(dx)) { dg = null; return; }
    dg.on = 1; busy = 1; H.classList.add("drag"); try { H.setPointerCapture(e.pointerId); } catch (_) {}
  }
  const now = performance.now();
  if (now - dg.pt > 0) { dg.v = .8 * dg.v + .2 * ((e.clientX - dg.px) / (now - dg.pt)); dg.px = e.clientX; dg.pt = now; }
  if (mob) { const W = H.clientWidth; dg.dx = Math.max(-W, Math.min(W, dx)); place(dg.dx); return; }
  const d = dx < 0 ? 1 : -1;
  if (d !== dg.d || !dg.B) { if (dg.B) unprep(); prep(d); }
  dg.c = Math.min(.98, Math.abs(dx) / (H.clientWidth * .75)); paint(dg.A, dg.B, d, dg.c, dg.c);
};
const drop = (e, cancel) => {
  if (!dg || e.pointerId !== dg.id) return;
  const g = dg; dg = null; if (!g.on) return;
  H.classList.remove("drag"); last = Date.now();
  if (mob) {
    const W = H.clientWidth, dx = g.dx || 0, d = dx < 0 ? 1 : -1, fl = !cancel && (Math.abs(dx) > W * .2 || g.v * d < -.45), to = (cur + d + N) % N, k = Math.abs(dx) / W;
    if (fl) anim(dx, -d * W, 120 + 280 * (1 - k), () => { cur = to; sync(); hb(); place(0); busy = 0; }, to, d);
    else anim(dx, 0, 120 + 220 * k, () => { place(0); busy = 0; });
    return;
  }
  const flip = !cancel && g.B && (g.c > .18 || g.v * g.d < -.45), A = g.A, B = g.B;
  if (!B) { busy = 0; return; }
  const from = g.c, to = flip ? 1 : 0, dur = flip ? 120 + 330 * (1 - from) : 120 + 200 * from, t0 = performance.now();
  if (flip) { cur = sl.indexOf(B); hb(); }
  (function f(now) { const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3), c = from + (to - from) * e; paint(A, B, g.d, c, c); if (t < 1) requestAnimationFrame(f); else flip ? done(A, B) : undo(A, B); })(t0);
};
H.addEventListener("pointerdown", (e) => { if (busy || e.target.closest("a,button") || (e.pointerType === "mouse" && e.button)) return; dg = { id: e.pointerId, x: e.clientX, px: e.clientX, pt: performance.now(), v: 0, on: 0, c: 0, d: 0 }; });
addEventListener("pointermove", drag);
addEventListener("pointerup", (e) => drop(e, 0));
addEventListener("pointercancel", (e) => drop(e, 1));

/* ---------- الأزرار + الكيبورد + التشغيل التلقائي ---------- */
const user = (f) => { last = Date.now(); f(); }, nx = () => go((cur + 1) % N, 1), pv = () => go((cur - 1 + N) % N, -1);
H.querySelector(".pv").onclick = () => user(pv);
H.querySelector(".nx").onclick = () => user(nx);
H.querySelector("#hshop").onclick = (e) => { e.preventDefault(); last = Date.now(); document.dispatchEvent(new CustomEvent("hero-shop", { detail: HERO[cur].cat })); };
addEventListener("keydown", (e) => {
  if (!vis || document.querySelector("dialog[open]") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") user(nx); if (e.key === "ArrowLeft") user(pv);
});
new IntersectionObserver(([e]) => (vis = e.isIntersecting), { threshold: .3 }).observe(H);
setInterval(() => { if (!document.hidden && vis && !document.querySelector("dialog[open]") && Date.now() - last > 6000) nx(); }, 2600);
addEventListener("resize", fit);
fit();
document.fonts.ready.then(() => {
  fit(); if (RM) return;
  sl[START].ly.slice(0, 3).forEach((l, j) => l.animate([{ transform: `translateX(${FAC[j] * fw}px)` }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.22,.8,.3,1)" }));
});

/* ---------- ميلان 3D مع الماوس (أو حركة هادية لو مفيش ماوس) ---------- */
if (!RM) {
  let px = 0, py = 0, seen = -1e9, hx = 0, hy = 0;
  H.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = H.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1; seen = performance.now(); });
  H.addEventListener("pointerleave", () => (seen = -1e9));
  const loop = (t) => {
    if (vis) {
      const act = t - seen < 2500, tx = act ? px : Math.sin(t / 2300) * .55, ty = act ? py : Math.cos(t / 2900) * .3;
      const k = mob ? .3 : 1; hx += (tx * k - hx) * .07; hy += (ty * k - hy) * .07;
      H.style.setProperty("--tx", hx.toFixed(3)); H.style.setProperty("--ty", hy.toFixed(3));
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  /* موبايل: السكرول بعيد عن الهيرو بيميّله */
  if (matchMedia("(max-width:820px),(pointer:coarse)").matches) {
    H.classList.add("hs-on");
    addEventListener("scroll", () => H.style.setProperty("--hs", Math.max(0, Math.min(1, scrollY / Math.max(1, H.offsetHeight))).toFixed(3)), { passive: true });
  }
}
})();

document.documentElement.classList.add("js");
const LOGO = "images/logo.png";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const price = (p) => `${p.price}<small>${esc(SITE.currency)}</small>`;
const countLabel = (n) => (n === 1 ? "منتج واحد" : n === 2 ? "منتجين" : n <= 10 ? `${n} منتجات` : `${n} منتج`);
const state = { cat: "cinnabon", q: "" };

/* تصميم بديل لما مفيش صورة */
const art = () => `<div class="art"><i class="ring"></i><i class="ring r2"></i><div class="art-logo"><img src="${LOGO}" alt=""></div></div>`;
const frame = (el, src, alt) => { el.innerHTML = src ? `<img class="photo" src="${esc(src)}" alt="${esc(alt)}">` : art(); };
const photo = (p) => (p.img ? `<img src="${esc(p.img)}" alt="${esc(p.ar)}" loading="lazy">` : `<img src="${LOGO}" alt="">`);

/* ---------- كروت المنتجات ---------- */
function card(p, i, n) {
  return `<article class="item reveal" data-i="${i}" style="--d:${(n % 4) * 80}ms" tabindex="0" role="button" aria-label="${esc(p.ar)}">
    <div class="ph${p.img ? "" : " empty"}">${photo(p)}</div>
    <div class="body">
      <h3>${esc(p.ar)}</h3>
      <div class="buy"><span class="price">${price(p)}</span></div>
    </div>
  </article>`;
}

/* ---------- الهيرو ----------
   السلايدر نفسه في js/hero.js. زرار "شوف المنيو" بيبعت الحدث ده بقسم السلايد الحالي */
document.addEventListener("hero-shop", (e) => {
  state.cat = e.detail; renderTabs(); renderMenu();
  $("#menu").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
});

/* زرار "شوف أصناف ..." في قسم الصورة الكاملة: بيفتح القسم في المنيو */
$$("[data-shop]").forEach((b) => b.addEventListener("click", () => document.dispatchEvent(new CustomEvent("hero-shop", { detail: b.dataset.shop }))));

/* ---------- بلاطات الأقسام ---------- */
$("#tiles").innerHTML = CATEGORIES.map((c) => {
  const count = PRODUCTS.filter((p) => p.cat === c.id).length;
  return `<a class="cc" href="#menu" data-cat="${c.id}">
    <div class="cc-img${c.img ? "" : " empty"}">${c.img ? `<img src="${esc(c.img)}" alt="${esc(c.ar)}" loading="lazy" draggable="false">` : `<img class="lg" src="${LOGO}" alt="" draggable="false">`}</div>
    <div class="cc-i"><h3>${c.ar}</h3><span>${countLabel(count)}</span></div>
  </a>`;
}).join("");
$("#tiles").addEventListener("click", (e) => {
  const t = e.target.closest(".cc");
  if (!t) return;
  e.preventDefault();
  state.cat = t.dataset.cat; renderTabs(); renderMenu();
  $("#menu").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
});

/* ---------- المنيو (تبويبات + بحث) ---------- */
function renderTabs() {
  $("#tabs").innerHTML = [{ id: "all", ar: "الكل" }, ...CATEGORIES]
    .map((c) => `<button data-cat="${c.id}" aria-pressed="${state.cat === c.id}">${c.ar}</button>`).join("");
}
function renderMenu() {
  const q = state.q.trim().toLowerCase();
  let shown = 0, blocks = 0;
  const cats = state.cat === "all" ? CATEGORIES : CATEGORIES.filter((c) => c.id === state.cat);
  $("#menuList").innerHTML = cats.map((c) => {
    const items = PRODUCTS.map((p, i) => ({ p, i })).filter(({ p }) =>
      p.cat === c.id && (!q || `${p.ar} ${p.en} ${p.note}`.toLowerCase().includes(q)));
    shown += items.length;
    if (!items.length) return "";
    const sep = blocks++ ? `<div class="cat-sep reveal" aria-hidden="true"><i></i></div>` : "";
    return `${sep}<div class="cat-block">
      <div class="cat-head reveal"><h3 dir="ltr" lang="en">${c.en}</h3></div>
      <div class="grid">${items.map(({ p, i }, n) => card(p, i, n)).join("")}</div>
    </div>`;
  }).join("");
  $("#empty").hidden = shown > 0;
  revealOnScroll();
}
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) { state.cat = b.dataset.cat; renderTabs(); renderMenu(); }
});

/* ---------- عن نفس + التواصل ---------- */
$("#aboutBody").innerHTML = ABOUT.paragraphs.map((t) => `<p>${esc(t).replace(/❤️?/g, '<span class="beat">❤️</span>')}</p>`).join("");

const links = [];
if (SITE.whatsapp)  links.push(`<a class="btn btn-line" href="https://wa.me/${esc(SITE.whatsapp)}" target="_blank" rel="noopener">واتساب</a>`);
if (SITE.instagram) links.push(`<a class="btn btn-line" href="${esc(SITE.instagram)}" target="_blank" rel="noopener">إنستجرام</a>`);
if (SITE.facebook)  links.push(`<a class="btn btn-line" href="${esc(SITE.facebook)}" target="_blank" rel="noopener">فيسبوك</a>`);
const info = [SITE.address, SITE.hours].filter(Boolean).map((t) => `<p class="muted">${esc(t)}</p>`).join("");
$("#contactLinks").innerHTML = links.join("") + info;

$$("[data-call]").forEach((a) => (a.href = "tel:" + SITE.phoneTel));
$$("[data-menu-pdf]").forEach((a) => (SITE.menuPdf ? (a.href = SITE.menuPdf) : (a.hidden = true)));
$$("[data-phone]").forEach((b) => (b.textContent = SITE.phoneDisplay));
$("#year").textContent = new Date().getFullYear();

/* ---------- الهيدر والقائمة ---------- */
const header = $(".site-header"), burger = $("#burger"), drawer = $("#drawer");
addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 8), { passive: true });
const setMenu = (open) => {
  header.classList.toggle("menu-open", open);
  document.documentElement.classList.toggle("no-scroll", open);
  burger.setAttribute("aria-expanded", open);
  drawer.setAttribute("aria-hidden", !open);
};
burger.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
$("#scrim").addEventListener("click", () => setMenu(false));
$("#dclose").addEventListener("click", () => setMenu(false));
drawer.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
matchMedia("(min-width:901px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

/* تمييز القسم الحالي في الهيدر */
const navLinks = $$("[data-nav] a");
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) navLinks.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-40% 0px -55% 0px" });
$$("main > section, .site-footer").forEach((s) => spy.observe(s));

/* ---------- ظهور العناصر مع السكرول ---------- */
let rio;
function revealOnScroll() {
  if (rio) rio.disconnect();
  rio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal:not(.in)").forEach((el) => rio.observe(el));
}

/* ---------- صفحة تفاصيل المنتج (على طريقة Bellissimo) ----------
   صورة كبيرة + القسم + الاسم + السعر + اختيار النوع (لو فيه) + الكمية + اطلب + مفضلة + مشاركة + "ممكن يعجبك كمان".
   لينك مباشر للمنتج: index.html#p=رقم_المنتج */
const modal = $("#modal");
let FAV = new Set(); try { FAV = new Set(JSON.parse(localStorage.getItem("nafas-favs") || "[]")); } catch (e) {}
const saveFav = () => { try { localStorage.setItem("nafas-favs", JSON.stringify([...FAV])); } catch (e) {} };
let PV = null;
const optionsOf = (p) => (p.note ? p.note.split(/\s+أو\s+|\s*[،,]\s*/).map((x) => x.trim()).filter(Boolean) : []);
const IC = {
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  r: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  l: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.8 3.6 4.8 6.8 4.8c2 0 3.5 1.1 5.2 3.1 1.7-2 3.2-3.1 5.2-3.1 3.2 0 5.1 3 4 6.3-1.7 4.8-9.2 9.4-9.2 9.4z"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3.5l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5L15 13.5l5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>'
};
function renderPD(i) {
  const p = PRODUCTS[i], cat = CATEGORIES.find((c) => c.id === p.cat), opts = optionsOf(p);
  PV = { i, q: 1, opt: opts[0] || "" };
  const same = PRODUCTS.map((x, j) => j).filter((j) => j !== i && PRODUCTS[j].cat === p.cat);
  const rest = PRODUCTS.map((x, j) => j).filter((j) => j !== i && PRODUCTS[j].cat !== p.cat);
  const sim = same.concat(rest).slice(0, Math.min(6, Math.max(4, same.length)));
  modal.innerHTML = `<div class="pd-top">
    <div class="pdi${p.img ? "" : " empty"}">${photo(p)}
      <button class="pd-x" data-x type="button" aria-label="إغلاق">${IC.x}</button>
      <button class="pd-n pd-prev" data-nav="-1" type="button" aria-label="المنتج السابق">${IC.r}</button>
      <button class="pd-n pd-next" data-nav="1" type="button" aria-label="المنتج التالي">${IC.l}</button>
    </div>
    <div class="pd-body">
      <p class="pd-cr">${esc(cat ? cat.ar : "")}${cat ? " <i>›</i> " : ""}<span dir="ltr">${esc(cat ? cat.en : "")}</span></p>
      <h2 id="pd-t">${esc(p.ar)}</h2>
      <p class="pd-en" dir="ltr">${esc(p.en)}</p>
      <p class="pd-pr" id="pd-pr">${price(p)}</p>
      ${p.desc ? `<p class="pd-desc">${esc(p.desc)}</p>` : ""}
      ${opts.length > 1 ? `<h4>اختار النوع</h4><div class="pd-opts" role="group">${opts.map((o, k) => `<button type="button" data-opt="${esc(o)}" aria-pressed="${k === 0}">${esc(o)}</button>`).join("")}</div>` : opts.length ? `<p class="pd-note">${esc(opts[0])}</p>` : ""}
      <div class="pd-act">
        <div class="pd-qty"><button type="button" data-q="-1" aria-label="إنقاص">−</button><span id="pd-q">1</span><button type="button" data-q="1" aria-label="زيادة">+</button></div>
        <a class="btn btn-gold pd-call" data-call href="#">${IC.phone}<span>اطلب بالتليفون</span><b id="pd-tot"></b></a>
      </div>
      ${SITE.whatsapp ? `<a class="btn btn-line pd-wa" id="pd-wa" target="_blank" rel="noopener" href="#">اطلب واتساب</a>` : ""}
      <div class="pd-tools"><button type="button" data-fav aria-pressed="${FAV.has(p.en)}">${IC.heart}<span>المفضلة</span></button><button type="button" data-share>${IC.share}<span>مشاركة</span></button></div>
      <ul class="pd-inf"><li>${IC.truck}<span>توصيل لحد باب البيت</span></li><li>${IC.phone}<span>الطلب بيتأكد بالتليفون</span></li></ul>
    </div>
  </div>
  ${sim.length ? `<div class="pd-sim"><h4>ممكن يعجبك كمان</h4><div class="pd-rail">${sim.map((j, n) => card(PRODUCTS[j], j, n).replace('class="item reveal', 'class="item reveal in')).join("")}</div></div>` : ""}`;
  modal.querySelectorAll("[data-call]").forEach((a) => (a.href = "tel:" + SITE.phoneTel));
  syncPD(); modal.scrollTop = 0;
  try { history.replaceState(null, "", "#p=" + i); } catch (e) {}
}
function syncPD() {
  const p = PRODUCTS[PV.i], t = p.price * PV.q;
  const q = $("#pd-q"); q.textContent = PV.q; q.classList.remove("bump"); void q.offsetWidth; q.classList.add("bump");
  $("#pd-tot").innerHTML = `· <bdi dir="ltr">${t} ${esc(SITE.currency)}</bdi>`;
  const wa = $("#pd-wa");
  if (wa) wa.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`عايز أطلب من نفس:\n${p.ar}${PV.opt ? " (" + PV.opt + ")" : ""} × ${PV.q}\nالإجمالي: ${t} ${SITE.currency}`)}`;
}
function openModal(p) {
  const i = PRODUCTS.indexOf(p);
  if (i < 0) return;
  renderPD(i);
  if (!modal.open) modal.showModal();
  modal.setAttribute("tabindex", "-1"); modal.focus({ preventScroll: true });
}
function closeModal() {
  const fin = () => { modal.close(); modal.classList.remove("closing"); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} };
  if (reduceMotion) return fin();
  modal.classList.add("closing");
  modal.addEventListener("animationend", fin, { once: true });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".item");
  if (b) openModal(PRODUCTS[b.dataset.i]);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const b = e.target.closest && e.target.closest(".item");
  if (b && e.target === b) { e.preventDefault(); openModal(PRODUCTS[b.dataset.i]); }
  if (modal.open && (e.key === "ArrowRight" || e.key === "ArrowLeft")) return;
});
modal.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") renderPD((PV.i - 1 + PRODUCTS.length) % PRODUCTS.length);
  if (e.key === "ArrowLeft") renderPD((PV.i + 1) % PRODUCTS.length);
});
/* مشاركة المنتج: شير الموبايل لو متاح، وغير كده نسخ اللينك (بأكتر من طريقة) مع رسالة واضحة */
async function copyText(text) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (e) {}
  const ta = document.createElement("textarea");
  ta.value = text; ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none";
  (modal.open ? modal : document.body).appendChild(ta); /* جوه الـ dialog عشان باقي الصفحة بتبقى مقفولة وهو مفتوح */
  ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
  ta.remove();
  return ok;
}
async function shareProduct(btn) {
  const p = PRODUCTS[PV.i], url = location.href.split("#")[0] + "#p=" + PV.i, lab = btn.querySelector("span");
  const say = (m) => { lab.textContent = m; clearTimeout(btn._tm); btn._tm = setTimeout(() => (lab.textContent = "مشاركة"), 2000); };
  if (navigator.share && matchMedia("(pointer:coarse)").matches) {
    try { await navigator.share({ title: `${p.ar} — نفس`, text: `${p.ar} — نفس`, url }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  if (await copyText(url)) say("تم نسخ الرابط");
  else { say("انسخ الرابط"); prompt("انسخ الرابط ده:", url); }
}
modal.addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t || !PV) return;
  if (t.hasAttribute("data-x")) closeModal();
  else if (t.dataset.nav) renderPD((PV.i + +t.dataset.nav + PRODUCTS.length) % PRODUCTS.length);
  else if (t.dataset.q) { PV.q = Math.max(1, Math.min(99, PV.q + +t.dataset.q)); syncPD(); }
  else if (t.dataset.opt) { PV.opt = t.dataset.opt; modal.querySelectorAll("[data-opt]").forEach((o) => o.setAttribute("aria-pressed", o === t)); syncPD(); }
  else if (t.hasAttribute("data-fav")) { const k = PRODUCTS[PV.i].en; FAV.has(k) ? FAV.delete(k) : FAV.add(k); saveFav(); t.setAttribute("aria-pressed", FAV.has(k)); }
  else if (t.hasAttribute("data-share")) shareProduct(t);
});
modal.addEventListener("cancel", (e) => { e.preventDefault(); closeModal(); });
{ const m = /^#p=(\d+)/.exec(location.hash); if (m && PRODUCTS[+m[1]]) addEventListener("load", () => openModal(PRODUCTS[+m[1]])); }

/* لو صورة فشلت في التحميل نرجع للتصميم البديل */
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName !== "IMG") return;
  const box = img.closest(".ph, .frame, .pdi");
  if (!box || box.dataset.failed) return;
  box.dataset.failed = 1;
  if (box.classList.contains("frame")) box.innerHTML = art();
  else { img.src = LOGO; box.classList.add("empty"); }
}, true);

/* ---------- سلايدر صور الأقسام: لمس = سكرول طبيعي، ماوس = سحب ---------- */
{
  const tr = $("#scTrack"); let d = null;
  tr.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; d = { x: e.clientX, s: tr.scrollLeft, w: tr.clientWidth, m: 0 }; });
  addEventListener("pointermove", (e) => { if (!d) return; const dx = e.clientX - d.x; if (!d.m && Math.abs(dx) < 6) return; d.m = 1; tr.classList.add("drag"); tr.scrollLeft = d.s - dx; });
  addEventListener("pointerup", () => {
    if (!d) return; const g = d; d = null; if (!g.m) return;
    const moved = tr.scrollLeft - g.s, step = Math.abs(moved) > g.w * .15 ? Math.sign(moved) : 0, base = Math.round(g.s / g.w);
    tr.classList.remove("drag"); tr.scrollTo({ left: (base + step) * g.w, behavior: reduceMotion ? "auto" : "smooth" });
  });
  tr.addEventListener("dragstart", (e) => e.preventDefault());

  /* قلب تلقائي كل ثانيتين: بيقف لو اليوزر لمس/سحب/ضغط كيبورد (ويكمل بعد 3 ثواني)، وبيشتغل بس والقسم ظاهر على الشاشة */
  const AUTO_MS = 2000, HOLD_MS = 3000;
  let seen = false, touched = -1e9;
  new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: .3 }).observe(tr);
  ["pointerdown", "wheel", "keydown", "touchstart"].forEach((ev) => tr.addEventListener(ev, () => (touched = Date.now()), { passive: true }));
  setInterval(() => {
    const n = tr.children.length, w = tr.clientWidth;
    if (!seen || d || document.hidden || n < 2 || !w || Date.now() - touched < HOLD_MS) return;
    const dir = getComputedStyle(tr).direction === "rtl" ? -1 : 1;
    const pos = Math.abs(tr.scrollLeft) / w, i = Math.round(pos);
    if (Math.abs(pos - i) > .02) return; /* لسه ماشية من الحركة اللي فاتت */
    const next = (i + 1) % n;
    /* من آخر صورة للأولى: نط فوري بدل ما يفرجك كل الصور وهو راجع */
    tr.scrollTo({ left: dir * next * w, behavior: reduceMotion || !next ? "auto" : "smooth" });
  }, AUTO_MS);
  /* أسهم الجناب: الشمال = التالي واليمين = السابق (الاتجاه عربي) */
  const step = (s) => {
    touched = Date.now();
    const n = tr.children.length, w = tr.clientWidth, dir = getComputedStyle(tr).direction === "rtl" ? -1 : 1;
    const i = Math.round(Math.abs(tr.scrollLeft) / w), t = (i + s + n) % n, wrap = t !== i + s;
    tr.scrollTo({ left: dir * t * w, behavior: reduceMotion || wrap ? "auto" : "smooth" });
  };
  $("#scL").addEventListener("click", () => step(1));
  $("#scR").addEventListener("click", () => step(-1));
  tr.addEventListener("keydown", (e) => { const s = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (s) { e.preventDefault(); tr.scrollBy({ left: s * tr.clientWidth, behavior: "smooth" }); } });
}

renderTabs();
renderMenu();
revealOnScroll();

/* ---------- شريط تقدم السكرول ---------- */
{
  const bar = $("#prog"); let tick = false;
  const upd = () => {
    tick = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
}

/* ترتيب ظهور عناصر القائمة الجانبية واحد ورا التاني */
$$("#drawer .drawer-nav a, #drawer .drawer-row").forEach((el, i) => el.style.setProperty("--k", i));

/* ---------- الوضع الفاتح / الداكن ---------- */
const themeMeta = document.querySelector('meta[name="theme-color"]');
const applyTheme = (t) => {
  document.documentElement.dataset.theme = t;
  if (themeMeta) themeMeta.content = t === "light" ? "#f6e8cb" : "#5a2d15";
  try { localStorage.setItem("nafas-theme-v2", t); } catch (e) {}
};
if (themeMeta && document.documentElement.dataset.theme === "light") themeMeta.content = "#f6e8cb";
$$(".js-theme").forEach((b) => b.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light")));

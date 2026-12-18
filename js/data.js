/* ============================================================
   بيانات الموقع — ده الملف اللي هتعدل فيه عشان تضيف صور وأوصاف
   ============================================================ */

/* بيانات عامة. اللي تسيبه فاضي ("") مش بيظهر في الموقع */
const SITE = {
  phoneDisplay: "0111 850 0337",
  phoneTel: "+201118500337",
  currency: "LE",
  whatsapp: "",   // رقم بالكود الدولي بدون +، مثال: "201118500337"
  instagram: "https://www.instagram.com/n_afas204",  // رابط الصفحة
  facebook: "",   // رابط الصفحة
  address: "",    // العنوان
  hours: "",      // مواعيد العمل
  menuPdf: "menu/nafas-menu.pdf"  // ملف المنيو PDF (زرار تحميل المنيو في قسم عن نفس). سيبه فاضي عشان الزرار يختفي
};

/* ============================================================
   الهيرو (السلايدر الكبير) — كل عنصر هنا = سلايد
   w    : الكلمة الكبيرة ورا المنتج (بالانجليزي)   |   ar : اسمه بالعربي (للقارئات الصوتية)
   bg   : لون خلفية السلايد   |   ink : لون الشعار/القطع في البديل
   sc   : الكلمة المكتوبة بخط اليد (أخضر) فوق الكلمة الكبيرة (اختياري) | scp / scm : مكانها [x, y, حجم] على الديسكتوب / التليفون (اختياري)
   layout : ترتيب القطع الطايرة (قطعة واحدة من كل صورة في pieces) — d للديسكتوب و m للتليفون (اختياري)
   clean: true = الصورة من غير ظل متخبّي فيها (من غير تدرّج الإخفاء من تحت)، والظل بييجي من CSS
   cat  : القسم اللي بيفتحه زرار "شوف المنيو"
   img  : صورة المنتج PNG شفافة (من غير خلفية). لو الملف مش موجود بيظهر شعار نفس مكانها
   box  : مكان المنتج [x, y, العرض, الطول] جوه إطار 1440×900
   pieces : قطع صغيرة PNG شفافة بتطير حوالين المنتج (لحد 5 قطع)، مثال: ["images/hero/x-1.png"]. سيبها [] لو عايز الهيرو هادي
            القطع بتتوزع لوحدها: 5 واضحة حوالين المنتج + 2 مغبّشة كبيرة في الركنين، وبتدور على القطع بالترتيب
   خد بالك: خلّي أسماء الملفات زي ما هي في images/hero/ وهتشتغل لوحدها
   ============================================================ */
const HERO = [
  { id: "cinnabon",  cat: "cinnabon",  w: "Cinnabon", ar: "سينابون",      bg: "#B5703A", ink: "#5a2d15",
    img: "images/hero/cinnabon.png",  box: [465, 181, 511, 492], clean: true, sc: "cinnamon", scp: [285, 440, 170], scm: [630, 175, 96],
    layout: { d: [[1030, 175, 150, 10, 0], [1055, 640, 125, -10, 0], [190, 470, 130, -6, 0]],
              m: [[925, 105, 125], [935, 770, 115], [525, 850, 115]] },
    pieces: ["images/hero/cinnabon-1.png", "images/hero/cinnabon-2.png", "images/hero/cinnabon-3.png"] },
  { id: "tiramisu",  cat: "tiramisu",  w: "Tiramisu", ar: "تيراميسو",     bg: "#8F6445", ink: "#fff3dc",
    img: "images/hero/tiramisu.png", box: [440, 215, 560, 450], clean: true, sc: "coffee", scp: [225, 455, 150], scm: [630, 175, 96],
    layout: { d: [[1035, 455, 215, 6, 0], [165, 115, 250, -12, 0], [1040, 130, 200, 10, 0]],
              m: [[895, 790, 135], [520, 860, 150], [915, 140, 140]] },
    pieces: ["images/hero/tiramisu-1.png", "images/hero/tiramisu-2.png", "images/hero/tiramisu-3.png"] },
  { id: "cakes",     cat: "cakes",     w: "Cookies Cake", ar: "كوكيز كيك",  bg: "#C98B35", ink: "#5a2d15",
    img: "images/hero/cakes.png", box: [460, 195, 520, 458], clean: true, sc: "chocolate", scp: [230, 458, 105], scm: [630, 175, 80],
    layout: { d: [[165, 115, 250, -10, 0], [1035, 455, 215, 6, 0], [1040, 130, 200, 10, 0]],
              m: [[550, 860, 150], [895, 790, 135], [915, 140, 140]] },
    pieces: ["images/hero/cakes-1.png", "images/hero/cakes-2.png", "images/hero/cakes-3.png"] },
  { id: "honeycomb", cat: "honeycomb", w: "Honeycomb", ar: "خلية نحل",    bg: "#D9981F", ink: "#5a2d15",
    img: "images/hero/honeycomb.png", box: [440, 215, 560, 450], clean: true, sc: "honey", scp: [225, 455, 150], scm: [630, 175, 96],
    layout: { d: [[1040, 455, 215, 8, 0], [160, 120, 270, -28, 0]],
              m: [[895, 790, 135], [920, 130, 175]] },
    pieces: ["images/hero/honeycomb-1.png", "images/hero/honeycomb-2.png"] }
];

/* قسم عن نفس (نص مبدئي — عدّله براحتك) */
const ABOUT = {
  image: "",
  title: "عن نفس",
  paragraphs: [
    "مخبوز بحب..❤️"
  ]
};

/* الأقسام (img: صورة القسم في بلاطة "أقسامنا") */
const CATEGORIES = [
  { id: "cinnabon",  ar: "سينابون",  en: "CINNABON",  img: "images/products/cinnabon-tile.jpg" },
  { id: "tiramisu",  ar: "تيراميسو", en: "TIRAMISU",  img: "images/products/tiramisu-tile.jpg" },
  { id: "cakes",     ar: "كيك",      en: "CAKES",     img: "images/products/cakes-tile.jpg" },
  { id: "honeycomb", ar: "خلية نحل", en: "HONEYCOMB", img: "images/products/honeycomb-tile.jpg" }
];

/* المنتجات
   img      : صورة المنتج، مثال: "images/products/classic-cinnabon.jpg"
   desc     : وصف (اختياري)
   note     : إضافات متاحة (اختياري)
   featured : true عشان يظهر في "مختارات نفس" */
const PRODUCTS = [
  // سينابون
  { cat: "cinnabon", ar: "سينابون كلاسيك",       en: "Classic Cinnabon",      price: 80,  img: "images/products/cinnabon-card.jpg", desc: "", note: "", featured: true },
  { cat: "cinnabon", ar: "سينابون مع صوص إضافي", en: "Extra Sauce Cinnabon",  price: 105, img: "images/products/cinnabon-extra-sauce-card.jpg", desc: "", note: "" },
  { cat: "cinnabon", ar: "قطعة واحدة كلاسيك",    en: "Single Piece, Classic", price: 90,  img: "images/products/cinnabon-card.jpg", desc: "", note: "" },
  { cat: "cinnabon", ar: "قطعة واحدة بالصوص",    en: "Single Piece + Sauce",  price: 110, img: "images/products/cinnabon-card.jpg", desc: "", note: "" },
  { cat: "cinnabon", ar: "بوكس 6 قطع كبير",      en: "6 Large Box",           price: 450, img: "images/products/cinnabon-box6-card.jpg", desc: "", note: "" },
  { cat: "cinnabon", ar: "بوكس ميديم 15 قطعة",   en: "15 Medium Box",         price: 400, img: "images/products/cinnabon-box15-card.jpg", desc: "", note: "" },
  { cat: "cinnabon", ar: "بوكس ميني 10 قطع",     en: "10 Mini Box",           price: 200, img: "images/products/cinnabon-box10-card.jpg", desc: "", note: "" },
  // تيراميسو
  { cat: "tiramisu", ar: "تيراميسو كبير", en: "Tiramisu Large", price: 300, img: "images/products/tiramisu-large-card-v2.jpg", desc: "", note: "", featured: true },
  { cat: "tiramisu", ar: "تيراميسو صغير", en: "Tiramisu Small", price: 260, img: "images/products/tiramisu-small-card.jpg", desc: "", note: "" },
  // كيك
  { cat: "cakes", ar: "كوكيز كيك",   en: "Cookies Cake",  price: 460, img: "images/products/cookies-cake-card.jpg", desc: "", note: "", featured: true },
  { cat: "cakes", ar: "سينابون كيك", en: "Cinnabon Cake", price: 350, img: "images/products/cinnabon-cake-card.jpg", desc: "", note: "" },
  // خلية نحل
  { cat: "honeycomb", ar: "خلية نحل كبير",            en: "Honeycomb Large",                  price: 290, img: "images/products/honeycomb-coconut-card.jpg", desc: "", note: "", featured: true },
  { cat: "honeycomb", ar: "خلية نحل صغير",            en: "Honeycomb Small",                  price: 175, img: "images/products/honeycomb-small-card.jpg", desc: "", note: "" },
  { cat: "honeycomb", ar: "خلية كلاسيك كبير",         en: "Classic Honeycomb Large",          price: 350, img: "images/products/honeycomb-classic-sesame-card.jpg", desc: "", note: "بالسمسم أو جوز الهند" },
  { cat: "honeycomb", ar: "خلية كلاسيك صغير",         en: "Classic Honeycomb Small",          price: 200, img: "images/products/honeycomb-small-card.jpg", desc: "", note: "بالسمسم أو حبة البركة أو جوز الهند" },
  { cat: "honeycomb", ar: "خلية كلاسيك كبير بالقرفة", en: "Classic Cinnamon Honeycomb Large", price: 380, img: "images/products/honeycomb-cinnamon-large-card.jpg", desc: "", note: "" },
  { cat: "honeycomb", ar: "خلية كلاسيك صغير بالقرفة", en: "Classic Cinnamon Honeycomb Small", price: 200, img: "images/products/honeycomb-cinnamon-small-card.jpg", desc: "", note: "" }
];
